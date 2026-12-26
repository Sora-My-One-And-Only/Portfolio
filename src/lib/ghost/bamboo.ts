import { brush, type Dot } from './ink';

/** 竹：節ごとに筆を止めて立て、葉は、払いで重ねる。x は根もとの場所、lean は傾き（どちらも幅・高さに対する割合） */
export interface Cane { x: number; lean: number; wide: number; tone: number; seed: number }
export const CANES: readonly Cane[] = [
  { x: 0.13, lean: 0.02, wide: 0.052, tone: 1, seed: 3 },
  { x: 0.31, lean: -0.015, wide: 0.026, tone: 0.42, seed: 9 },
  { x: 0.44, lean: 0.012, wide: 0.04, tone: 0.86, seed: 5 },
  { x: 0.7, lean: 0.03, wide: 0.056, tone: 1, seed: 7 },
  { x: 0.86, lean: -0.02, wide: 0.03, tone: 0.5, seed: 12 },
];

/** 葉の束：1 つの節から、下へ向けて払う */
function leaves(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, way: number, tone: number, seed: number, paint: string) {
  for (let i = 0; i < 5; i++) {
    const a = 0.42 + (i - 2) * 0.33 + Math.sin(seed * 7 + i) * 0.12, long = size * (0.7 + 0.42 * Math.abs(Math.sin(seed + i * 2.3)));
    const [dx, dy] = [Math.cos(a) * way, Math.sin(a)];
    const path: Dot[] = [[x, y, 0.12], [x + dx * long * 0.34, y + dy * long * 0.3, 1], [x + dx * long * 0.7, y + dy * long * 0.72, 0.62], [x + dx * long, y + dy * long * 1.08, 0.04]];
    brush(ctx, { path, wide: size * 0.17, dry: 0.5, from: 0.5, seed: seed * 11 + i, tone, paint });
  }
}

/** 竹の絵。w × h いっぱいに描く。cut に入っている竹は、描かない（切られた竹は、別に描いて倒すため） */
export function bamboo(ctx: CanvasRenderingContext2D, w: number, h: number, paint = '#15130f', only?: number) {
  CANES.forEach((cane, n) => {
    if (only !== undefined && only !== n) return;
    const { x, lean, tone, seed } = cane, wide = cane.wide * w * 0.62, joints = 4 + (n % 2);
    for (let k = 0; k < joints; k++) {
      const a = 1.03 - k / joints * 1.08, b = a - 1.08 / joints + 0.016, at = (v: number) => (x + lean * (1 - v)) * w;
      const path: Dot[] = [[at(a), a * h, 1.12], [at(a - 0.02), (a - 0.02) * h, 0.94], [at((a + b) / 2), (a + b) / 2 * h, 0.86], [at(b + 0.02), (b + 0.02) * h, 0.94], [at(b), b * h, 1.14]];
      brush(ctx, { path, wide, dry: 0.82, from: 0.08, seed: seed + k * 5, tone, paint });
      if (k && (k + n) % 2) leaves(ctx, at(a), a * h, h * 0.24, (k + n) % 3 ? 1 : -1, tone, seed + k, paint);
    }
  });
}
