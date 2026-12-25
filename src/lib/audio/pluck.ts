/** はじいた弦の音の長さ（秒） */
const LONG = 3.6;
const made = new Map<number, AudioBuffer>();

/**
 * アコースティックギターの弦を、その場で作る（Karplus–Strong）。短い雑音を、弦の長さの輪の中で回し、
 * 回るたびに隣とならして高い音から消していく。はじめの雑音を丸めておくと、指の腹ではじいた、やわらかい音になる
 */
export function stringTone(ctx: AudioContext, hz: number) {
  let buffer = made.get(hz);
  if (buffer) return buffer;
  const rate = ctx.sampleRate, size = Math.floor(rate * LONG);
  buffer = ctx.createBuffer(1, size, rate);
  const out = buffer.getChannelData(0);
  const loop = rate / hz - 0.5, whole = Math.floor(loop), part = loop - whole;
  const ring = new Float32Array(whole + 2);
  let soft = 0;
  for (let i = 0; i < ring.length; i++) ring[i] = soft += (Math.random() * 2 - 1 - soft) * 0.42;
  // はじく所が弦の端から 1/7 のあたりなので、その倍音を弱める
  const pick = Math.max(1, Math.round(ring.length / 7));
  const start = ring.map((v, i) => v - ring[(i + pick) % ring.length] * 0.7);
  ring.set(start);
  const keep = 0.9965 - Math.min(0.004, hz / 220_000);
  let at = 0, last = 0, body = 0, peak = 0;
  for (let i = 0; i < size; i++) {
    const a = ring[at], b = ring[(at + 1) % ring.length];
    const now = a + (b - a) * part;
    ring[at] = (now * 0.5 + last * 0.5) * keep;
    last = now;
    at = (at + 1) % ring.length;
    // 胴の響き：低いほうを少し足す
    body += (now - body) * 0.045;
    out[i] = now * 0.75 + body * 1.4;
    peak = Math.max(peak, Math.abs(out[i]));
  }
  const fade = rate * 0.5;
  for (let i = 0; i < size; i++) out[i] *= (0.8 / peak) * Math.min(1, i / 60, (size - i) / fade);
  made.set(hz, buffer);
  return buffer;
}
