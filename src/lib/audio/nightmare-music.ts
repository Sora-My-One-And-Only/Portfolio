import { outlet } from './master';
import { loadSample } from './samples';

/** 悪夢の曲（Gemini の Lyria で作った、壊れたオルゴールと、壁の向こうの鼻歌）と、繰り返す範囲（秒）。64 秒ごとに同じ所へ戻る */
const TRACK = 'nightmare';
const LOOP = { from: 1, to: 65 };

/** うるさくしない。赤くなるのに合わせて、気づかないうちに聞こえているようにする */
const LOUDEST = 0.15;
const FOLLOW = 1.6;
const CUT = 0.012;

/** near（0 = お礼を言われた所、1 = 表紙）での音量と、こもり具合。はじめは遠くの部屋から聞こえ、表紙に着くころ、すぐそばで鳴っている */
export function nightmareLevels(near: number) {
  const n = Math.min(1, Math.max(0, near));
  return { volume: LOUDEST * n ** 1.4, cutoff: 260 * (9000 / 260) ** n };
}

/** 最後の問いを断りきったあと、上へ戻るほど近づいてくる曲 */
export class NightmareMusic {
  private ctx?: AudioContext;
  private deck?: { master: GainNode; lowpass: BiquadFilterNode };
  private loading = false;
  private on = false;
  private near = 0;

  play(near: number) {
    this.on = true;
    this.near = near;
    // 読み込み直した直後は、最初の操作まで、ブラウザが音を出させてくれない。
    if (navigator.userActivation?.hasBeenActive === false) return;
    try {
      const ctx = this.ctx ??= new AudioContext();
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
      if (this.deck) this.settle();
      else void this.load(ctx);
    } catch {
      // 音が出せない環境でも、ページの操作は続ける。
    }
  }

  private async load(ctx: AudioContext) {
    if (this.loading) return;
    this.loading = true;
    try {
      const buffer = await loadSample(ctx, TRACK);
      if (this.ctx !== ctx) return;
      const master = ctx.createGain();
      master.gain.value = 0;
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = nightmareLevels(0).cutoff;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = LOOP.from;
      source.loopEnd = LOOP.to;
      source.connect(lowpass).connect(master).connect(outlet(ctx));
      source.start(0, LOOP.from);
      this.deck = { master, lowpass };
      if (this.on) this.settle();
    } catch {
      // 読み込めなければ、曲なしで続ける。次の操作で、もう一度試す。
    } finally {
      this.loading = false;
    }
  }

  private settle() {
    const { ctx, deck } = this;
    if (!ctx || !deck) return;
    const { volume, cutoff } = nightmareLevels(this.near);
    deck.master.gain.setTargetAtTime(volume, ctx.currentTime, FOLLOW);
    deck.lowpass.frequency.setTargetAtTime(cutoff, ctx.currentTime, FOLLOW);
  }

  /** 余韻を残さずに切る */
  stop() {
    this.on = false;
    if (this.ctx) this.deck?.master.gain.setTargetAtTime(0, this.ctx.currentTime, CUT);
  }

  dispose() {
    this.stop();
    const { ctx } = this;
    this.ctx = undefined;
    this.deck = undefined;
    if (ctx) window.setTimeout(() => void ctx.close().catch(() => {}), 200);
  }
}
