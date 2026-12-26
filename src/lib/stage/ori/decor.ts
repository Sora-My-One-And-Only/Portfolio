import { bloomed, call } from '../../ori/link';
import { PROFILE_TOPICS } from '../../../content/profile';
import { clamp, mix } from '../maths';
import { AREAS, sideX, type Spot } from './areas';
import { LIGHT, type Glow } from './glow';
import type { Knot } from './ribbon';
import { signs, type View } from './spots';

export type Vine = { knots: Knot[]; see: number; upto: number };
/** 場面に足すもの。back は、うさぎの奥、front は、手前。float は、水に浮かぶもの。vines は、光るつる */
export interface Decor { back: Glow[]; front: Glow[]; float: Glow[]; vines: Vine[] }
const GOLD: Glow['tint'] = [1, 0.80, 0.46], ROSE: Glow['tint'] = [1, 0.62, 0.52], SEA: Glow['tint'] = [0.56, 1, 0.84], ICE: Glow['tint'] = [0.55, 0.80, 1], CYAN: Glow['tint'] = [0.40, 0.92, 1], EMBER: Glow['tint'] = [1, 0.52, 0.16];
/** なめらかに、目あてへ近づく値。名前ごとに 1 つ覚えておく */
const eased = new Map<string, number>();
export function ease(name: string, goal: number, dt: number, rate = 6, first = goal) { const old = eased.get(name) ?? first, next = old + (goal - old) * (1 - Math.exp(-dt * rate)); eased.set(name, next); return next; }

/** 森の中を漂う光の粒。数は少なく、大きさをそろえない */
function motes(out: Glow[], [ax, ay]: Spot, asp: number, time: number, seed: number, many: number, tint: Glow['tint']) {
  for (let i = 0; i < many; i++) { const a = seed * 7.3 + i * 2.399, u = (i * 0.618 + seed * 0.37) % 1, v = (i * 0.414 + seed * 0.21) % 1, near = i % 3 === 0 ? 1 : 0.55; out.push({ kind: LIGHT.spark, x: ax + (u * 2 - 1) * asp * 0.96 + 0.10 * Math.sin(time * 0.31 + a), y: ay - 0.75 + v * 1.5 + 0.09 * Math.sin(time * 0.43 + a * 1.7), r: (0.055 + 0.05 * ((i * 0.77) % 1)) * near * 1.5, tint, see: (0.35 + 0.35 * Math.sin(time * (0.7 + u) + a)) * near }); }
}
/** 門の輪：真ん中・半径・石の数 */
export const RING = { x: -1.02, y: 0.084, r: 0.425, many: 14, hole: 9 } as const;
export const stoneAt = ([ax, ay]: Spot, asp: number, k: number): Spot => { const a = (-38 + k * 19.7) * Math.PI / 180; return [ax + asp + RING.x + Math.cos(a) * RING.r, ay + RING.y + Math.sin(a) * RING.r]; };

