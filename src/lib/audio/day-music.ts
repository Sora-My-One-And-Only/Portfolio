import { atCover } from '../omote';
import { createBag } from '../shuffle';
import { DAY_TRACKS, dayPartAt, type DayTrack } from './day-tracks';
import { outlet } from './master';
import { boxOffset, buildBox } from './music-box';
import { loadSample } from './samples';

const FADE_IN = 1.6;
/** スクロールに追いつくまでの目安（秒） */
const FOLLOW = 0.9;
/** 止めるとき、プツッという雑音が出ないだけの長さ */
const CUT = 0.012;

/** この深さから、もう 1 つの同じ曲が、ずれた高さで重なり始める */
const SHADOW_FROM = 0.4;
/** この深さから、ときどき曲がつまずく */
export const SLIP_FROM = 0.3;
/** つまずくまでの間（秒）。浅い所と、いちばん深い所 */
const SLIP_REST = [26, 10] as const;

/** この深さから上を「おかしい曲」と数える。こもり方と音の高さで、はっきりわかる所 */
export const STRANGE_FROM = 0.25;
/** おかしい曲を、合わせてこの長さ（ミリ秒）聴いたら、ふつうの曲に戻す */
export const HEALS_AFTER_MS = 90_000;
/** ふつうの曲へ戻っていく速さの目安（秒） */
const HEAL = 5;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** strange（0 = ふつうの曲、1 = いちばんおかしい）での各つまみの値 */
export function dayLevels(strange: number) {
  const s = clamp(strange);
  return {
    volume: 0.2 - 0.05 * s,
    /** 高い音から失われて、水の中のようにこもる */
    cutoff: 14_000 * (600 / 14_000) ** s,
    /** 古いテープのように、遅く、低くなる */
    rate: 1 - 0.17 * s ** 1.6,
    /** 回る速さのむら。音の高さが、ゆらゆら定まらなくなる */
    wow: 0.022 * s ** 1.3,
    shadow: 0.55 * clamp((s - SHADOW_FROM) / (1 - SHADOW_FROM)),
    rest: SLIP_REST[0] + (SLIP_REST[1] - SLIP_REST[0]) * clamp((s - SLIP_FROM) / (1 - SLIP_FROM)),
  };
}

type Slip = 'drop' | 'sag' | 'stutter' | 'backward';
const nextSlip = createBag<Slip>(['drop', 'sag', 'stutter', 'backward']);

/** 曲と、それをおかしくする仕掛けのつながり。音量は 0 で始める */
export function buildDay(ctx: BaseAudioContext, buffer: AudioBuffer, loop: DayTrack, out: AudioNode = outlet(ctx)) {
  const gain = (level: number, to: AudioNode | AudioParam) => {
    const node = ctx.createGain();
    node.gain.value = level;
    if (to instanceof AudioParam) node.connect(to);
    else node.connect(to);
    return node;
  };
  const master = gain(0, out);
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = dayLevels(0).cutoff;
  lowpass.connect(master);
  /** つまずいている間だけ、元の曲を引っこめる */
  const duck = gain(1, lowpass);
  const shadow = gain(0, duck);

  const play = (to: AudioNode, rate: number) => {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = loop.from;
    source.loopEnd = loop.to;
    source.playbackRate.value = rate;
    source.connect(to);
    source.start(0, loop.from);
    return source.playbackRate;
  };
  const rate = play(duck, 1);
  const shadowRate = play(shadow, SHADOW_PITCH);

  // 周期の合わない 2 つの波で、回る速さを揺らす。sag は、テープが止まりかけるときに使う。
  const wow = ctx.createGain();
  wow.gain.value = 0;
  const sag = ctx.createConstantSource();
  sag.offset.value = 0;
  sag.start();
  for (const speed of [rate, shadowRate]) {
    wow.connect(speed);
    sag.connect(speed);
  }
  for (const [frequency, level] of [[0.43, 0.6], [0.131, 0.4]]) {
    const osc = ctx.createOscillator();
    osc.frequency.value = frequency;
    osc.connect(gain(level, wow));
    osc.start();
  }
  return { buffer, loop, master, lowpass, duck, shadow, rate, shadowRate, wow, sag };
}
/** 重なる曲の高さ。半音より少し狭くして、どの音とも合わないようにする */
const SHADOW_PITCH = 0.955;

