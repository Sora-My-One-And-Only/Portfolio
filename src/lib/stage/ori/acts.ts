import type { OriWord } from '../../../content/world-words/ori';
import type { OriEgg } from '../../ori/link';
import { clamp, mix, ramp } from '../maths';
import type { Turn } from '../plays';
import type { Spot } from './areas';
import { EMBER, GOLD, stoneAt, RING } from './decor';
import { LIGHT, type Glow } from './glow';
import { hop } from './moves';
import { blend, crouch, dive, hang, hug, leap, reach, run, sit, stand, type Pose } from './poses';
import type { Sign } from './spots';

/** うさぎと、彩蛋の小道具の、いまの置き方 */
export interface Puppet { at: Spot; pose: Pose; face: number; size: number; trail: number; see: number; back: Glow[]; front: Glow[]; /** 湖の高さの、上がり方 */ tide: number; /** 門の光り方 */ shine: number; /** 時間の遅さ（0〜1） */ slow: number }
/** 場面の、いまの様子 */
export interface Set { stop: Spot; asp: number; seat: Spot; floor: (x: number) => number; pane: Sign | null; time: number; alone: boolean }

/** 彩蛋ごとの、長さ・ひとこと・動きを減らす設定のときに見せる形・ある章 */
export const PLAYS: Record<OriEgg, Turn<OriWord>> = {
  leaf: { long: 5.6, lines: [['little', 2.2, 4.4]], still: [3.0, 3.6], chapter: 0 }, fruit: { long: 5.8, lines: [['full', 2.4, 4.7]], still: [3.0, 3.6], chapter: 1 }, ember: { long: 5.2, lines: [['borrowed', 3.4, 5.1]], still: [1.2, 3.4], chapter: 2 },
  tide: { long: 5.8, lines: [['chase', 2.2, 4.3]], still: [2.6, 3.6], chapter: 3 }, stone: { long: 5.4, lines: [['fits', 1.9, 3.9]], still: [2.4, 3.6], chapter: 4 }, plume: { long: 6.6, lines: [['again', 4.5, 6.5]], still: [5.0, 3.6], chapter: 5 },
};
export const EGGS = Object.keys(PLAYS) as OriEgg[];
const S = Math.sin, line = (a: Spot, b: Spot, k: number): Spot => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

