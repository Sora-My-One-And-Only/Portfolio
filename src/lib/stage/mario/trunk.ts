import { type BufferGeometry, Group, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { fuse, lathe, loft, slab, taper } from '../parts';
import { KIND } from '../weave';
import { eyes } from './eyes';
import { piece, ring, stitch, TAU } from './kit';
import type { Dressed } from './looks';

const HIDE = '#5c2b10', DARK = '#3a1a0b', BRASS = '#b5792a', THREAD = '#e7cf9f', [W, H, D] = [1.95, 1.30, 0.52];
/**
 * 使いこんだ革の旅行かばん。正面（+z）に、4 枚の貼り紙（ページの要素）が乗るので、面は平らにしておく。
 * ふたは、上の 3 割。開くと、奥のちょうつがいで後ろへ倒れる。底が y = 0
 */
export function trunk(looks: Dressed) {
  const all = new Group(), body = new Group(), lid = new Group(), split = H * 0.70, box: BufferGeometry[] = [], cap: BufferGeometry[] = [], brass: BufferGeometry[] = [], top: BufferGeometry[] = [];
  const crate = (low: number, high: number, edge: number) => loft(28, 64, (t, a) => { const w = t * Math.PI, y = (low + high) / 2 - Math.cos(w) * (high - low) / 2, k = Math.min(1, Math.sin(w) * 5.5) ** 0.5, [c, s] = ring(a, 14); return [c * (W / 2 - edge * (1 - k)) * (k > 0.01 ? 1 : 0), y, s * (D / 2 - edge * (1 - k)) * (k > 0.01 ? 1 : 0)]; });
  box.push(piece(crate(0, split - 0.006, 0.05), HIDE, {}, 0.34, KIND.leather)); cap.push(piece(crate(split + 0.006, H, 0.05), HIDE, {}, 0.34, KIND.leather));
  // 縁の革と、縫い目
  const rim = (list: BufferGeometry[], y: number, tall: number) => { for (const z of [-1, 1]) { list.push(piece(slab(W + 0.012, tall, 0.024, 0.010), DARK, { at: [0, y, z * (D / 2 + 0.002)] }, 0.32, KIND.leather)); for (let i = 0; i < 42; i++) { const x = (i / 41 - 0.5) * (W - 0.10); list.push(piece(stitch([x - 0.013, y, z * (D / 2 + 0.014)], [x + 0.013, y, z * (D / 2 + 0.014)], 0.0045), THREAD, {}, 0.2, 0)); } } for (const x of [-1, 1]) list.push(piece(slab(0.024, tall, D + 0.012, 0.010), DARK, { at: [x * (W / 2 + 0.002), y, 0] }, 0.32, KIND.leather)); };
  rim(box, split - 0.045, 0.060); rim(cap, split + 0.045, 0.060); rim(box, 0.055, 0.075);
  // 角あて：びょうの付いた、丸い革
  for (const x of [-1, 1]) for (const [y, list, metal] of [[0.0, box, brass], [H, cap, top]] as const) for (const z of [1]) {
    const up = y > 0 ? -1 : 1; list.push(piece(loft(8, 24, (t, a) => { const w = a * Math.PI / 2 * 1.0, r = 0.235 * (1 - 0.0 * t), u = t < 0.5 ? 1 : 1, k = Math.min(1, a * 4 > 3.99 ? 0 : 1); return [x * (W / 2 + 0.010 - Math.cos(w) * r * (t) * k * u), y + up * (-0.008 + Math.sin(w) * r * t * k), z * (D / 2 + 0.004 + 0.012 * Math.min(1, (1 - t) * 6) ** 0.5)] as Vector3Tuple; }), DARK, {}, 0.36, KIND.leather));
    for (const [dx, dy] of [[0.055, 0.13], [0.13, 0.055], [0.05, 0.05]]) metal.push(piece(lathe([[0, -0.006], [0.021, -0.006], [0.020, 0.005], [0.012, 0.013], [0, 0.016]], 16), BRASS, { at: [x * (W / 2 - dx), y + up * dy, D / 2 + 0.016], turn: [Math.PI / 2, 0, 0] }, 0.6, KIND.steel));
  }
  // 留め金：左右に 1 つずつ。取っ手は、ふたの上
  const latch = (x: number) => { brass.push(piece(slab(0.150, 0.105, 0.030, 0.012), BRASS, { at: [x, split - 0.070, D / 2 + 0.022] }, 0.62, KIND.steel), piece(lathe([[0, -0.01], [0.026, -0.01], [0.026, 0.012], [0.012, 0.018], [0, 0.018]], 20), '#a8742a', { at: [x, split - 0.085, D / 2 + 0.040], turn: [Math.PI / 2, 0, 0] }, 0.6, KIND.steel)); top.push(piece(slab(0.095, 0.120, 0.026, 0.010), BRASS, { at: [x, split + 0.035, D / 2 + 0.026] }, 0.62, KIND.steel)); };
  latch(-0.58); latch(0.58);
  cap.push(piece(taper([[-0.27, H - 0.01, 0.02], [-0.25, H + 0.12, 0.02], [-0.12, H + 0.165, 0.02], [0.12, H + 0.165, 0.02], [0.25, H + 0.12, 0.02], [0.27, H - 0.01, 0.02]], t => 0.032 + 0.012 * Math.sin(t * Math.PI), 34, 14, 0.8), DARK, {}, 0.36, KIND.leather));
  for (const x of [-0.27, 0.27]) top.push(piece(slab(0.13, 0.045, 0.12, 0.014), BRASS, { at: [x, H + 0.010, 0.02] }, 0.62, KIND.steel));
  // 帯 2 本
  for (const x of [-0.80, 0.80]) { box.push(piece(slab(0.095, split, 0.020, 0.008), DARK, { at: [x, split / 2, D / 2 + 0.008] }, 0.34, KIND.leather)); cap.push(piece(slab(0.095, H - split, 0.020, 0.008), DARK, { at: [x, (split + H) / 2, D / 2 + 0.008] }, 0.34, KIND.leather)); }
  // 中：縞の布張り
  const inside = piece(slab(W - 0.10, split - 0.12, D - 0.08, 0.03), '#c9b089', { at: [0, split / 2 + 0.05, 0] }, 0.1, KIND.canvas);
  const look = eyes(looks, 0.108); look.all.position.set(0, split + 0.215, D / 2 + 0.004); look.place(0.27); lid.add(shadowed(fuse([...cap, ...top]), looks.kit), look.all); lid.position.set(0, 0, 0);
  body.add(shadowed(fuse([...box, ...brass, inside]), looks.kit)); all.add(body, lid);
  return {
    all, body: lid, base: body, look, seat: { at: [0.02, H + 0.05, 0.02] as Vector3Tuple, lean: -0.16 },
    /** ふたを開ける（ラジアン）。奥の上の縁を軸に、後ろへ倒れる */ open(k: number) { lid.rotation.x = -k; lid.position.set(0, split - split * Math.cos(k) + 0 * TAU, 0); lid.position.y = split - (split * Math.cos(k) - -D / 2 * Math.sin(k)); lid.position.z = -D / 2 - (split * Math.sin(-k) + -D / 2 * Math.cos(k)); }, size: [W, H, D] as const,
  };
}
