/**
 * 鍵のかかった扉を開けようとしたときの音。取っ手を回しても金具が引っかかり、扉がガタつくだけで開かない。
 * その場で合成する（音声ファイルは使わない）。
 */

const random = (low: number, high: number) => low + Math.random() * (high - low);

/** 金具の響き。[高さ, 大きさ, 長さ] */
const LATCH: [number, number, number][] = [[1480, 0.5, 0.05], [2630, 0.42, 0.04], [4120, 0.3, 0.028], [6050, 0.16, 0.018]];

/** 金具どうしが当たる「カチャ」 */
function clack(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode, at: number, level: number, pitch: number) {
  for (const [frequency, amount, length] of LATCH) {
    const metal = ctx.createOscillator();
    metal.type = 'triangle';
    metal.frequency.value = frequency * pitch * random(0.98, 1.02);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level * amount, at);
    gain.gain.exponentialRampToValueAtTime(level * amount * 0.004, at + length);
    metal.connect(gain).connect(out);
    metal.start(at);
    metal.stop(at + length);
  }
  const scratch = ctx.createBufferSource();
  scratch.buffer = noise;
  const edge = ctx.createBiquadFilter();
  edge.type = 'bandpass';
  edge.frequency.value = 3400 * pitch;
  edge.Q.value = 1.4;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(level * 1.5, at);
  gain.gain.exponentialRampToValueAtTime(level * 0.006, at + 0.03);
  scratch.connect(edge).connect(gain).connect(out);
  scratch.start(at, Math.random() * 0.8, 0.035);
}

/** 扉が枠に当たる、低い「ガタ」 */
function jolt(ctx: BaseAudioContext, out: AudioNode, at: number, level: number) {
  for (const [frequency, amount, length] of [[92, 1, 0.13], [205, 0.6, 0.07]]) {
    const board = ctx.createOscillator();
    board.frequency.setValueAtTime(frequency * 1.2, at);
    board.frequency.exponentialRampToValueAtTime(frequency, at + 0.03);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level * amount, at + 0.003);
    gain.gain.exponentialRampToValueAtTime(level * amount * 0.004, at + length);
    board.connect(gain).connect(out);
    board.start(at);
    board.stop(at + length);
  }
}

/** 壁のスイッチを、パチンと切る。押しこむ音のすぐあとに、奥で止まる低い音 */
export function flipSwitch(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode) {
  const at = ctx.currentTime + 0.005;
  clack(ctx, noise, out, at, 0.05, 0.92);
  clack(ctx, noise, out, at + 0.024, 0.09, 0.58);
}

/** 取っ手を回す → 引っかかる → 2〜3 回揺する */
export function rattleLock(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode) {
  let at = ctx.currentTime + 0.005;
  const pitch = random(0.9, 1.08);
  clack(ctx, noise, out, at, 0.05, pitch * 1.15);
  at += random(0.08, 0.11);
  clack(ctx, noise, out, at, 0.085, pitch * 0.86);
  at += random(0.1, 0.14);
  const shakes = Math.random() < 0.5 ? 2 : 3;
  for (let i = 0; i < shakes; i++) {
    const level = random(0.75, 1) * (1 - i * 0.18);
    jolt(ctx, out, at, 0.13 * level);
    clack(ctx, noise, out, at + 0.008, 0.07 * level, pitch * random(0.94, 1.04));
    at += random(0.085, 0.12);
  }
}