/** 章ごとの光るもの。画面の部品（つぼみ・果灯・睡蓮の葉）は、部品のある所に描く */
export function decor(i: number, view: View, { stop, held, time, dt, tide, shine }: { stop: Spot; held: boolean; time: number; dt: number; /** 湖が、いつもより、どれだけ高いか */ tide: number; /** 門の光り方（彩蛋） */ shine: number }): Decor {
  const out: Decor = { back: [], front: [], float: [], vines: [] }, { back, front } = out, home = held ? stop : null, { asp } = view, small = view.alone ? 0.6 : 1;
  const tints = [ROSE, GOLD, SEA, ICE, CYAN, GOLD]; motes(i === 5 ? front : back, stop, asp, time, i + 1, Math.round([9, 10, 9, 12, 8, 9][i] * small), i === 0 ? [0.86, 0.80, 1] : tints[i]);
  if (i === 1) {
    const list = signs(1, 'bud', view, home), hot = bloomed(); list.forEach((s, k) => { const open = ease(`bud${k}`, s.hot || hot === PROFILE_TOPICS[k] ? 1 : 0, dt, 7), r = s.h * 0.60; out.vines.push({ knots: Array.from({ length: 7 }, (_, n): Knot => { const u = n / 6; return [s.x + 0.035 * Math.sin(u * 4 + k * 2) * (1 - u), mix(s.y + 0.95, s.y + r * 0.92, u), 0.012]; }), see: 0.42, upto: 1.05 }); back.push({ kind: LIGHT.flower, x: s.x, y: s.y, r, tint: k % 2 ? [1, 0.70, 0.52] : [1, 0.80, 0.50], see: 1, a: open, seed: k * 0.31 }); });
    for (const s of signs(1, 'vine', view, home)) { const grown = ease('vine', 1.05, dt, 1.1, 0), top = s.y + s.h / 2; out.vines.push({ knots: Array.from({ length: 40 }, (_, n): Knot => { const u = n / 39; return [s.x + 0.022 * Math.sin(u * 13 + 0.6), top - u * s.h, 0.020 - 0.008 * u]; }), see: 0.9, upto: grown }); }
    for (const [k, s] of signs(1, 'leaf', view, home).entries()) back.push({ kind: LIGHT.leaf, x: s.x, y: s.y, r: s.h * 0.62, tint: [1, 0.86, 0.50], see: ease(`leaf${k}`, 1, dt, 1.4 - k * 0.2, 0), a: -1.25 + (k % 2 ? 2.5 : 0) + 0.10 * Math.sin(time * 1.1 + k), b: 0.35 });
  }
  if (i === 2) {
    // 窓の縁の光は、いま掛かっている絵の、縦と横の比に合わせる
    const img = document.querySelector<HTMLImageElement>('.or-shot img'), long = img?.naturalWidth ? img.naturalWidth / img.naturalHeight : 16 / 9;
    for (const s of signs(2, 'pane', view, home)) back.push({ kind: LIGHT.frame, x: s.x, y: s.y, r: 0.24, tint: SEA, see: 0.42, a: ease('frame', Math.min(s.w, s.h * long), dt, 9) / 2, b: Math.min(s.h, s.w / long) / 2 });
    signs(2, 'lantern', view, home).forEach((s, k) => { const lit = ease(`lantern${k}`, s.on ? 1 : s.hot ? 0.62 : 0.10, dt, 5); back.push({ kind: LIGHT.lantern, x: s.x, y: s.y - s.h * 0.06, r: s.h * 0.80, tint: k % 2 ? [0.62, 1, 0.78] : [0.98, 0.90, 0.56], see: 1, a: lit, seed: k * 0.23 }); });
  }
  if (i === 3) {
    for (const s of signs(3, 'pane', view, home)) back.push({ kind: LIGHT.frame, x: s.x, y: s.y, r: 0.20, tint: ICE, see: 0.40, a: s.w / 2, b: s.h / 2 });
    signs(3, 'pad', view, home).forEach((s, k) => { const lit = ease(`pad${k}`, s.on ? 1 : s.hot ? 0.6 : 0, dt, 6), bob = 0.006 * Math.sin(time * 0.9 + k * 1.7); out.float.push({ kind: LIGHT.pad, x: s.x, y: s.y + bob + tide, r: s.w * 0.56, tint: k % 3 === 1 ? ROSE : SEA, see: 1, a: lit, seed: (k * 0.37) % 1 }); });
  }
  if (i === 4) {
    const on = ease('call', call() ? 1 : 0, dt, 2.2), full = Math.max(on, shine), x = stop[0] + asp + RING.x, y = stop[1] + RING.y; back.push({ kind: LIGHT.veil, x, y: y - 0.02, r: 0.345, tint: CYAN, see: 0.42 + 0.75 * full }, { kind: LIGHT.halo, x, y, r: 0.95, tint: CYAN, see: 0.10 + 0.24 * full });
    for (let k = 0; k < RING.many; k++) { if (k === RING.hole && shine <= 0) continue; const [gx, gy] = stoneAt(stop, asp, k); back.push({ kind: LIGHT.rune, x: gx, y: gy, r: 0.052, tint: CYAN, see: 1, a: clamp(0.14 + 0.10 * Math.sin(time * 0.9 + k * 1.3) + full * 1.9 - (k / RING.many) * 0.9 * (1 - full)), seed: k + 1 }); }
  }
  if (i === 5) for (let k = 0; k < 4; k++) { const u = (time * 0.028 + k * 0.27) % 1, a = k * 1.9; front.push({ kind: LIGHT.leaf, x: stop[0] + asp * (1.1 - 2.2 * u) + 0.10 * Math.sin(time * 0.7 + a), y: stop[1] + 0.75 - 0.95 * ((u * 1.3 + k * 0.23) % 1) + 0.05 * Math.sin(time * 1.1 + a), r: 0.034 + 0.012 * (k % 3), tint: [1, 0.90, 0.72], see: 0.9 * Math.min(1, u * 8, (1 - u) * 8), a: a + time * 0.6, b: 0.3 }); }
  return out;
}
export const lampOf = (i: number, asp: number): Spot => [sideX(AREAS[i].lamp.side, AREAS[i].lamp.x, asp), AREAS[i].lamp.y];
export { EMBER, GOLD, ROSE };
