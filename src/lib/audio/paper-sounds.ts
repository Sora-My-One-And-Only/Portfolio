import { knock, knockInside, openDoor, pound, shutDoor } from './door-sounds';
import { footfall } from './footfall';
import { drip } from './drip-sounds';
import type { Locale } from '../../content/interface-copy';
import { cry, laugh } from './ghost-girl';
import { speakLine, type Line } from './girl-voice';
import { strikeKey } from './key-sounds';
import { OMOTE_VOLUME } from './levels';
import { DEFAULT_VOLUME, masterGain, outlet } from './master';
import { flipSwitch, rattleLock } from './lock-sounds';
import { beatOnce, breatheOut } from './body-sounds';
import { crackle, flip, scratchPaper } from './pencil-sounds';
import { playSample } from './samples';
import { sfxOutlet } from './sfx-outlet';
import { createFinaleSounds, type FinaleSounds } from './finale-sounds';
import { welcome } from './welcome';
import { angleOf, placeAround, somewhere } from './space';

type Cue = 'hover' | 'select' | 'page' | 'theme' | 'door' | 'knock' | 'thump' | 'pound' | 'step' | 'key' | 'lock' | 'switch' | 'laugh' | 'snicker' | 'voice' | 'cry' | 'drip' | 'lamp' | 'body' | 'pencil' | 'crackle';
const COOLDOWN_MS: Record<Cue, number> = { hover: 165, select: 90, page: 230, theme: 280, door: 350, knock: 60, thump: 60, pound: 500, step: 120, key: 30, lock: 320, switch: 60, laugh: 45_000, snicker: 3000, voice: 5000, cry: 1000, drip: 650, lamp: 300, body: 2000, pencil: 120, crackle: 160 };
/** 押さなくても鳴る音。操作する前の分を溜めて、最初のクリックでまとめて鳴らさない */
const UNPROMPTED: readonly Cue[] = ['hover', 'thump', 'pound', 'step', 'key', 'snicker', 'voice', 'cry', 'drip', 'lamp', 'body', 'pencil', 'crackle'];

/** 女の子の言葉が、余韻まで消える長さ */
const VOICE_TAIL_MS = 5000;

interface Rustle {
  delay: number;
  attack: number;
  length: number;
  frequencies: [number, number, number];
  level: number;
  pan?: number;
}

/** 1 枚の紙がたわんで戻るときの音。短い摩擦音と低い響きを重ねる。 */
class PaperVoice {
  private readonly output: GainNode;
  /** 高い音を丸めずに出す口。表版の音（扉のきしみなど）が使う */
  readonly bare: GainNode;
  /** 表版の外で、うさぎが話すときの口。表版と同じ大きさに聞こえるよう、表版のはじめの音量を掛けておく */
  readonly away: GainNode;
  readonly noise: AudioBuffer;

  constructor(readonly ctx: AudioContext) {
    this.bare = ctx.createGain();
    this.bare.gain.value = OMOTE_VOLUME;
    this.bare.connect(outlet(ctx));
    this.away = ctx.createGain();
    this.away.gain.value = OMOTE_VOLUME * masterGain(DEFAULT_VOLUME);
    this.away.connect(sfxOutlet(ctx));
    this.output = ctx.createGain();
    const soften = ctx.createBiquadFilter();
    soften.type = 'lowpass';
    soften.frequency.value = 1280;
    soften.Q.value = 0.55;
    this.output.connect(soften).connect(sfxOutlet(ctx));
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    // 向きの計算は、最初に使うとき準備に少しかかる。その間の音が欠けないよう、先に始めさせておく。
    placeAround(ctx, this.bare);
  }

  mute() {
    for (const node of [this.output, this.bare, this.away]) {
      node.gain.setTargetAtTime(0, this.ctx.currentTime, 0.004);
      window.setTimeout(() => node.disconnect(), 40);
    }
  }

  private envelope(start: number, attack: number, length: number, level: number) {
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, start + attack);
    gain.gain.exponentialRampToValueAtTime(level * 0.003, start + length);
    gain.gain.linearRampToValueAtTime(0, start + length + 0.008);
    return gain;
  }

  rustle({ delay, attack, length, frequencies, level, pan = 0 }: Rustle) {
    const { ctx } = this;
    const start = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.9;
    const [low, peak, end] = frequencies;
    filter.frequency.setValueAtTime(low, start);
    filter.frequency.exponentialRampToValueAtTime(peak, start + attack);
    filter.frequency.exponentialRampToValueAtTime(end, start + length);
    const gain = this.envelope(start, attack, length, level);
    src.connect(filter).connect(gain);
    if (pan && ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      gain.connect(panner).connect(this.output);
    } else {
      gain.connect(this.output);
    }
    src.start(start, Math.random() * (0.98 - length), length + 0.01);
  }

  tap(frequency: number, level: number, delay = 0, length = 0.13) {
    const { ctx } = this;
    const start = ctx.currentTime + delay;
    const body = ctx.createOscillator();
    body.frequency.setValueAtTime(frequency, start);
    body.frequency.exponentialRampToValueAtTime(frequency * 0.91, start + length);
    body.connect(this.envelope(start, 0.009, length, level)).connect(this.output);
    body.start(start);
    body.stop(start + length + 0.01);
  }
}

