import { BoxGeometry, type BufferGeometry, ConeGeometry, CylinderGeometry, LatheGeometry, Vector2, type Vector3Tuple } from 'three';
import { dice } from '../maths';
import { bit, fuse } from '../parts';
import { arch, lunette, prism } from './arch';
import { pane } from './panes';
import { cutOf } from './stone';

/** 材料ごとに集める、街の部品 */
export interface Heap { stone: BufferGeometry[]; brick: BufferGeometry[]; paint: BufferGeometry[]; glass: BufferGeometry[]; lit: BufferGeometry[]; flame: BufferGeometry[] }
export const heap = (): Heap => ({ stone: [], brick: [], paint: [], glass: [], lit: [], flame: [] });
/** 種類ごとに、まとめて動かして、街へ足す */
export function settle(from: Heap, to: Heap, put: (one: BufferGeometry) => BufferGeometry) { for (const key of Object.keys(from) as (keyof Heap)[]) to[key].push(...from[key].map(put)); }

const WALL = ['#82868c', '#8c8a86', '#767d86', '#85817c'], TRIM = ['#a2a5a8', '#a9a6a0', '#979da4', '#a5a19b'], DOOR = ['#3a0c12', '#101c1a', '#12161f', '#2a1510'], IRON = '#15171c', SLATE = '#232830';
/** 1 階・2 階から上の高さ、軒の高さ（m） */
export const GROUND = 3.7, FLOOR = 3.0, tallOf = (floors: number) => GROUND + FLOOR * floors;