/**
 * 表版で流れる静かな曲。play に渡す数が大きいほど、その場でおかしくしていく。
 * 表紙では、音の高さや響きは変えても、つまずかせはしない（うさぎの話の邪魔になるため）。
 */
export class DayMusic {
  /** track を渡すと、時計に関係なくその曲にする。fadeIn は、鳴り始めの速さの目安（秒）。placed なら、ページの中の決まった場所から鳴らす（lib/audio/music-box.ts） */
  constructor(private readonly track?: DayTrack, private readonly fadeIn = FADE_IN, private readonly placed = false) {}

  private ctx?: AudioContext;
  private deck?: ReturnType<typeof buildDay>;
  private box?: ReturnType<typeof buildBox>;
  private loading = false;
  private on = false;
  private strange = 0;
  private slipTimer = 0;
  private sleepTimer = 0;
  /** 曲のどこを鳴らしているか。速さが変わるたびに、そこまでの分を足す */
  private head = { at: 0, position: 0, rate: 1 };

  /** おかしくなった曲が、いま実際に聞こえているか */
  get strayed() {
    return this.on && Boolean(this.deck) && this.ctx?.state === 'running' && this.strange >= STRANGE_FROM;
  }

  /** 見ている所が変わったので、曲までの距離と向きを合わせ直す */
  follow() { if (this.on) this.box?.move(boxOffset(), 0.5); }

  /** 気づかないくらいゆっくり、ふつうの曲へ戻す */
  heal() {
    this.strange = 0;
    this.settle(HEAL);
  }

  play(strange: number) {
    const waking = !this.on;
    const same = !waking && clamp(strange) === this.strange;
    this.on = true;
    this.strange = clamp(strange);
    // 最初の操作までは、ブラウザが音を出させてくれない。
    if (navigator.userActivation?.hasBeenActive === false) return;
    try {
      const ctx = this.ctx ??= new AudioContext();
      window.clearTimeout(this.sleepTimer);
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
      // 戻っていく途中（heal）で同じ値を渡されても、急がせない。
      if (this.deck && !same) this.settle(waking ? this.fadeIn : FOLLOW);
      if (!this.deck) void this.load(ctx);
    } catch {
      // 音が出せない環境でも、ページの操作は続ける。
    }
  }

  private async load(ctx: AudioContext) {
    if (this.loading) return;
    this.loading = true;
    try {
      // 訪問者の時計で選ぶ。聴いている途中で時間帯が変わっても、曲は替えない。
      const track = this.track ?? DAY_TRACKS[dayPartAt(new Date().getHours())];
      const buffer = await loadSample(ctx, track.name);
      if (this.ctx !== ctx) return;
      this.box = this.placed ? buildBox(ctx, outlet(ctx)) : undefined;
      this.box?.move(boxOffset(), 0.01);
      this.deck = buildDay(ctx, buffer, track, this.box?.input);
      this.head = { at: ctx.currentTime, position: track.from, rate: 1 };
      if (this.on) this.settle(this.fadeIn);
      this.plan();
    } catch {
      // 読み込めなければ、曲なしで続ける。次の操作で、もう一度試す。
    } finally {
      this.loading = false;
    }
  }

  private settle(seconds: number) {
    const { ctx, deck } = this;
    if (!ctx || !deck) return;
    const level = dayLevels(this.strange);
    const to = (param: AudioParam, value: number) => param.setTargetAtTime(value, ctx.currentTime, seconds);
    this.head = { at: ctx.currentTime, position: this.position(), rate: level.rate };
    to(deck.master.gain, level.volume);
    to(deck.lowpass.frequency, level.cutoff);
    to(deck.rate, level.rate);
    to(deck.shadowRate, level.rate * SHADOW_PITCH);
    to(deck.wow.gain, level.wow);
    to(deck.shadow.gain, level.shadow);
  }

