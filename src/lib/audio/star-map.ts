import { assetUrl } from '../asset-url';
import { WORLD_IDS, type Place } from '../worlds';
import { sfxOutlet } from './sfx-outlet';

export type MapCue = 'open' | 'close' | 'set' | 'turn';
type Channel = 'mark' | 'focus' | 'travel' | 'turn';
type Voice = { source: AudioScheduledSourceNode; gain: GainNode };
type Synced = Voice & { name: string; source: AudioBufferSourceNode; at: number; position: number; rate: number };
type Take = { buffer?: AudioBuffer; failed?: number };
/** make-gate-audio.py の focus。44 枚を 1 本にして、指すたびに通信しない。 */
const FOCUS: Place[] = ['sora' as const, ...WORLD_IDS].sort();
const SLOT = .4;
/** 入口の曲（world-music.ts の GATE）と重ねて、聴いて決めた組。片方だけを変えない */
const VOLUME = { mark: .12, focus: .114, turn: .16, travel: .18 };
const drawnRoot = new Set(['sora', 'return', 'arcane']);

/** 宇宙の標志と銀河。音の時計を動く絵に合わせる。音のために絵を待たせない。 */
export class GateSounds {
  private family = 'drawn';
  private prepared = false;
  private active = false;
  private readonly takes = new Map<string, Take>();
  private readonly voices = new Map<Channel, Voice | Synced>();
  private lastFocus = -Infinity;
  private lastTurn = -Infinity;
  /** 読み終わりしだい鳴らす音。until（音の時計の秒）を過ぎたら、もう遅いので鳴らさない */
  private pending?: { name: string; until: number; play: (clip: AudioBuffer) => void };

