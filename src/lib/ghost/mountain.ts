import { brush, type Dot } from './ink';

export const PEAK = { width: 1600, height: 720 };
const [CX, TOP, FALL, HALF] = [800, 74, 588, 770];

/** 山の斜面。すそへ行くほど、なだらかになる。d は、頂から左右へどれだけ離れたか（0〜1） */
const slope = (d: number) => TOP + FALL * d ** 0.74;

/** 1 つの山を、左から登って、右へ下る 2 筆で書く。中の雪の筋は、ほとんど墨のない筆で、頂からなで下ろす */
export function mountain(ctx: CanvasRenderingContext2D) {
  const left: Dot[] = [1, 0.78, 0.52, 0.3, 0.14, 0.075].map((d, i) => [CX - d * HALF, slope(d), [0.24, 0.5, 0.86, 1, 0.8, 0.46][i]]);
  const right: Dot[] = [0.062, 0.12, 0.28, 0.5, 0.76, 1].map((d, i) => [CX + d * HALF, slope(d) - (i ? 0 : 6), [0.34, 0.82, 1, 0.94, 0.7, 0.26][i]]);
  brush(ctx, { path: left, wide: 74, dry: 0.86, from: 0.34, seed: 3, when: [0, 0.34] });
  brush(ctx, { path: right, wide: 92, dry: 0.98, from: 0.16, seed: 8, when: [0.4, 0.74] });
  // 頂の、欠けた縁
  brush(ctx, { path: [[CX - 58, slope(0.075) - 2, 0.5], [CX - 20, TOP + 24, 1], [CX + 18, TOP + 16, 0.8], [CX + 48, slope(0.062) - 6, 0.5]], wide: 13, dry: 0.7, seed: 4, when: [0.34, 0.4] });
  const folds = [-0.78, -0.56, -0.38, -0.2, -0.06, 0.1, 0.24, 0.4, 0.54, 0.68, 0.82];
  folds.forEach((f, i) => {
    const [a, b] = [0.05 + (i * 37 % 10) / 90, 0.34 + (i * 53 % 17) / 30];
    const path: Dot[] = [0, 0.34, 0.68, 1].map(u => { const d = a + (b - a) * u; return [CX + f * d * HALF + Math.sin(u * 5 + i) * 7, slope(d) + 26, [0.5, 1, 0.85, 0.4][Math.round(u * 3)]]; });
    brush(ctx, { path, wide: f > 0 ? 34 : 22, dry: 1, from: -0.75, tone: f > 0 ? 0.62 : 0.42, seed: 20 + i, when: [0.62 + i * 0.025, 0.74 + i * 0.024], hairs: 26 });
  });
}