export class PaperSounds {
  private ctx?: AudioContext;
  private voice?: PaperVoice;
  private readonly last = new Map<Cue, number>();

  /** knocking の間（表版）は、押したり触れたりしたときの紙の音を鳴らさない */
  constructor(private readonly isEnabled: () => boolean, private readonly knocking: () => boolean) {}

  mute() {
    this.voice?.mute();
    this.voice = undefined;
    this.last.clear();
  }

  /** 鳴らしたら true */
  private play(cue: Cue, render: (voice: PaperVoice) => void) {
    if (!this.isEnabled() || typeof window === 'undefined') return false;
    if (this.knocking() && (cue === 'hover' || cue === 'select' || cue === 'page')) return false;
    const now = performance.now();
    if (now - (this.last.get(cue) ?? -Infinity) < COOLDOWN_MS[cue]) return false;
    try {
      const Context = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return false;
      const unprompted = UNPROMPTED.includes(cue);
      if (unprompted && !this.ctx && navigator.userActivation?.hasBeenActive === false) return false;
      const ctx = this.ctx ??= new Context();
      if (ctx.state === 'suspended') {
        if (unprompted) return false;
        void ctx.resume().catch(() => {});
      }
      this.last.set(cue, now);
      render(this.voice ??= new PaperVoice(ctx));
      return true;
    } catch {
      // 音声出力が利用できない場合もページの操作は続ける。
      return false;
    }
  }

  playBlip(pitchHint = 560) {
    this.play('hover', voice => {
      const center = Math.max(440, Math.min(700, pitchHint));
      voice.rustle({ delay: 0, attack: 0.018, length: 0.108, frequencies: [340, center, 280], level: 0.034 });
    });
  }

  playSelect() {
    this.play('select', voice => {
      voice.tap(235, 0.01);
      voice.rustle({ delay: 0, attack: 0.016, length: 0.15, frequencies: [400, 710, 320], level: 0.058 });
    });
  }

  playPageTurn() {
    this.play('page', voice => {
      voice.rustle({ delay: 0, attack: 0.029, length: 0.175, frequencies: [390, 910, 580], level: 0.053, pan: -0.18 });
      voice.rustle({ delay: 0.048, attack: 0.07, length: 0.31, frequencies: [520, 720, 190], level: 0.073, pan: 0.14 });
      voice.tap(161, 0.009, 0.164);
    });
  }

  /** 表版で押したとき */
  playKnock() {
    this.play('knock', ({ ctx, noise, bare }) => knock(ctx, noise, bare));
  }

  /** 表版のカードが、内側から叩かれたとき */
  playThump(force: number, pan: number) {
    this.play('thump', ({ ctx, noise, bare }) => knockInside(ctx, noise, bare, force, pan));
  }

  /** ほかのタブへ行ったままの人を、叩いて呼ぶ。戻り値を呼ぶと、途中で止まる */
  playPounds(beats: readonly number[], force: number) {
    let stop = () => {};
    this.play('pound', ({ ctx, noise, bare }) => { stop = pound(ctx, noise, bare, beats, force); });
    return stop;
  }

  /** 最後の問いで問い詰められている間の、泣き声 */
  playCry(near: number, signal: AbortSignal) {
    this.play('cry', ({ ctx, bare }) => cry(ctx, bare, near, signal));
  }

  /** 画面に、しずくが 1 つ落ちた。続けて落ちても、全部は鳴らさない */
  playDrip(pan: number, size: number) {
    this.play('drip', ({ ctx, bare }) => drip(ctx, placeAround(ctx, bare, angleOf(pan)).input, size));
  }