/** 小道具が、押されるのを待っている所と、大きさ */
export function restOf(egg: OriEgg, { stop: [sx, sy], asp, seat, pane, time, alone }: Set): { at: Spot; r: number } | null {
  if (egg === 'leaf') return { at: [seat[0] + 0.40 + 0.025 * S(time * 0.8), seat[1] + 0.98 + 0.03 * S(time * 1.1)], r: 0.105 };
  if (egg === 'fruit') return { at: alone ? [seat[0] + 0.82, seat[1] + 0.50] : [sx + asp - 0.30, sy - 0.14], r: 0.125 };
  if (egg === 'ember') return alone || !pane ? null : { at: [pane.x + pane.w / 2 + 0.17, pane.y + pane.h * 0.24 + 0.02 * S(time * 1.3)], r: 0.10 };
  if (egg === 'tide') return alone ? null : { at: [sx + asp - 0.15, sy - 0.47], r: 0.13 };
  if (egg === 'stone') return { at: stoneAt([sx, sy], asp, RING.hole), r: 0.085 };
  return { at: [seat[0] + 0.52 + 0.04 * S(time * 0.6), seat[1] + 0.92 + 0.03 * S(time * 0.9)], r: 0.19 };
}
/** 何も起きていないときの小道具 */
export function idle(egg: OriEgg, set: Set, look: number): Glow | null {
  const place = restOf(egg, set); if (!place) return null; const { at: [x, y], r } = place, t = set.time, big = 1 + 0.16 * look;
  if (egg === 'leaf') return { kind: LIGHT.leaf, x, y, r: r * big, tint: [1, 0.88, 0.56], see: 1, a: 0.5 + 0.35 * S(t * 0.8) + 0.5 * look * S(t * 9), b: 0.45 + 0.4 * look };
  if (egg === 'fruit') return null;
  if (egg === 'ember') return { kind: LIGHT.seed, x, y, r: r * (big + 0.05 * S(t * 3)), tint: EMBER, see: 1 };
  if (egg === 'tide') return { kind: LIGHT.ripple, x, y, r: 0.17 * big, tint: [0.6, 0.85, 1], see: 0.8, a: (t * (0.28 + 0.4 * look)) % 1 };
  if (egg === 'stone') return look > 0 ? { kind: LIGHT.halo, x, y, r: 0.16, tint: [0.4, 0.92, 1], see: 0.5 * look } : null;
  return { kind: LIGHT.plume, x, y, r: r * big, tint: [0.20, 0.18, 0.42], see: 1, a: 1.15 + 0.22 * S(t * 0.7) + 0.2 * look * S(t * 7), b: 0.10 };
}
/** 枝にぶらさがった、3 つの実。t は、押されてからの時間（押されていなければ 0） */
export function fruits(set: Set, t: number, look: number, size: number): Glow[] {
  const place = restOf('fruit', set)!, [sx, sy] = set.seat, land = (x: number) => set.floor(x);
  return [[-0.055, 0.02, 0.092], [0.055, 0.035, 0.084], [0.0, -0.075, 0.098]].map(([dx, dy, r], j): Glow => {
    const from: Spot = [place.at[0] + dx + 0.012 * S(set.time * 1.2 + j) + 0.02 * look * S(set.time * 11 + j), place.at[1] + dy], tint: Glow['tint'] = j === 1 ? [1, 0.60, 0.40] : [1, 0.74, 0.36], u = t - j * 0.28, body = r * 0.6;
    if (u <= 0) return { kind: LIGHT.fruit, x: from[0], y: from[1], r, tint, see: ramp(0, 0.5, t === 0 ? 1 : t + 1), a: 0.1 * S(set.time * 1.2 + j), b: 0.35 };
    const goal: Spot = j === 0 ? [sx + 0.20 * size, sy + 0.32 * size] : j === 1 ? [sx + 0.72 * size, 0] : [sx + 1.02 * size, 0]; if (j) goal[1] = land(goal[0]) + body; const drop: Spot = [from[0] - 0.05, land(from[0] - 0.05) + body], fall = 0.42;
    if (u < fall) return { kind: LIGHT.fruit, x: from[0], y: mix(from[1], drop[1], (u / fall) ** 2), r, tint, see: 1, a: 0, b: 0.35 };
    const k = clamp((u - fall) / 0.95), x = mix(drop[0], goal[0], 1 - (1 - k) ** 1.6), base = mix(j ? land(x) + body : mix(land(x) + body, goal[1], ramp(0.55, 1, k)), goal[1], ramp(0.8, 1, k)), y = base + (j === 1 ? 0.26 : 0.14) * Math.abs(S(k * Math.PI * (j === 1 ? 2 : 3))) * (1 - k), gone = ramp(4.8, 5.4, t);
    return { kind: LIGHT.fruit, x, y: y + (j === 0 && k >= 1 ? 0.008 * S(set.time * 5) : 0) + 0.12 * gone, r: r * (1 - 0.5 * gone), tint, see: 1 - gone, a: (drop[0] - x) * 6, b: 0.35 + gone };
  });
}