  private position() {
    const { at, position, rate } = this.head;
    const now = position + ((this.ctx?.currentTime ?? at) - at) * rate;
    if (!this.deck) return now;
    const { from, to } = this.deck.loop;
    return now < to ? now : from + ((now - from) % (to - from));
  }

  private plan() {
    const { rest } = dayLevels(this.strange);
    window.clearTimeout(this.slipTimer);
    this.slipTimer = window.setTimeout(() => {
      if (this.on && this.strange >= SLIP_FROM && this.ctx?.state === 'running' && !atCover()) this.slip(nextSlip());
      this.plan();
    }, rest * (0.7 + Math.random() * 0.6) * 1000);
  }

  /** 曲を、一度だけつまずかせる */
  private slip(kind: Slip) {
    const { ctx, deck } = this;
    if (!ctx || !deck) return;
    const now = ctx.currentTime + 0.02;
    const { rate } = this.head;
    /** 元の曲を level まで引っこめて、seconds 後に戻す */
    const duck = (level: number, seconds: number) => {
      deck.duck.gain.setTargetAtTime(level, now, 0.008);
      deck.duck.gain.setTargetAtTime(1, now + seconds, 0.03);
    };
    if (kind === 'drop') duck(0, 0.18 + Math.random() * 0.5);
    else if (kind === 'sag') {
      // 止まりかけて、思い出したように回り始める。
      deck.sag.offset.setTargetAtTime(-0.72 * rate, now, 0.32);
      deck.sag.offset.setTargetAtTime(0, now + 1.3, 0.38);
    } else {
      const source = ctx.createBufferSource();
      const length = kind === 'stutter' ? 0.16 + Math.random() * 0.12 : 2.4;
      const from = Math.max(0, this.position() - length);
      const seconds = kind === 'stutter' ? (length * (4 + Math.floor(Math.random() * 4))) / rate : length / rate;
      // 同じ所を何度も言いかける / いま弾いたばかりの所を、逆さに弾く
      source.buffer = excerpt(ctx, deck.buffer, from, length, kind === 'backward');
      source.loop = kind === 'stutter';
      source.playbackRate.value = rate;
      source.connect(deck.lowpass);
      source.start(now);
      source.stop(now + seconds);
      duck(kind === 'stutter' ? 0 : 0.12, seconds);
    }
  }

  /** 余韻を残さずに切る。続きから鳴らせるように、曲は止めた所で待たせておく */
  stop() {
    this.on = false;
    const { ctx, deck } = this;
    if (!ctx) return;
    deck?.master.gain.setTargetAtTime(0, ctx.currentTime, CUT);
    window.clearTimeout(this.sleepTimer);
    this.sleepTimer = window.setTimeout(() => { if (!this.on) void ctx.suspend().catch(() => {}); }, 200);
  }

  dispose() {
    this.stop();
    window.clearTimeout(this.slipTimer);
    window.clearTimeout(this.sleepTimer);
    const { ctx } = this;
    this.ctx = undefined;
    this.deck = undefined;
    this.box = undefined;
    if (ctx) window.setTimeout(() => void ctx.close().catch(() => {}), 200);
  }
}

/** 曲の一部を切り出す。端で雑音が出ないよう、両端を 6 ミリ秒だけなだらかにする */
export function excerpt(ctx: BaseAudioContext, buffer: AudioBuffer, from: number, seconds: number, reversed: boolean) {
  const { sampleRate, numberOfChannels } = buffer;
  const first = Math.floor(from * sampleRate);
  const length = Math.floor(seconds * sampleRate);
  const edge = Math.floor(0.006 * sampleRate);
  const piece = ctx.createBuffer(numberOfChannels, length, sampleRate);
  for (let channel = 0; channel < numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel).slice(first, first + length);
    if (reversed) data.reverse();
    for (let i = 0; i < edge; i += 1) {
      data[i] *= i / edge;
      data[data.length - 1 - i] *= i / edge;
    }
    piece.copyToChannel(data, channel);
  }
  return piece;
}