  /** 表版で、訪問者の後ろを歩く 1 歩。near は、どれだけ近いか（0〜1）。遠いほど、こもって小さい */
  playStep(near: number) {
    this.play('step', ({ ctx, noise, bare }) => {
      const far = ctx.createBiquadFilter();
      far.type = 'lowpass';
      far.frequency.value = 380 + near * 1500;
      far.connect(placeAround(ctx, bare, somewhere(150, 178), -0.4).input);
      footfall(ctx, noise, far, ctx.currentTime + 0.01, 0.1 + near * 0.22, 0.9 + Math.random() * 0.14, 'bare');
    });
  }

  /** 目が合った瞬間の、1 拍だけの心臓 */
  playHeart() {
    this.play('body', ({ ctx, bare }) => beatOnce(ctx, bare));
  }

  /** すぐ後ろの息。女の子が話した直後は、声と重なるので鳴らさない */
  playBreath(signal: AbortSignal) {
    if (performance.now() - (this.last.get('voice') ?? -Infinity) < VOICE_TAIL_MS) return;
    this.play('body', ({ ctx, bare }) => breatheOut(ctx, bare, signal));
  }

  /** 表版の表紙か、宇宙の入口で、うさぎの台詞が 1 文字出た（erasing なら 1 文字消えた）とき */
  playKey(erasing: boolean) {
    this.play('key', ({ ctx, noise, bare, away }) => strikeKey(ctx, noise, this.knocking() ? bare : away, erasing));
  }

  /** 表版で、鍵のかかった項目を押したとき。pan は押した所（-1〜1） */
  playLock(pan: number) {
    this.play('lock', ({ ctx, noise, bare }) => rattleLock(ctx, noise, placeAround(ctx, bare, angleOf(pan)).input));
  }

  /** 表版のフッターに隠したスイッチを、1 つ切ったとき */
  playSwitch() {
    this.play('switch', ({ ctx, noise, bare }) => flipSwitch(ctx, noise, bare));
  }

  /** 鍵のかかった項目に、だれかが鉛筆で描く。長さは、線を引く動きに合わせる */
  playPencil(ms: number, force: number, pan: number) {
    this.play('pencil', ({ ctx, bare }) => scratchPaper(ctx, bare, ms, force, angleOf(pan)));
  }

  /** 項目が、信号の乱れのように裂ける */
  playCrackle(force: number, pan: number) {
    this.play('crackle', ({ ctx, bare }) => crackle(ctx, bare, force, angleOf(pan)));
  }

  /** 項目が、紙のように裏返る */
  playFlip(pan: number) {
    this.play('crackle', ({ ctx, bare }) => flip(ctx, bare, angleOf(pan)));
  }

  /** 表版のボタンを押すと、ときどき後ろで笑う声。sure なら、さっき笑ったばかりでも笑う */
  playLaugh(sure: boolean) {
    return this.play(sure ? 'snicker' : 'laugh', ({ ctx, bare }) => laugh(ctx, bare));
  }

  /** 女の子が、短い言葉を話す */
  playVoice(line: Line, locale: Locale) {
    return this.play('voice', ({ ctx, bare }) => speakLine(ctx, bare, line, locale));
  }

  /** 名前を教えてもらった女の子が、お礼を言って、笑う */
  playWelcome(locale: Locale) {
    this.play('voice', ({ ctx, bare }) => { void welcome(ctx, bare, locale); });
  }

  /** 名前を呼んだあとの幕切れで鳴らす音のひとそろい。音を消している人には、null を返す */
  finaleSounds(locale: Locale, signal: AbortSignal) {
    let sounds: FinaleSounds | null = null;
    this.play('theme', ({ ctx, bare }) => { sounds = createFinaleSounds(ctx, bare, locale, signal); });
    return sounds as FinaleSounds | null;
  }

  /** 表版の明かりが明滅する・割れる。鳴り始めたら完了するので、画面をそれに合わせられる */
  playLamp(sound: string, level: number) {
    let started = Promise.resolve(0);
    // 電球は、いつも頭の上の同じ所にある。
    this.play('lamp', ({ ctx, bare }) => { started = playSample(ctx, bare, sound, { level, angle: 12, height: 0.8 }); });
    return started;
  }

  /** 表版の 2 階層目へ入る・戻る */
  playDoor(opening: boolean) {
    this.play('door', ({ ctx, bare }) => (opening ? openDoor : shutDoor)(ctx, bare));
  }

  playThemeSwitch(toDark: boolean) {
    this.play('theme', voice => {
      voice.rustle({ delay: 0, attack: 0.055, length: 0.32, frequencies: toDark ? [760, 590, 280] : [300, 680, 740], level: 0.064 });
      voice.tap(toDark ? 330 : 220, 0.009, 0, 0.22);
      voice.tap(toDark ? 220 : 330, 0.007, 0.094, 0.32);
    });
  }
}
