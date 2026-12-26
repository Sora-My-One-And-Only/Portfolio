/** 点の列。輪になっている */
export type Loop = [number, number][];

/** 升の 4 隅の、内か外か（左上 1・右上 2・右下 4・左下 8）ごとに、境がどの辺からどの辺へ通るか */
const LINKS: Record<number, string[]> = { 1: ['TL'], 2: ['RT'], 3: ['RL'], 4: ['BR'], 5: ['TL', 'BR'], 6: ['BT'], 7: ['BL'], 8: ['LB'], 9: ['TB'], 10: ['RT', 'LB'], 11: ['RB'], 12: ['LR'], 13: ['TR'], 14: ['LT'] };

/**
 * N×N の画布に塗った形の輪郭を、点の列にする。外側の輪は面積が正、穴は負になる（area）。
 * 書体の字を、立体の字や切り抜いた紙の字に作り替えるときの、もとの線
 */
export function trace(px: Uint8ClampedArray, N: number): Loop[] {
  const f = (x: number, y: number) => px[(y * N + x) * 4 + 3] / 255 - 0.5;
  // 辺の番号：横の辺は y*N+x、縦の辺は N*N を足す。内側がいつも右に来る向きでつなぐ
  const next = new Map<number, number>(), spot = new Map<number, [number, number]>();
  for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) {
    const [a, b, c, d] = [f(x, y), f(x + 1, y), f(x + 1, y + 1), f(x, y + 1)], links = LINKS[+(a > 0) + 2 * +(b > 0) + 4 * +(c > 0) + 8 * +(d > 0)];
    if (!links) continue;
    const ends: Record<string, [number, number, number]> = { T: [y * N + x, x + a / (a - b), y], R: [N * N + y * N + x + 1, x + 1, y + b / (b - c)], B: [(y + 1) * N + x, x + d / (d - c), y + 1], L: [N * N + y * N + x, x, y + a / (a - d)] };
    for (const link of links) {
      const [from, to] = [ends[link[0]], ends[link[1]]];
      next.set(from[0], to[0]);
      spot.set(from[0], [from[1], from[2]]);
    }
  }
  const loops: Loop[] = [];
  while (next.size) {
    const loop: Loop = [], [first] = next.keys();
    for (let id: number | undefined = first; id !== undefined && next.has(id);) { loop.push(spot.get(id)!); const to: number = next.get(id)!; next.delete(id); id = to; }
    if (loop.length > 12) loops.push(loop);
  }
  return loops;
}

export const area = (loop: Loop) => loop.reduce((sum, p, i) => { const q = loop[(i + 1) % loop.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
