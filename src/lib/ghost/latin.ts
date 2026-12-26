import { brush, type Dot, type Stroke } from './ink';

/** 上の線・下の線・真ん中の線（字の高さを 1 とする） */
const [A, B, M] = [0.085, 0.915, 0.5];

/**
 * 題字の英字の骨組み。はじめの数が字の幅、あとは 1 筆ずつの道すじ。
 * 角を直線で折り、切り口をそろえて斜めにした、方正な字。O だけは、まわりより大きな、細い輪にする。
 */
const BONES: Record<string, [number, ...(readonly Dot[])[]]> = {
  A: [0.98, [[0.36, A], [0.9, A], [0.9, 1]], [[0.45, A], [0.07, 1]], [[0.24, 0.64], [0.9, 0.64]]],
  B: [0.92, [[0.1, 0], [0.1, 1]], [[0.1, A], [0.8, A], [0.72, M], [0.1, M]], [[0.6, M], [0.87, M + 0.05], [0.87, B], [0.1, B]]],
  C: [0.92, [[0.88, A], [0.1, A], [0.1, B], [0.88, B]]],
  D: [0.96, [[0.1, 0], [0.1, 1]], [[0.1, A], [0.64, A], [0.88, 0.3], [0.88, 0.7], [0.64, B], [0.1, B]]],
  E: [0.88, [[0.84, A], [0.1, A], [0.1, B], [0.84, B]], [[0.1, M], [0.7, M]]],
  F: [0.84, [[0.82, A], [0.1, A], [0.1, 1]], [[0.1, M], [0.68, M]]],
  G: [0.96, [[0.9, A], [0.1, A], [0.1, B], [0.86, B], [0.86, 0.52], [0.52, 0.52]]],
  H: [0.96, [[0.1, 0], [0.1, 1]], [[0.1, M], [0.86, M]], [[0.86, 0], [0.86, 1]]],
  I: [0.32, [[0.16, 0], [0.16, 1]]],
  J: [0.76, [[0.64, 0], [0.64, B], [0.08, B], [0.08, 0.68]]],
  K: [0.94, [[0.1, 0], [0.1, 1]], [[0.86, 0], [0.2, 0.54]], [[0.36, 0.4], [0.88, 1]]],
  L: [0.8, [[0.1, 0], [0.1, B], [0.78, B]]],
  M: [1.14, [[0.1, 1], [0.1, 0]], [[0.12, 0.04], [0.56, 0.66], [1.02, 0.04]], [[1.04, 0], [1.04, 1]]],
  N: [0.98, [[0.1, 1], [0.1, 0]], [[0.1, 0.03], [0.88, 0.97]], [[0.88, 1], [0.88, 0]]],
  P: [0.9, [[0.1, 1], [0.1, A], [0.84, A], [0.84, 0.58], [0.1, 0.58]]],
  R: [0.94, [[0.1, 1], [0.1, A], [0.84, A], [0.84, 0.56], [0.24, 0.56]], [[0.48, 0.56], [0.88, 1]]],
  S: [0.92, [[0.88, A], [0.1, A], [0.1, M], [0.84, M], [0.84, B], [0.04, B]]],
  T: [0.9, [[0.02, A], [0.88, A]], [[0.45, A], [0.45, 1]]],
  U: [0.96, [[0.1, 0], [0.1, B], [0.86, B], [0.86, 0]]],
  V: [0.92, [[0.05, 0], [0.46, 0.96]], [[0.88, 0], [0.46, 0.96]]],
  W: [1.3, [[0.04, 0], [0.34, 0.96], [0.65, 0.2], [0.96, 0.96], [1.26, 0]]],
  X: [0.92, [[0.06, 0], [0.86, 1]], [[0.86, 0], [0.06, 1]]],
  Y: [0.92, [[0.05, 0], [0.46, 0.5], [0.46, 1]], [[0.88, 0], [0.46, 0.5]]],
  Z: [0.92, [[0.06, A], [0.84, A], [0.1, B], [0.88, B]]],
  '&': [0.9, [[0.8, 0.98], [0.24, 0.32], [0.24, A], [0.62, A], [0.62, 0.32], [0.1, 0.62], [0.1, B], [0.56, B], [0.82, 0.56]]],
};
const RING = 1.3;
const GAP = 0.2;
const SPACE = 0.52;

export const spellable = (text: string) => /^[a-z& ]+$/i.test(text);
const widthOf = (letter: string) => (letter === ' ' ? SPACE - GAP : letter === 'O' || letter === 'Q' ? RING : BONES[letter][0]);
/** 1 行の幅（字の高さに対する割合） */
export const lineWidth = (text: string) => [...text.toUpperCase()].reduce((sum, letter) => sum + widthOf(letter) + GAP, -GAP);

/** 英字の 1 行を、筆で書く。輪は、1 筆で回して、書き始めの近くで、かすれて終わる */
export function letter(ctx: CanvasRenderingContext2D, text: string, left: number, top: number, tall: number, when: readonly [number, number], seed = 1) {
  const all = [...text.toUpperCase()], share = (when[1] - when[0]) / all.length;
  let x = left;
  all.forEach((one, i) => {
    const start = when[0] + share * i, put = (stroke: Stroke) => brush(ctx, { seed: seed + i * 5, ...stroke });
    if (one === 'O' || one === 'Q') {
      const r = tall * 0.56, [cx, cy] = [x + r + tall * 0.05, top + tall / 2];
      const path: Dot[] = Array.from({ length: 34 }, (_, k) => { const a = -2.1 + k / 33 * 6.32; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.78 + 0.22 * Math.sin(k / 33 * Math.PI)]; });
      put({ path, wide: tall * 0.13, dry: 0.62, from: 0.7, when: [start, start + share * 1.15] });
      if (one === 'Q') put({ path: [[cx + r * 0.3, cy + r * 0.4], [cx + r * 1.05, cy + r * 1.1]], wide: tall * 0.13, straight: true, when: [start + share, start + share * 1.2] });
    } else if (one !== ' ') {
      const [, ...lines] = BONES[one], each = share * 1.1 / lines.length;
      lines.forEach((line, k) => put({
        path: line.map(([px, py]) => [x + px * tall, top + py * tall]), wide: tall * 0.168, straight: true, seed: seed + i * 5 + k,
        // どの字でも同じだけかすれると、判子に見えるので、字ごとに墨の残りを変える
        dry: [0.62, 0.95, 0.4, 0.8][(i * 3 + k + seed) % 4], from: 0.6, when: [start + each * k, start + each * (k + 1)],
      }));
    }
    x += (widthOf(one) + GAP) * tall;
  });
}