/** 古い石造りの建物 1 棟（正面が +z）。warm は、明かりのついた窓の割合 */
export function house(seed: number, w: number, floors: number, warm: number): Heap {
  const all = heap(), brick = seed % 5 === 1 || seed % 5 === 3, [wall, trim] = [WALL[seed % 4], TRIM[seed % 4]], high = tallOf(floors), n = Math.max(2, Math.round(w / 1.7)), step = w / n, cut = cutOf('trim', seed), face = cutOf(floors > 2 ? 'tall' : 'wall', seed);
  const box = (into: BufferGeometry[], tint: string, size: Vector3Tuple, at: Vector3Tuple, gloss: number, code: number) => into.push(bit(new BoxGeometry(...size), tint, { at }, gloss, code));
  const stone = (size: Vector3Tuple, at: Vector3Tuple, tint = trim) => box(all.stone, tint, size, at, 0.3, cut), iron = (size: Vector3Tuple, at: Vector3Tuple, tint = IRON, gloss = 0.62) => box(all.paint, tint, size, at, gloss, 0);
  box(brick ? all.brick : all.stone, brick ? '#5d3a30' : wall, [w, high, 0.6], [0, high / 2, -0.3], 0.2, face); stone([w, 0.7, 0.14], [0, 0.35, 0.05]);
  // 階の間の帯・軒の蛇腹・屋根・煙突
  for (const [y, h, d] of [[GROUND - 0.08, 0.16, 0.18], [GROUND + 0.10, 0.20, 0.32], [high - 0.42, 0.14, 0.16], [high - 0.10, 0.30, 0.52]]) stone([w + 0.06, h, d], [0, y, d / 2]);
  for (let i = 0; i < w / 0.42; i++) stone([0.15, 0.18, 0.26], [-w / 2 + 0.21 + i * 0.42, high - 0.32, 0.16]);
  const roof = new BoxGeometry(w, 2.1, 1.2), spot = roof.getAttribute('position'); for (let i = 0; i < spot.count; i++) if (spot.getY(i) > 0) spot.setZ(i, spot.getZ(i) - 0.75); roof.computeVertexNormals(); all.paint.push(bit(roof, SLATE, { at: [0, high + 1.05, -0.45] }, 0.45));
  for (const x of [-0.42, 0.40]) { box(all.stone, wall, [0.8, 1.7, 0.6], [x * w, high + 2.2, -0.9], 0.2, face); stone([0.94, 0.16, 0.74], [x * w, high + 3.05, -0.9]); for (const k of [-1, 0, 1]) all.stone.push(bit(new CylinderGeometry(0.09, 0.11, 0.44, 10), '#6a4a3c', { at: [x * w + k * 0.24, high + 3.32, -0.9] }, 0.2, cut)); }
  // 角石。端の窓の枠に、かからない長さにする
  const free = step / 2 - 0.55; for (let y = 0.8; y < high - 0.6; y += 0.42) for (const s of [-1, 1]) { const long = free * (Math.round(y / 0.42) % 2 ? 1 : 0.62); stone([long, 0.385, 0.08], [s * (w / 2 - long / 2), y, 0.03]); }
  const window_ = (x: number, y: number, ww: number, wh: number, on: boolean, top: number) => {
    (on ? all.lit : all.glass).push(pane(x, y, ww, wh, seed * 131 + Math.round(x * 17) + Math.round(y * 29)));
    const head = y + wh / 2; for (const s of [-1, 1]) stone([0.10, wh + 0.12, 0.16], [x + s * (ww / 2 + 0.04), y, 0.07]); if (top !== 2) stone([ww + 0.18, 0.11, 0.16], [x, head + 0.04, 0.07]); stone([ww + 0.38, 0.10, 0.28], [x, y - wh / 2 - 0.06, 0.13]);
    iron([0.045, wh, 0.07], [x, y, 0.05]); iron([ww, 0.05, 0.08], [x, y + wh * 0.10, 0.05]); iron([ww, 0.03, 0.06], [x, y - wh * 0.24, 0.05]);
    // 窓の上：三角の破風（くぼんだ面を、斜めの縁が囲む）か、石のアーチと半円の窓
    if (top === 1) {
      const half = ww / 2 + 0.24, up = 0.34, lean = Math.atan(up / half); stone([half * 2, 0.10, 0.28], [x, head + 0.20, 0.13]); all.stone.push(bit(prism([[-half, 0], [half, 0], [0, up]], 0.10), wall, { at: [x, head + 0.25, 0] }, 0.3, cut));
      for (const s of [-1, 1]) all.stone.push(bit(new BoxGeometry(Math.hypot(half, up) + 0.05, 0.075, 0.26), trim, { at: [x + s * half / 2, head + 0.25 + up / 2 + 0.03, 0.12], turn: [0, 0, -s * lean] }, 0.3, cut));
    } else if (top === 2) {
      const half = ww / 2, rise = half * (y < GROUND ? 0.92 : 0.50); all.stone.push(...arch(half + 0.005, rise, 0.13, 0.15).map(one => bit(one, trim, { at: [x, head, 0] }, 0.3, cut)));
      (on ? all.lit : all.glass).push(pane(x, head, ww, rise, seed * 131 + Math.round(x * 17), lunette(ww, rise))); iron([ww, 0.055, 0.09], [x, head, 0.06]); iron([0.040, rise, 0.06], [x, head + rise / 2, 0.05]);
      for (const s of [-1, 1]) all.paint.push(bit(new BoxGeometry(half * 1.02, 0.030, 0.05).translate(half * 0.51, 0, 0), IRON, { at: [x, head, 0.045], turn: [0, 0, Math.PI / 2 - s * 0.86], size: [Math.hypot(0.76, 0.65 * rise / half), 1, 1] }, 0.62));
    }
  };
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) window_(-w / 2 + (i + 0.5) * step, GROUND + FLOOR * f + 1.52, 0.86, f === floors - 1 ? 1.35 : 1.72, dice(seed * 31 + f, i, 7) < warm, f === 0 ? 1 : f === 1 ? 2 : 0);
  // 1 階：大きな窓と、扉
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * step; if (i !== seed % n) { window_(x, 1.99, Math.min(0.94, step - 0.72), 1.76, dice(seed, i, 9) < warm * 0.8, 2); continue; }
    const door = DOOR[(seed >> 1) % 4]; iron([1.0, 2.35, 0.06], [x, 1.75, 0.02], door, 0.66); for (const s of [-1, 1]) { stone([0.20, 2.9, 0.26], [x + s * 0.64, 1.85, 0.10]); for (const k of [0, 1]) iron([0.34, 0.72, 0.03], [x + s * 0.23, 1.2 + k * 0.95, 0.06], door, 0.70); }
    stone([1.66, 0.24, 0.40], [x, 3.34, 0.18]); stone([1.5, 0.16, 0.5], [x, 0.42, 0.24]); stone([1.8, 0.16, 0.8], [x, 0.26, 0.38]);
  }
  // 2 階の、鉄の手すり・雨どい
  if (seed % 3 !== 1) { const y = GROUND + 0.24, long = w * 0.86; stone([long, 0.08, 0.72], [0, y, 0.40]); iron([long, 0.035, 0.035], [0, y + 0.86, 0.72]); iron([long, 0.025, 0.025], [0, y + 0.16, 0.72]); for (let i = 0; i <= long / 0.15; i++) iron([0.018, 0.80, 0.018], [-long / 2 + i * 0.15, y + 0.46, 0.72]); }
  all.paint.push(bit(new CylinderGeometry(0.05, 0.05, high - 0.4, 8), IRON, { at: [w / 2 - 0.16, high / 2, 0.12] }, 0.6));
  return all;
}
/** ガス灯。原点は、足もと */
export function gaslight(): Heap {
  const all = heap(), post = new LatheGeometry([[0.17, 0], [0.17, 0.10], [0.13, 0.14], [0.12, 0.46], [0.085, 0.54], [0.060, 0.62], [0.046, 1.3], [0.040, 2.5], [0.062, 2.54], [0.062, 2.60], [0.034, 2.64], [0.032, 3.02], [0.10, 3.10], [0.0, 3.12]].map(([x, y]) => new Vector2(x, y)), 14), on = (shape: BufferGeometry, at: Vector3Tuple = [0, 0, 0], turn: Vector3Tuple = [0, 0, 0]) => bit(shape, IRON, { at, turn }, 0.74);
  all.flame.push(bit(new CylinderGeometry(0.135, 0.088, 0.36, 6), '#ffffff', { at: [0, 3.31, 0] }));
  all.paint.push(fuse([on(post), on(new BoxGeometry(0.72, 0.030, 0.030), [0, 2.57, 0]), ...[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * Math.PI * 2; return on(new CylinderGeometry(0.010, 0.010, 0.38, 6), [Math.sin(a) * 0.118, 3.31, Math.cos(a) * 0.118], [Math.cos(a) * 0.13, 0, -Math.sin(a) * 0.13]); }), on(new ConeGeometry(0.20, 0.20, 6), [0, 3.59, 0]), on(new CylinderGeometry(0.03, 0.05, 0.10, 8), [0, 3.72, 0]), on(new ConeGeometry(0.018, 0.13, 8), [0, 3.82, 0])]));
  return all;
}
