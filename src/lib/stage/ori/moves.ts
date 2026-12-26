import { clamp, mix, ramp } from '../maths';
import type { Spot } from './areas';
import { blend, crouch, dive, glide, leap, run, sit, stand, type Pose } from './poses';

/** 章から章へ移る間の、うさぎの居場所と姿勢。f は進み（0〜1）、a・b は、出る所と着く所（森の座標） */
export interface Move { at: Spot; pose: Pose; face: number; /** 光の帯の濃さ */ trail: number }
const line = (a: Spot, b: Spot, k: number): Spot => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
/** 弓なりに跳ぶ */
const hop = (a: Spot, b: Spot, q: number, high: number): Spot => { const [x, y] = line(a, b, q); return [x, y + high * 4 * q * (1 - q)]; };
export { hop };

/** 枝を走って、先から跳ぶ */
function runOff(f: number, a: Spot, b: Spot, t: number, floor: (x: number) => number): Move {
  const tip: Spot = [a[0] + 0.40, floor(a[0] + 0.40)];
  if (f < 0.10) return { at: a, pose: blend(stand(t), crouch(t), f / 0.10), face: 1, trail: 0 };
  if (f < 0.34) { const k = (f - 0.10) / 0.24, x = mix(a[0], tip[0], k); return { at: [x, floor(x)], pose: blend(crouch(t), run(k * 1.9), ramp(0, 0.3, k)), face: 1, trail: 0.4 * k }; }
  const q = clamp((f - 0.34) / 0.56); return { at: hop(tip, b, q, 0.62), pose: q < 0.97 ? leap(q) : blend(leap(1), crouch(t), 1), face: 1, trail: 1 - ramp(0.9, 1, q), ...(f > 0.90 ? { at: b, pose: blend(crouch(t), stand(t), ramp(0.90, 1, f)) } : {}) };
}
/** 宙の光から光へ、はじかれるように昇る */
function bounceUp(f: number, a: Spot, b: Spot, t: number, lights: Spot[]): Move {
  if (f < 0.10) return { at: a, pose: blend(stand(t), crouch(t), f / 0.10), face: -1, trail: 0 };
  const stops = [a, ...lights, b], q = clamp((f - 0.10) / 0.82), n = stops.length - 1, i = Math.min(n - 1, Math.floor(q * n)), k = q * n - i, from = stops[i], to = stops[i + 1], face = to[0] >= from[0] ? 1 : -1, spin = i > 0 ? -Math.PI * 2 * ramp(0, 0.7, k) : 0;
  return { at: f > 0.92 ? b : hop(from, to, ramp(0, 1, k) * 0.35 + k * 0.65, i === n - 1 ? 0.24 : 0.10), pose: f > 0.92 ? blend(crouch(t), stand(t), ramp(0.92, 1, f)) : { ...leap(k * 0.9), spin }, face, trail: 1 - ramp(0.92, 1, f) };
}
/** 耳を広げて、谷を滑っていく */
function sail(f: number, a: Spot, b: Spot, t: number): Move {
  if (f < 0.16) { const k = f / 0.16; return { at: [a[0] + 0.10 * k, a[1] + 0.26 * Math.sin(k * Math.PI / 2)], pose: blend(crouch(t), leap(k * 0.6), ramp(0, 0.5, k)), face: 1, trail: k }; }
  const k = (f - 0.16) / 0.72, from: Spot = [a[0] + 0.10, a[1] + 0.26]; if (k < 1) { const [x, y] = line(from, [b[0], b[1] + 0.14], k); return { at: [x, y + 0.20 * Math.sin(k * Math.PI) + 0.05 * Math.sin(k * 9)], pose: blend(leap(0.6), glide(t), ramp(0, 0.15, k)), face: 1, trail: 0.8 }; }
  const q = clamp((f - 0.88) / 0.12); return { at: [b[0], b[1] + 0.14 * (1 - q) ** 2], pose: blend(glide(t), sit(t), ramp(0, 0.8, q)), face: 1, trail: 0.8 * (1 - q) };
}
/** 葉から跳んで、頭から水へ。沈んで、底に降りる */
function plunge(f: number, a: Spot, b: Spot, t: number, level: number): Move {
  const top: Spot = [mix(a[0], b[0], 0.35), Math.max(a[1], level) + 0.42], sink: Spot = [mix(a[0], b[0], 0.55), level];
  if (f < 0.20) { const k = f / 0.20; return { at: hop(a, top, k, 0.10), pose: blend(sit(t), leap(k * 0.5), ramp(0, 0.4, k)), face: 1, trail: k }; }
  if (f < 0.42) { const k = (f - 0.20) / 0.22; return { at: hop(top, sink, k * k * 0.5 + k * 0.5, 0.05), pose: blend(leap(0.5), dive(t, -1), ramp(0, 0.6, k)), face: 1, trail: 1 }; }
  const k = (f - 0.42) / 0.58, up = ramp(0.35, 0.72, k); return { at: [mix(sink[0], b[0], ramp(0, 0.9, k)), mix(sink[1], b[1], 1 - (1 - k) ** 1.7)], pose: blend(dive(t, -1), { ...stand(t), hands: [[-0.26, 0.05 + 0.03 * Math.sin(t * 3)], [0.24, 0.07 + 0.03 * Math.sin(t * 3 + 1)]] }, up), face: 1, trail: 1 - ramp(0.4, 0.9, k) };
}
/** 門の光に押し上げられて、水を抜け、空の枝まで */
function rocket(f: number, a: Spot, b: Spot, t: number): Move {
  if (f < 0.12) return { at: a, pose: blend(stand(t), crouch(t), f / 0.12), face: 1, trail: 0 };
  const top: Spot = [b[0] - 0.05, b[1] + 0.46]; if (f < 0.80) { const k = (f - 0.12) / 0.68, e = k * k * (3 - 2 * k); return { at: [mix(a[0], top[0], ramp(0.2, 1, k)), mix(a[1], top[1], e)], pose: blend(crouch(t), dive(t, 1), ramp(0, 0.12, k)), face: 1, trail: 1 }; }
  const q = clamp((f - 0.80) / 0.16); return { at: q < 1 ? hop(top, b, q, 0.05) : b, pose: blend({ ...leap(q), spin: Math.PI * 2 * (1 - q) }, sit(t), ramp(0.6, 1, q)), face: -1, trail: 1 - q };
}
export function travel(i: number, f: number, [a, b]: [Spot, Spot], t: number, { lights, level, floor }: { lights: Spot[]; level: number; floor: (x: number) => number }): Move {
  return i === 0 ? runOff(f, a, b, t, floor) : i === 1 ? bounceUp(f, a, b, t, lights) : i === 2 ? sail(f, a, b, t) : i === 3 ? plunge(f, a, b, t, level) : rocket(f, a, b, t);
}
