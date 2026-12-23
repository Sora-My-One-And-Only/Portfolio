/**
 * しずくが 1 つ落ちた音。その場で合成する（音声ファイルは使わない）。
 * 水面にできた泡が縮みながら鳴るので、高さがすばやく上がる。size（0〜1）が大きいほど低く、少し長い。
 */
export function drip(ctx: BaseAudioContext, out: AudioNode, size: number) {
  const now = ctx.currentTime + 0.01;
  const pitch = (980 - 460 * size) * (0.9 + Math.random() * 0.2);
  const level = 0.045 + 0.035 * size;
  // 2 つ目の小さな音は、はね返りの分。
  for (const [delay, share, up, length] of [[0, 1, 1.75, 0.09], [0.075 + 0.03 * size, 0.35, 2.3, 0.06]]) {
    const bubble = ctx.createOscillator();
    bubble.frequency.setValueAtTime(pitch * up * 0.55, now + delay);
    bubble.frequency.exponentialRampToValueAtTime(pitch * up, now + delay + length * 0.7);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now + delay);
    gain.gain.linearRampToValueAtTime(level * share, now + delay + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + length);
    bubble.connect(gain).connect(out);
    bubble.start(now + delay);
    bubble.stop(now + delay + length + 0.02);
  }
}