/** 押された彩蛋を演じる。me は、いつものうさぎの置き方 */
export function perform(egg: OriEgg, t: number, me: Puppet, set: Set): Puppet {
  const { time, floor, asp, stop: [ox, oy], pane } = set, place = restOf(egg, set), at = me.at, size = me.size, front: Glow[] = [...me.front], back: Glow[] = [...me.back]; if (!place) return me;
  if (egg === 'leaf') {
    const small = ramp(1.55, 2.05, t) * (1 - ramp(4.5, 5.0, t)), s = mix(size, size * 0.50, small), top: Spot = [at[0] + 0.01, at[1] + s * (0.98 - 0.24 * small)], u = clamp(t / 1.5), up = ramp(4.6, 5.5, t), spot = up > 0 ? line(top, place.at, up) : line(place.at, top, u ** 1.15), wave = S(u * 10) * (1 - u);
    front.push({ kind: LIGHT.leaf, x: spot[0] + 0.15 * wave * (1 - up), y: spot[1] + 0.05 * Math.abs(wave) + 0.035, r: mix(0.105, 0.155, small), tint: [1, 0.88, 0.56], see: 1, a: mix(mix(0.5, 1.45, ramp(0.7, 1, u)) + 0.8 * Math.cos(u * 10) * (1 - u), 0.5, up) + 0.06 * S(time * 1.7) * small, b: 0.5 });
    return { ...me, size: s, front, back, pose: blend(stand(time, [clamp((spot[0] - at[0]) * 2, -1, 1), 0.9]), sit(time, [0.1, 0.1]), small) };
  }
  if (egg === 'fruit') { const held = ramp(1.25, 1.55, t) * (1 - ramp(4.7, 5.2, t)); return { ...me, face: 1, at: [at[0] - 0.05 * held, at[1]], pose: blend(stand(time, [0.9, mix(0.7, -0.3, ramp(0.2, 1, t))]), { ...hug(time), nod: 0.10 + 0.07 * S(time * 8) * ramp(1.8, 2.2, t) * (1 - ramp(2.3, 2.6, t)) }, held), front, back }; }
  if (egg === 'ember') {
    const grip: Spot = [place.at[0], place.at[1] - 0.10], under: Spot = [grip[0], grip[1] - 0.70 * size], edge = ox + asp, aim = mix(2.5, 0.16, ramp(0.75, 1.45, t)), hold = ramp(0.45, 0.6, t) * (1 - ramp(1.66, 1.72, t)); if (hold > 0) front.push({ kind: LIGHT.arrow, x: place.at[0] + Math.cos(aim) * 0.25, y: place.at[1] + Math.sin(aim) * 0.25, r: 0.17 * hold, tint: GOLD, see: hold, a: aim, b: 0.4 });
    front.push({ kind: LIGHT.seed, x: place.at[0], y: place.at[1], r: 0.10 * (1 + 0.5 * hold + 0.1 * S(t * 30) * hold), tint: EMBER, see: t > 1.7 && t < 4.4 ? 0.35 : 1 });
    if (t < 0.55) return { ...me, front, back, face: 1, trail: 0.8, slow: ramp(0.35, 0.55, t), at: hop(at, under, t / 0.55, 0.10), pose: leap(0.4 * t / 0.55) };
    if (t < 1.68) return { ...me, front, back, face: 1, slow: 1, at: under, pose: hang(time * 0.2, 0.2) };
    if (t < 2.5) { const k = (t - 1.68) / 0.42; return { ...me, front, back, face: 1, trail: 1, slow: 1 - ramp(0, 0.3, k), at: [mix(under[0], edge + 0.6, k), under[1] + 0.12 * k], see: k < 1 ? 1 : 0, pose: { ...dive(time, 1), spin: -Math.PI / 2 + 0.16 } }; }
    const k = clamp((t - 2.5) / 0.72), from: Spot = [ox - asp - 0.4, at[1] + 0.95]; return { ...me, front, back, face: 1, trail: k < 1 ? 1 : 0, at: k < 1 ? [mix(from[0], at[0], k), mix(from[1], at[1], k ** 1.7)] : at, pose: k < 1 ? leap(0.3 + 0.6 * k) : blend(crouch(time), stand(time, [0, 0]), ramp(3.25, 3.55, t)) };
  }
  if (egg === 'tide') {
    if (!pane) return me; const right: Spot = [pane.x + pane.w / 2 + 0.07, pane.y - pane.h * 0.05], up: Spot = [pane.x + pane.w * 0.26, pane.y + pane.h / 2 - 0.004], tide = 0.46 * ramp(0.1, 1.9, t) * (1 - ramp(3.4, 5.2, t)); front.push({ kind: LIGHT.spark, x: right[0], y: right[1] - 0.02, r: 0.20, tint: [0.7, 0.9, 1], see: ramp(0.3, 0.7, t) * (1 - ramp(1.5, 2.0, t)) }, { kind: LIGHT.ripple, x: place.at[0], y: place.at[1] + tide, r: 0.30, tint: [0.6, 0.85, 1], see: 1 - ramp(2, 3, t), a: (t * 0.9) % 1 });
    if (t < 0.5) return { ...me, tide, front, back, face: 1, at: [at[0], at[1] + tide], pose: blend(stand(time, [0.6, -0.9]), crouch(time), ramp(0.2, 0.5, t)) }; if (t < 1.05) return { ...me, tide, front, back, trail: 1, face: 1, at: hop([at[0], at[1] + tide * 0.5], right, (t - 0.5) / 0.55, 0.12), pose: leap((t - 0.5) / 0.55 * 0.9) }; if (t < 1.6) return { ...me, tide, front, back, trail: 1, face: -1, at: hop(right, up, (t - 1.05) / 0.55, 0.16), pose: leap((t - 1.05) / 0.55) };
    if (t < 4.6) return { ...me, tide, front, back, face: -1, at: up, pose: blend(crouch(time), { ...stand(time, [0.3, -0.9]), nod: 0.22, ears: [0.05, 0] }, ramp(1.6, 1.9, t)) }; const k = clamp((t - 4.6) / 0.62); if (k >= 1) front.push({ kind: LIGHT.ripple, x: at[0], y: at[1], r: 0.20, tint: [0.6, 0.85, 1], see: 1, a: clamp((t - 5.22) / 0.55) }); return { ...me, tide, front, back, face: -1, trail: k < 1 ? 0.7 : 0, at: k < 1 ? hop(up, at, k, 0.10) : at, pose: k < 1 ? leap(k) : blend(crouch(time), stand(time), ramp(5.25, 5.5, t)) };
  }
  if (egg === 'stone') {
    const foot: Spot = [place.at[0] - 0.10, floor(place.at[0] - 0.10)], high: Spot = [foot[0], place.at[1] - 0.62 * size], shine = ramp(1.05, 2.1, t) * (1 - ramp(4.5, 5.2, t)), placed = t > 0.98, gone = ramp(4.6, 5.2, t), hand = (p: Spot, lift = 0.40): Spot => [p[0] + 0.20 * size, p[1] + lift * size]; let body: Puppet;
    if (t < 0.55) { const k = t / 0.55, x = mix(at[0], foot[0], k); body = { ...me, face: 1, at: [x, floor(x)], pose: run(k * 1.6) }; } else if (t < 1.0) body = { ...me, face: 1, trail: 0.5, at: hop(foot, high, (t - 0.55) / 0.45, 0.02), pose: blend(leap(0.2), reach(time, [0.22, 0.20]), ramp(0.6, 0.9, t)) }; else if (t < 1.35) body = { ...me, face: 1, at: line(high, foot, ((t - 1.0) / 0.35) ** 1.8), pose: leap(0.7) }; else if (t < 4.4) body = { ...me, face: 1, at: foot, pose: blend(crouch(time), { ...stand(time, [0.7, 0.9]), nod: -0.12, hands: [[-0.15, -0.09], [0.15, -0.09]] }, ramp(1.35, 1.7, t)) }; else { const k = clamp((t - 4.4) / 0.8), x = mix(foot[0], at[0], k); body = { ...me, face: k < 1 ? -1 : 1, at: [x, floor(x)], pose: k < 1 ? run(k * 1.4) : stand(time) }; }
    const spot = placed ? place.at : hand(body.at, t < 0.55 ? 0.42 : mix(0.42, 0.66, ramp(0.6, 0.95, t))); front.push({ kind: LIGHT.carrot, x: spot[0], y: spot[1], r: 0.105, tint: [1, 0.72, 0.36], see: 1 - gone, a: placed ? -0.86 : 0.7, b: 0.25 + 0.5 * shine }); if (placed) back.push({ kind: LIGHT.halo, x: place.at[0], y: place.at[1], r: 0.30, tint: [1, 0.80, 0.50], see: (1 - ramp(1.0, 2.0, t)) * 0.9 }); return { ...body, front, back, shine };
  }
  // 羽根につかまって、空をひと回りする
  const cx = ox + asp * 0.22, cy = oy + 0.24, turn = ramp(0.45, 3.9, t), a = 0.75 + turn * Math.PI * 2, loop: Spot = [cx + Math.cos(a) * asp * 0.58, cy + S(a) * 0.46], wing = t < 0.45 ? place.at : t < 3.9 ? line(place.at, loop, ramp(0.45, 0.9, t)) : line(loop, place.at, ramp(3.9, 5.4, t)), way = -S(a), grip: Spot = [wing[0] - 0.02, wing[1] - 0.14], under: Spot = [grip[0], grip[1] - 0.70 * size];
  front.push({ kind: LIGHT.plume, x: wing[0], y: wing[1], r: 0.21, tint: [0.20, 0.18, 0.42], see: 1, a: 1.15 + 0.5 * way * ramp(0.45, 0.9, t) * (1 - ramp(3.7, 4.4, t)) + 0.05 * S(time * 5), b: 0.10 });
  if (t < 0.45) return { ...me, front, back, face: 1, trail: 0.6, at: hop(at, under, t / 0.45, 0.06), pose: leap(0.5 * t / 0.45) }; if (t < 3.9) return { ...me, front, back, face: way < 0 ? -1 : 1, trail: 0.75, at: under, pose: hang(time, 0.8) };
  const k = clamp((t - 3.9) / 0.5); return { ...me, front, back, trail: 0, at: k < 1 ? hop([cx + Math.cos(0.75) * asp * 0.58 - 0.02, cy + S(0.75) * 0.46 - 0.14 - 0.70 * size], at, k, 0.03) : at, pose: k < 1 ? leap(k) : blend(crouch(time), sit(time, [-0.3, 0.7]), ramp(4.4, 4.8, t)) };
}
