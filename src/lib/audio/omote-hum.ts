import { takeBreath, type Breath } from './breathing';
import { runPast } from './footsteps';
import { callFromAfar, laugh } from './ghost-girl';
import { heartbeat } from './heartbeat';
import { OMOTE_VOLUME } from './levels';
import { outlet } from './master';
import { stir } from './oddities';
import { placeAround } from './space';

/** いちばん上と、いちばん下での音量。耳には差が比で聞こえるので、間は掛け算でつなぐ。下のほうでも、文章を読む邪魔にならない大きさにする */
const QUIET = 0.03;
const LOUD = 0.16;
/** スクロールに音量が追いつくまでの目安（秒）。遅らせて、いつの間にか大きくなっていたと感じさせる */
const FOLLOW = 3.4;

interface Dials {
  output: GainNode;
  /** 息をひそめている間だけ閉じる */
  breath: GainNode;
  /** 音の明るさ。下へ行くほど開いて、くぐもった音が近づいてくる */
  lowpass: BiquadFilterNode;
  /** 濁った響き。下のほうでだけ混ざる */
  sour: GainNode;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** depth（0 = ページのいちばん上、1 = いちばん下）での各つまみの値 */
export const humLevels = (depth: number) => {
  const d = clamp(depth);
  return { output: QUIET * (LOUD / QUIET) ** (d ** 1.5), cutoff: 110 + 210 * d * d, sour: clamp((d - 0.5) / 0.5) };
};

/** 低く落としたノイズ。ループの継ぎ目は、頭の部分を重ねてなめらかにつなぐ */
function rumble(ctx: BaseAudioContext) {
  const seam = Math.floor(ctx.sampleRate / 2);
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 9, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = last * 0.985 + (Math.random() * 2 - 1) * 0.015;
    data[i] = last * 6;
  }
  for (let i = 0; i < seam; i++) {
    const t = i / seam;
    const tail = data.length - seam + i;
    data[tail] = data[tail] * Math.sqrt(1 - t) + data[i] * Math.sqrt(t);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = seam / ctx.sampleRate;
  source.loopEnd = buffer.duration;
  return source;
}

/** 音のつながりを組み立てる。出力の音量は 0 で始める */
export function buildHum(ctx: BaseAudioContext): Dials {
  const output = ctx.createGain();
  output.gain.value = 0;
  // うねりの山が重なっても音が割れないように抑える。
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.ratio.value = 12;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = humLevels(0).cutoff;
  const breath = ctx.createGain();
  lowpass.connect(breath).connect(output).connect(limiter).connect(outlet(ctx));
  // 向きの計算の準備を、先に始めさせておく（最初の物音が欠けないように）。
  placeAround(ctx, output);

  const gain = (level: number, to: AudioNode | AudioParam) => {
    const node = ctx.createGain();
    node.gain.value = level;
    if (to instanceof AudioParam) node.connect(to);
    else node.connect(to);
    return node;
  };
  const tone = (frequency: number, level: number, to: AudioNode | AudioParam, type: OscillatorType = 'sine') => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = frequency;
    osc.connect(gain(level, to));
    osc.start();
  };

  // 遠くの機械のような音。わずかにずらした 2 本ずつで、息をするようにうねらせる。
  // 46Hz は小さなスピーカーでは鳴らないので、倍の高さも重ねて低音があるように聞かせる。
  tone(46, 0.2, lowpass);
  tone(46.4, 0.16, lowpass);
  tone(92.3, 0.09, lowpass, 'triangle');
  tone(138.9, 0.04, lowpass, 'triangle');

  // 空気の音。周期の合わない 2 つの波で強さを揺らし、繰り返しに気づかせない。
  const air = gain(0.55, lowpass);
  tone(0.071, 0.2, air.gain);
  tone(0.113, 0.14, air.gain);
  const source = rumble(ctx);
  source.connect(air);
  source.start();

  // 濁った響き。半音と三全音で重ねて、落ち着く先のない音にする。
  const sour = gain(0, lowpass);
  tone(97.8, 0.1, sour, 'triangle');
  tone(130.5, 0.09, sour, 'triangle');
  return { output, breath, lowpass, sour };
}

/** 表版でずっと鳴っている、不安になる低い音と、その奥で起きる物音。低い音はその場で合成する。 */
export class OmoteHum {
  private ctx?: AudioContext;
  private dials?: Dials;
  private on = false;
  /** ページのどこまで下りたか（0〜1） */
  private depth = 0;
  /** 足音・物音・声の出口。低い音を断ち切ったら、これも一緒に切る */
  private events?: GainNode;
  private noise?: AudioBuffer;
  /** いま鳴っている、訪問者自身の息を止める */
  private hush?: AbortController;
  /** 息をひそめ終わる時刻（音の時計の秒）。それまでは、心臓も物音も鳴らさない */
  private heldUntil = 0;
  /** 心臓の音の出口。断ち切ったあとも、問い詰められている間は鳴らせるように、低い音とは分けておく */
  private heart?: GainNode;

