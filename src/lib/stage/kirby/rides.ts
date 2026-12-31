import { type BufferGeometry, Group, type Vector3Tuple } from 'three';
import { mix } from '../maths';
import { band, lathe } from '../parts';
import { piece } from './kit';
import { IRON, LIT, type Looks } from './looks';
import { drape } from './skin';
import { box, type Bulk, display, hull, patch, put, type Thing, word } from './thing';

export const RUBBER = '#1d2024', CHROME = '#dfe3e6', GLASS = '#0b1a22', TURN: Vector3Tuple = [Math.PI / 2, 0, 0];
/** 車輪：丸みのある輪と、めっきの皿。along は、軸の向き */
export function wheel(r: number, wide: number, at: Vector3Tuple, side: number, along: 'x' | 'z' = 'x'): BufferGeometry[] {
  const turn: Vector3Tuple = along === 'x' ? [0, 0, (side * -Math.PI) / 2] : [(side * Math.PI) / 2, 0, 0], w = wide / 2;
  return [piece(lathe([[r * 0.40, -w], [r * 0.86, -w], [r * 0.98, -w * 0.7], [r, 0], [r * 0.98, w * 0.7], [r * 0.86, w], [r * 0.60, w * 1.02], [r * 0.58, w * 0.8]], 40), RUBBER, { at, turn }, 0.22), piece(lathe([[r * 0.67, w * 0.96], [r * 0.64, w * 1.08], [r * 0.60, w * 1.02], [r * 0.59, w * 0.8]], 40), '#f3ead6', { at, turn }, 0.3), piece(lathe([[r * 0.60, w * 0.78], [r * 0.57, w * 0.98], [r * 0.50, w * 0.80], [r * 0.30, w * 0.86], [r * 0.24, w * 1.16], [0, w * 1.24]], 40), CHROME, { at, turn }, 0.86, 1)];
}
/** 丸い灯り：めっきの縁と、ふくらんだガラス */
export const lens = (r: number, at: Vector3Tuple, tint: string, lit: number, rim = CHROME): BufferGeometry[] => [piece(lathe([[r * 1.24, -r * 0.4], [r * 1.26, r * 0.05], [r * 1.12, r * 0.24], [r * 0.98, r * 0.14], [r * 0.96, -r * 0.1]], 36), rim, { at, turn: TURN }, 0.88, 1), piece(lathe([[r, 0], [r * 0.92, r * 0.14], [r * 0.62, r * 0.28], [0, r * 0.34]], 28), tint, { at, turn: TURN }, lit, LIT)];

