import { brush, type Dot } from './ink';

const rand = (n: number) => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };

/** 銀杏の葉 1 枚の形。付け根が (0, 0)、扇は上へ 1 の長さで開く */
export function leafPath(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-0.34, -0.3, -0.82, -0.5);
  ctx.quadraticCurveTo(-0.7, -0.92, -0.12, -1);
  ctx.lineTo(0, -0.66);
  ctx.lineTo(0.12, -1);
  ctx.quadraticCurveTo(0.7, -0.92, 0.82, -0.5);
  ctx.quadraticCurveTo(0.34, -0.3, 0, 0);
  ctx.closePath();
}

/** 銀杏の葉の 3 色（日なた・ふつう・陰） */
export const LEAF_GOLDS = [[224, 170, 44], [205, 146, 30], [163, 108, 18]] as const;
/** 葉のかたまり：真ん中・広がり・枚数 */
const CLOUDS = [[0.5, 0.2, 0.2, 0.13, 330], [0.29, 0.31, 0.17, 0.1, 250], [0.73, 0.29, 0.18, 0.11, 270], [0.15, 0.46, 0.12, 0.07, 130], [0.88, 0.43, 0.11, 0.07, 130], [0.4, 0.41, 0.14, 0.06, 120], [0.63, 0.42, 0.13, 0.06, 120]] as const;

/** 大きな銀杏の木。幹と枝を先に書き、葉は、枝の先のほうから、あとで開く。書いた順番と色の番号（1〜3）を残す（GhostInk 用） */
export function ginkgo(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const s = Math.min(w, h * 1.22), ox = (w - s) / 2, p = (x: number, y: number, press?: number): Dot => [ox + x * s, h - (1 - y) * s * 0.82, press];
  const limb = (path: Dot[], wide: number, a: number, b: number, seed: number) => brush(ctx, { path, wide: wide * s, dry: 0.82, from: 0.12, seed, when: [a, b] });
  // 手前の葉が、いちばん上に残るように、先に書く
  let n = 0;
  for (const [cx, cy, rx, ry, count] of CLOUDS) for (let i = 0; i < count; i++) {
    n++;
    const a = rand(n) * 6.283, r = Math.sqrt(rand(n + 0.3)) * (1 + 0.3 * rand(n + 0.7)), x = 0.5 + (cx + Math.cos(a) * r * rx - 0.5) * 0.9, y = cy + Math.sin(a) * r * ry;
    const [px, py] = p(x, y), size = s * (0.0085 + 0.0105 * rand(n + 0.5)), time = 0.42 + 0.56 * Math.min(1, Math.abs(x - 0.5) * 1.25 + rand(n + 0.9) * 0.4);
    // 上は日が当たり、かたまりの下は陰になる
    const tone = Math.sin(a) * r + rand(n + 0.2) * 0.9 - 0.3 > 0.55 ? 3 : Math.sin(a) * r + rand(n + 0.4) * 0.8 < 0 ? 1 : 2;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.translate(px, py);
    ctx.rotate((rand(n + 0.6) - 0.5) * 3.4 + 2.6 * (rand(n + 0.1) > 0.7 ? 1 : 0));
    ctx.scale(size * (0.55 + 0.5 * rand(n + 0.8)), size);
    ctx.fillStyle = `rgb(${Math.round(time * 254)},${tone * 60},0)`;
    leafPath(ctx);
    ctx.fill();
    ctx.restore();
  }
  limb([p(0.5, 1.02, 1.3), p(0.492, 0.86, 1), p(0.51, 0.7, 0.84), p(0.49, 0.5, 0.62), p(0.515, 0.3, 0.3)], 0.088, 0, 0.2, 3);
  limb([p(0.492, 0.74, 0.8), p(0.4, 0.64, 0.95), p(0.29, 0.56, 0.6), p(0.17, 0.5, 0.2)], 0.042, 0.16, 0.3, 5);
  limb([p(0.508, 0.7, 0.8), p(0.62, 0.6, 0.95), p(0.74, 0.54, 0.6), p(0.88, 0.46, 0.2)], 0.044, 0.18, 0.32, 7);
  limb([p(0.495, 0.54, 0.8), p(0.4, 0.42, 0.8), p(0.31, 0.32, 0.25)], 0.032, 0.24, 0.36, 9);
  limb([p(0.505, 0.5, 0.8), p(0.6, 0.38, 0.8), p(0.7, 0.28, 0.25)], 0.032, 0.26, 0.38, 11);
  limb([p(0.5, 0.42, 0.8), p(0.46, 0.28, 0.7), p(0.44, 0.16, 0.2)], 0.022, 0.3, 0.4, 13);
  // 根
  limb([p(0.47, 0.95, 1), p(0.4, 1.0, 0.7), p(0.3, 1.012, 0.2)], 0.05, 0, 0.1, 15);
  limb([p(0.53, 0.95, 1), p(0.61, 1.0, 0.7), p(0.72, 1.012, 0.2)], 0.05, 0.02, 0.12, 17);
}
