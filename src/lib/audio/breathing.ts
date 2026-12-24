import { loadSample } from './samples';

/**
 * 奥へ進むほど速くなる、訪問者自身の息。向きは付けず、頭の中で聞こえるように、こもらせる。
 * 録音は、落ち着いた息から急いだ息までを 1 本に並べたもの（1 息ごとの大きさはそろえてある）。深さに合う 1 息だけを切り出して鳴らす。
 */
export const BREATHING = 'breathing';
/** 1 息ごとの始まり（秒）。あとのものほど短く、荒い。最後の数は、録音の終わり */
const CUTS = [0, 2.86, 5.28, 7.22, 8.79, 10.09, 11.22, 12.2, 13.13] as const;
/** 息から息までの間（秒）。いちばん浅い所と、いちばん深い所 */
const SLOW = 4.8;
const FAST = 1.25;
/** 大きさ。いちばん深い所でも、曲より小さくとどめる */
const FAINT = 0.14;
const NEAR = 0.24;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** depth（0〜1）での 1 息。wobble（-1〜1）は、同じ息が続かないようにする揺れ */
export function breathOf(depth: number, wobble = 0) {
  const d = clamp(depth);
  const last = CUTS.length - 2;
  const pick = Math.min(last, Math.max(0, Math.round(d * last + wobble * 0.7)));
  const from = CUTS[pick];
  const length = CUTS[pick + 1] - from;
  return {
    from, length,
    period: Math.max(length + 0.12, SLOW * (FAST / SLOW) ** d * (1 + wobble * 0.08)),
    level: FAINT * (NEAR / FAINT) ** d,
    cutoff: 900 + 1500 * d,
  };
}
export type Breath = ReturnType<typeof breathOf>;

/** 1 息だけ鳴らす。signal で、途中でも息をひそめる */
export async function takeBreath(ctx: BaseAudioContext, out: AudioNode, { from, length, level, cutoff }: Breath, signal: AbortSignal) {
  try {
    const source = ctx.createBufferSource();
    source.buffer = await loadSample(ctx, BREATHING);
    if (signal.aborted) return;
    const muffle = ctx.createBiquadFilter();
    muffle.type = 'lowpass';
    muffle.frequency.value = cutoff;
    const gain = ctx.createGain();
    gain.gain.value = level;
    source.connect(muffle).connect(gain).connect(out);
    source.start(ctx.currentTime + 0.01, from, length);
    signal.addEventListener('abort', () => gain.gain.setTargetAtTime(0, ctx.currentTime, 0.06), { once: true });
  } catch {
    // 音が出せない環境でも、ページの操作は続ける。
  }
}