  /** 低い音が鳴っているか */
  get playing() { return this.on; }

  /** 最初の操作までは、ブラウザが音を出させてくれないので null を返す */
  private open() {
    if (navigator.userActivation?.hasBeenActive === false) return null;
    const ctx = this.ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    return ctx;
  }

  /** depth の大きさで鳴らす。鳴っている間に呼ぶと、その大きさへゆっくり近づける。share は、曲に席をゆずるときに掛ける割合 */
  play(depth: number, share = 1) {
    // 止まっていたところからは、いっそうゆっくり立ち上げる。
    const seconds = this.on ? FOLLOW : FOLLOW * 2;
    this.on = true;
    this.depth = clamp(depth);
    try {
      const ctx = this.open();
      if (!ctx) return;
      const { output, lowpass, sour } = this.dials ??= buildHum(ctx);
      const level = humLevels(depth);
      output.gain.setTargetAtTime(level.output * share, ctx.currentTime, seconds);
      lowpass.frequency.setTargetAtTime(level.cutoff, ctx.currentTime, seconds);
      sour.gain.setTargetAtTime(level.sour, ctx.currentTime, seconds);
    } catch {
      // 音が出せない環境でも、ページの操作は続ける。
    }
  }

  /** 低い音の奥で、何かを鳴らす。低い音が止まっている間は何もしない */
  private happen(sound: (ctx: AudioContext, noise: AudioBuffer, out: AudioNode) => void) {
    const { ctx } = this;
    if (!this.on || ctx?.state !== 'running' || ctx.currentTime < this.heldUntil) return;
    if (!this.noise) {
      this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (!this.events) {
      this.events = ctx.createGain();
      this.events.gain.value = OMOTE_VOLUME;
      this.events.connect(outlet(ctx));
    }
    sound(ctx, this.noise, this.events);
  }

  /** 誰かが走っていく */
  run() { this.happen((ctx, noise, out) => runPast(ctx, noise, out)); }
  /** 床がきしむ・電球が割れる・物が落ちる */
  stir() { this.happen(stir); }
  /** 斜め後ろで、小さく笑う */
  laugh() { this.happen((ctx, _, out) => laugh(ctx, out, 0.2)); }
  /** 遠くで、女の子の声がする */
  call() { this.happen((ctx, _, out) => callFromAfar(ctx, out, this.depth)); }

  /** 訪問者自身が、1 回息をする */
  breathe(breath: Breath) {
    this.happen((ctx, _, out) => {
      this.hush = new AbortController();
      void takeBreath(ctx, out, breath, this.hush.signal);
    });
  }

  /** 心臓を 1 拍打つ */
  beat(level: number, period: number) {
    try {
      const ctx = this.open();
      if (ctx?.state !== 'running' || ctx.currentTime < this.heldUntil) return;
      if (!this.heart) {
        this.heart = ctx.createGain();
        this.heart.connect(outlet(ctx));
      }
      // 前に断ち切ったときの絞りを戻す。
      this.heart.gain.cancelScheduledValues(ctx.currentTime);
      this.heart.gain.setValueAtTime(1, ctx.currentTime);
      heartbeat(ctx, this.heart, ctx.currentTime + 0.02, level, period);
    } catch {
      // 音が出せない環境でも、ページの操作は続ける。
    }
  }

  /** seconds の間だけ黙る */
  hold(seconds: number) {
    const { ctx, dials } = this;
    if (!this.on || !ctx || !dials) return;
    this.heldUntil = ctx.currentTime + seconds;
    this.hush?.abort();
    dials.breath.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    dials.breath.gain.setTargetAtTime(1, ctx.currentTime + seconds, 1.1);
  }

  /** 余韻を残さずに切る。プツッという雑音が出ない長さだけは残す */
  stop() {
    this.on = false;
    if (!this.ctx) return;
    this.dials?.output.gain.setTargetAtTime(0, this.ctx.currentTime, 0.012);
    this.events?.gain.setTargetAtTime(0, this.ctx.currentTime, 0.012);
    // 途中だった音が、また鳴り始めたときに続きから聞こえないよう、出口ごと作り直す。
    this.events = undefined;
    this.heart?.gain.setTargetAtTime(0, this.ctx.currentTime, 0.012);
  }

  dispose() {
    this.stop();
    const { ctx } = this;
    this.ctx = undefined;
    this.dials = undefined;
    this.heart = undefined;
    // 音を絞り切ってから閉じる（いきなり閉じるとプツッと鳴るため）。
    if (ctx) window.setTimeout(() => void ctx.close().catch(() => {}), 700);
  }
}
