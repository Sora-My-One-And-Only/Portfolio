import { brush, type Dot } from './ink';
import { rabbit } from './rabbit';

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

/** 円相：自分への問いを、ひと筆の輪で */
const ring: Draw = (ctx, w, h) => {
  const r = Math.min(w, h) * 0.38, [cx, cy] = [w / 2, h / 2];
  const path: Dot[] = Array.from({ length: 16 }, (_, i) => { const a = 2.1 + i / 15 * 5.75; return [cx + Math.cos(a) * r * (1 + 0.012 * i / 15), cy + Math.sin(a) * r, i ? (i > 13 ? 0.7 : 1) : 0.7]; });
  brush(ctx, { path, wide: r * 0.32, dry: 0.94, from: 0.3, seed: 6 });
};
/** 足あと：山へ向かって、歩いてきた道 */
const trail: Draw = (ctx, w, h) => {
  const top = h * 0.2;
  brush(ctx, { path: [[w * 0.4, h * 0.5, 0.3], [w * 0.56, h * 0.33, 0.9], [w * 0.66, top, 0.7]], wide: h * 0.07, dry: 0.8, seed: 3, when: [0, 0.2] });
  brush(ctx, { path: [[w * 0.68, top, 0.7], [w * 0.8, h * 0.34, 1], [w * 1.02, h * 0.5, 0.4]], wide: h * 0.09, dry: 0.95, from: 0.2, seed: 8, when: [0.2, 0.4] });
  for (let i = 0; i < 9; i++) {
    const u = i / 8, x = w * (0.1 + 0.46 * u + 0.1 * Math.sin(u * 5)), y = h * (0.97 - 0.4 * u), s = h * 0.052 * (1.15 - u * 0.75), side = i % 2 ? 1 : -1;
    brush(ctx, { path: [[x + side * s * 0.9, y, 0.8], [x + side * s * 0.9 + s * 0.8, y - s * 0.5, 1], [x + side * s * 0.9 + s * 1.7, y - s * 0.9, 0.5]], wide: s * 1.1, dry: 0.5, seed: 12 + i, when: [0.42 + u * 0.5, 0.48 + u * 0.5] });
  }
};
/** 筆：道具と、それで引いた 1 本の線 */
const pen: Draw = (ctx, w, h) => {
  const u = Math.min(w, h), at = (x: number, y: number, p?: number): Dot => [w / 2 + x * u, h / 2 + y * u, p];
  brush(ctx, { path: [at(0.4, -0.46), at(0.06, 0.1)], straight: true, wide: u * 0.055, dry: 0.3, seed: 2, when: [0, 0.3] });
  brush(ctx, { path: [at(0.055, 0.09, 0.9), at(-0.01, 0.19, 1.1), at(-0.075, 0.3, 0.1)], wide: u * 0.1, dry: 0.5, seed: 5, when: [0.3, 0.45] });
  brush(ctx, { path: [at(-0.09, 0.31, 0.5), at(-0.24, 0.37, 1), at(-0.42, 0.33, 0.9), at(-0.62, 0.4, 0.4)], wide: u * 0.07, dry: 1, from: 0.1, seed: 9, when: [0.45, 1] });
};
const hat: Draw = (ctx, w, h) => { const s = Math.min(w, h) / 300; ctx.translate(w / 2 - 150 * s, h - 300 * s); ctx.scale(s, s); rabbit(ctx); };

/** プロフィールの 4 つの入口の、紙の下に添える絵 */
export const SKETCHES = { intro: hat, qa: ring, playlog: trail, skills: pen } as const;