  constructor(private readonly context: () => AudioContext | null) {
    if (typeof document === 'undefined') return;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.stopAll();
    });
  }

  enable(on: boolean) {
    this.active = on;
    if (!on) {
      this.stopAll();
      // 帰還時に最初の撥弦を落とさないように、短い冒頭の一枚だけ残す。
      for (const path of this.takes.keys()) {
        if (path !== this.file('sora')) this.takes.delete(path);
      }
    } else if (this.prepared) this.prime();
  }

  prepare(flat: boolean) {
    this.family = flat ? 'flat' : 'drawn';
    this.prepared = true;
    this.prime();
  }

  // 作品の描画準備と場面の切り替えはどちらが先に来てもよい。
  private prime() {
    const ctx = this.active && this.context();
    if (ctx) {
      this.load(ctx, this.file('sora'));
      this.load(ctx, 'open');
      this.load(ctx, this.family + '/focus');
    }
  }

  private ready() {
    if (!this.active || document.hidden) return null;
    const ctx = this.context();
    return ctx?.state === 'running' ? ctx : null;
  }

  private load(ctx: AudioContext, name: string) {
    const cached = this.takes.get(name);
    if (cached && (cached.failed === undefined || ctx.currentTime - cached.failed < 8)) return cached.buffer;
    const take: Take = {};
    this.takes.set(name, take);
    void fetch(assetUrl(`audio/gate/${name}.mp3`)).then(response => {
      if (!response.ok) throw Error(String(response.status));
      return response.arrayBuffer();
    }).then(bytes => {
      if (this.takes.get(name) === take) return ctx.decodeAudioData(bytes);
    }).then(buffer => {
      take.buffer = buffer;
      const pending = this.pending;
      if (!buffer || name !== pending?.name || this.takes.get(name) !== take) return;
      this.pending = undefined;
      if (this.ready() === ctx && ctx.currentTime < pending.until) pending.play(buffer);
    }).catch(() => { take.failed = ctx.currentTime; });
    return undefined;
  }

  private stop(channel: Channel, release = .012) {
    const voice = this.voices.get(channel);
    if (!voice) return;
    this.voices.delete(channel);
    const { source, gain } = voice, now = gain.context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, release);
    source.stop(now + release * 6);
  }

  private stopAll() {
    for (const channel of this.voices.keys()) this.stop(channel);
    this.lastFocus = this.lastTurn = -Infinity;
    this.pending = undefined;
  }

  private play(ctx: AudioContext, channel: keyof typeof VOLUME, name: string, buffer: AudioBuffer, offset = 0, side = 0, duration = buffer.duration - offset) {
    this.stop(channel);
    if (duration < .025) return;
    const source = ctx.createBufferSource(), gain = ctx.createGain(), now = ctx.currentTime;
    source.buffer = buffer;
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(VOLUME[channel], now + (offset > 0 && channel === 'mark' ? .018 : .004));
    source.connect(gain);
    if (side && ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.max(-.72, Math.min(.72, side));
      if (channel === 'turn') pan.pan.linearRampToValueAtTime(-pan.pan.value, now + duration);
      gain.connect(pan).connect(sfxOutlet(ctx));
    } else gain.connect(sfxOutlet(ctx));
    this.voices.set(channel, { name, source, gain, at: now, position: offset, rate: 1 });
    source.start(now, offset, duration);
  }

  /** 絵が遅いときに同じ打音を何度も頭出ししない。ふだんは等速、遅れた間だけ追従する。 */
  private follows(ctx: AudioContext, channel: 'mark' | 'travel', name: string, seconds: number) {
    const live = this.voices.get(channel);
    if (!live || !('name' in live) || live.name !== name) return false;
    const now = ctx.currentTime;
    live.position += (now - live.at) * live.rate;
    live.at = now;
    const drift = seconds - live.position;
    if (drift > .25) return false;
    // 大きくつかえた間に音が先に進んだら、巻き戻さず絵を待つ。
    const wait = drift < (live.rate === 0 ? -.04 : -.17);
    // 低速フレームでも弦や和音を半音単位で曲げない。大きなずれは上の待機で直す。
    const rate = wait ? 0 : Math.abs(drift) < .035 ? 1 : Math.max(.978, Math.min(1.022, 1 + drift * .52));
    if (Math.abs(rate - live.rate) > .012) {
      if (wait || !live.rate) live.gain.gain.setTargetAtTime(wait ? 0 : VOLUME[channel], now, .008);
      live.rate = rate;
      live.source.playbackRate.setValueAtTime(rate, now);
    }
    return true;
  }

  private file(key: string) {
    return this.family === 'drawn' && drawnRoot.has(key) ? key : `${this.family}/${key}`;
  }

  // 冒頭のほかに、いまの 1 枚と次の 1 枚だけにする。星図を巡っても全曲を抱えない。
  private keep(name: string, ahead?: string) {
    for (const path of this.takes.keys()) {
      if (path !== name && path !== ahead && path !== this.file('sora') && !path.endsWith('/focus') &&
          (path.includes('/') || drawnRoot.has(path))) this.takes.delete(path);
    }
  }

  prepareMark(key: string) {
    const ctx = this.active && this.context();
    if (!ctx) return;
    const name = this.file(key);
    this.keep(name);
    this.load(ctx, name);
  }

  /** playCover から描画のたびに来る。読み込みが遅れたら、いまの位置から追いつく。 */
  frame(key: string, next: string, seconds: number) {
    const ctx = this.ready();
    if (!ctx) return;
    const name = this.file(key), ahead = this.file(next);
    if (this.follows(ctx, 'mark', name, seconds)) return;
    this.stopMark();
    this.keep(name, ahead);
    const buffer = this.load(ctx, name);
    this.load(ctx, ahead);
    this.load(ctx, 'open');
    this.load(ctx, this.family + '/focus');
    if (buffer) this.play(ctx, 'mark', name, buffer, seconds);
  }

  stopMark(release?: number) { this.stop('mark', release); }

  /** 球ごとの短い演奏。標志の切り出しや共通の重ね音は使わない。 */
  focus(place: Place, side: number) {
    const ctx = this.ready();
    if (!ctx || ctx.currentTime - this.lastFocus < .09) return;
    this.lastFocus = ctx.currentTime;
    this.prepareMark(place);
    const reel = this.load(ctx, this.family + '/focus');
    if (reel) this.chime(ctx, reel, place, side);
  }

  private chime(ctx: AudioContext, reel: AudioBuffer, place: Place, side: number) {
    const i = FOCUS.indexOf(place);
    if (i >= 0) this.play(ctx, 'focus', this.family + '/focus', reel, i*SLOT, side, SLOT-.02);
  }

  /** 音量を決めている人に、いまの大きさを 1 つ聞かせる。次に流れる標志の音は、読んだまま残しておく。切ってあった音を戻した直後は、読み終わってから */
  sample() {
    const ctx = this.ready(), name = this.family + '/focus';
    if (!ctx) return;
    const play = (reel: AudioBuffer) => this.chime(ctx, reel, 'sora', 0), reel = this.load(ctx, name);
    if (reel) play(reel);
    else this.pending = { name, until: ctx.currentTime + 1, play };
  }

  /** 回転と「視差効果を減らす」設定時は、カメラのフレーム待ちをしない。 */
  private immediate(ctx: AudioContext, cue: MapCue, clip: AudioBuffer, direction: number) {
    if (cue === 'turn') this.play(ctx, 'turn', cue, clip, 0, direction * .56);
    else this.play(ctx, 'travel', cue, clip);
  }

  /** 初回のクリックで音が解禁されたときも、離れた所まで絵に追いつく。 */
  travel(cue: Exclude<MapCue, 'turn'>, seconds: number) {
    const ctx = this.ready();
    if (!ctx) return;
    if (this.follows(ctx, 'travel', cue, seconds)) return;
    const clip = this.load(ctx, cue);
    if (clip) this.play(ctx, 'travel', cue, clip, seconds);
  }

  /** 引く・戻る・飛びこむ・回す。早く取り消したとき、前の音を重ねない。 */
  map(cue: MapCue, direction = 0) {
    if (!this.active || document.hidden) return;
    const ctx = this.context();
    if (!ctx) return;
    if (cue === 'turn') {
      if (ctx.currentTime - this.lastTurn < .19) return;
      this.lastTurn = ctx.currentTime;
    } else {
      this.stopMark();
      this.stop('focus');
      this.stop('travel');
      this.stop('turn');
    }
    const clip = this.load(ctx, cue);
    if (cue === 'open') {
      for (const name of ['turn', 'set', 'close', this.family + '/focus']) this.load(ctx, name);
      this.load(ctx, this.file('sora'));
    }
    this.pending = undefined;
    if (ctx.state !== 'running') return;
    if (cue === 'turn' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (clip) this.immediate(ctx, cue, clip, direction);
      else this.pending = { name: cue, until: ctx.currentTime + .16, play: late => this.immediate(ctx, cue, late, direction) };
    }
  }
}