/** 草に埋もれた、空色の小さな車。前を手前に向ける */
export async function car(looks: Looks): Promise<Thing> {
  const all = new Group(), blue = '#2f9ed6', white = '#f3ead6', dark = '#10181d', arch = (x: number, z: number): Bulk => ({ at: [x * 0.98, 0.27, z], half: [0.24, 0.345, 0.345], round: 0.24, color: dark, dent: true, melt: 0.02 });
  const shell: Bulk[] = [
    { at: [0, 0.60, -0.02], half: [0.735, 0.31, 1.40], round: 0.24, color: blue }, { at: [0, 0.80, 0.72], half: [0.56, 0.20, 0.62], round: 0.19, color: blue, melt: 0.16 }, { at: [0, 1.13, -0.36], half: [0.60, 0.36, 0.76], round: 0.25, color: white, melt: 0.07 },
    ...[-1, 1].flatMap(s => [0.92, -0.92].map((z): Bulk => ({ at: [s * 0.655, 0.56, z], half: [0.155, 0.285, 0.47], round: 0.15, color: blue, melt: 0.10 }))),
  ];
  put(all, [await hull([...shell, ...[-1, 1].flatMap(s => [arch(s * 0.74, 0.90), arch(s * 0.74, -0.90)])], 0.042, 0.82, IRON)], looks.paint);
  put(all, [
    // 口のような前の格子・横棒・読めない字の番号板・前と後ろの緩衝器
    box(0.80, 0.20, 0.06, '#12171b', [0, 0.60, 1.372], { round: 0.03, gloss: 0.3 }), ...[-0.062, 0, 0.062].map(y => box(0.78, 0.022, 0.05, CHROME, [0, 0.60 + y, 1.396], { gloss: 0.86, metal: 1 })),
    ...[1.42, -1.44].map(z => box(1.44, 0.13, 0.13, CHROME, [0, 0.335, z], { round: 0.055, gloss: 0.88, metal: 1 })), ...[-0.42, 0.42].map(x => box(0.08, 0.21, 0.10, CHROME, [x, 0.35, 1.475], { round: 0.035, gloss: 0.88, metal: 1 })),
    box(0.46, 0.17, 0.025, '#f6f2e2', [0, 0.335, 1.505], { round: 0.012, gloss: 0.5 }), ...word([1, 4, 6, 2], 0.095, '#1f6d3a', [0, 0.335, 1.520]),
    ...[-1, 1].flatMap(s => [...lens(0.128, [s * 0.545, 0.665, 1.355], '#fff2cc', 0.10), ...lens(0.045, [s * 0.545, 0.475, 1.385], '#ff9a2e', 0.10), box(0.10, 0.13, 0.06, '#d8392b', [s * 0.60, 0.62, -1.39], { gloss: 0.8 }), box(0.045, 0.028, 0.17, CHROME, [s * 0.738, 0.76, -0.34], { gloss: 0.86, metal: 1 }), box(0.018, 0.026, 1.0, CHROME, [s * 0.738, 0.60, 0.0], { gloss: 0.85, metal: 1 }), piece(lathe([[0, -0.02], [0.062, -0.012], [0.07, 0.012], [0.05, 0.04], [0, 0.05]], 20), CHROME, { at: [s * 0.80, 1.00, 0.34], turn: [-Math.PI / 2, 0, 0] }, 0.86, 1), box(0.17, 0.02, 0.02, CHROME, [s * 0.70, 0.97, 0.34], { gloss: 0.8, metal: 1 }), ...wheel(0.295, 0.20, [s * 0.645, 0.29, 0.90], s), ...wheel(0.295, 0.20, [s * 0.645, 0.29, -0.90], s)]),
  ], looks.kit);
  put(all, [patch(shell, (u, v) => [mix(-0.50, 0.50, u) * mix(1, 0.90, v), mix(0.98, 1.36, v), 1.2], [0, 0, -1], GLASS), patch(shell, (u, v) => [mix(-0.48, 0.48, u), mix(1.00, 1.34, v), -1.8], [0, 0, 1], GLASS), ...[-1, 1].flatMap(s => [patch(shell, (u, v) => [s * 1.2, mix(0.99, 1.35, v), mix(-0.32, 0.27, u) - 0.06 * v * u], [-s, 0, 0], GLASS), patch(shell, (u, v) => [s * 1.2, mix(0.99, 1.35, v), mix(-0.98, -0.40, u) + 0.06 * v * (1 - u)], [-s, 0, 0], GLASS)])], looks.tint);
  return {
    all, face: { y: 0.98, w: 2.9, h: 1.96, z: 1.4 }, spots: { hood: { at: [0, 0.60, 1.42], r: 0.40 } },
    wrap: { lumps: [{ at: [0, 0.77, -0.08], half: [0.84, 0.47, 1.46], round: 0.34 }, { at: [0, 1.24, -0.42], half: [0.72, 0.42, 0.94], round: 0.36 }, { at: [0, 1.66, -0.22], half: [0.55, 0.38, 0.62], round: 0.36 }], melt: 0.08, heart: [0, 0.60, -0.05], open: 'front', mouth: { at: [0, 0.56], half: [0.71, 0.27], round: 0.17 }, lip: 0.062, eyes: [[0.205, 1.66, 0.38], 0.092], ears: [[0.32, 1.96, -0.06], 1.12], under: '#4aa3d8' },
  };
}
/** 小さなキャンピングカー。横腹の大きな窓が、そのまま絵の枠になる */
export async function van(looks: Looks): Promise<Thing> {
  const all = new Group(), mint = '#58c3a4', white = '#f6eeda', side = 0.66, W = 1.92, H = 1.08, Y = 1.12, screen = display(W, H, [0, Y, side + 0.012]);
  const shell: Bulk[] = [{ at: [0, 0.72, 0], half: [1.17, 0.44, 0.66], round: 0.24, color: mint }, { at: [0, 1.42, 0], half: [1.14, 0.48, 0.65], round: 0.28, color: white, melt: 0.05 }], arch = (x: number, s: number): Bulk => ({ at: [x, 0.24, s * 0.66], half: [0.32, 0.32, 0.24], round: 0.23, color: '#10181d', dent: true, melt: 0.02 });
  put(all, [await hull([...shell, ...[-0.74, 0.74].flatMap(x => [arch(x, 1), arch(x, -1)])], 0.042, 0.82, IRON)], looks.paint);
  put(all, [
    box(W + 0.12, H + 0.12, 0.06, '#2b3a3d', [0, Y, side - 0.026], { round: 0.028, gloss: 0.4 }),
    ...[-0.74, 0.74].flatMap(x => [...wheel(0.27, 0.19, [x, 0.27, side - 0.10], 1, 'z'), ...wheel(0.27, 0.19, [x, 0.27, -side + 0.10], -1, 'z')]), ...[-1.25, 1.25].map(x => box(0.12, 0.13, 1.28, CHROME, [x, 0.38, 0], { round: 0.05, gloss: 0.86, metal: 1 })), ...lens(0.055, [-1.08, 0.40, side - 0.02], '#ff9a2e', 0.10), ...lens(0.055, [1.08, 0.40, side - 0.02], '#d8392b', 0.10),
    // 屋根の上の荷物：丸めた敷物と、荷台
    ...[-0.95, -0.35, 0.25].map(x => box(0.05, 0.10, 0.88, CHROME, [x, 1.92, 0], { gloss: 0.8, metal: 1 })), piece(lathe([[0, -0.62], [0.11, -0.62], [0.125, -0.60], [0.125, 0.60], [0.11, 0.62], [0, 0.62]], 24), '#e9603f', { at: [-0.35, 2.06, 0.16], turn: [0, 0, Math.PI / 2] }, 0.2), ...[-0.32, 0.32].map(x => piece(band(0.127, 0.05, 0.006), '#5b3a1e', { at: [-0.35 + x, 2.06, 0.16], turn: [0, 0, Math.PI / 2] }, 0.3)),
  ], looks.kit); all.add(screen.mesh);
  return {
    all, face: { y: Y, w: W, h: H, z: side + 0.012 }, show: screen.show,
    wrap: { lumps: [{ at: [0, 1.16, -0.03], half: [1.24, 0.80, 0.76], round: 0.30 }, { at: [0, 1.98, 0.0], half: [0.68, 0.42, 0.60], round: 0.38 }], melt: 0.07, heart: [0, Y, 0], open: 'front', mouth: { at: [0, Y], half: [W / 2 + 0.03, H / 2 + 0.03], round: 0.11 }, lip: 0.068, eyes: [[0.26, 2.02, 0.56], 0.108], ears: [[0.42, 2.26, 0.10], 1.12], drape: drape([0.42, 2.26, 0.10], 1.255, 1.94, 0.8, 0.66), under: '#58c3a4' },
  };
}
