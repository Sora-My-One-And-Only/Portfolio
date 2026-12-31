import { FLOOR, picture, PLAIN, REACH, SIDES, STEEL, WHITE, type Item, type Rect, type Spot } from './cyber-hang';
import type { View } from './cyber-street';
import { CELL, isStreet, lampOf, mod, rand, ROWS } from './cyber-town';

/**
 * 2077 の大通りの、歩道の上：街灯・立っている人・路肩の物。
 * 歩道は、通りの真ん中から 6.9 m より外。どの建物の角にも隠れない 8.7 m までに置く。
 * 人は、店の前で雨をやりすごしているので、歩かせない（足の動かない絵を動かすと、すべって見える）
 */
const MIDDLE = CELL / 2, KERB = 7.25, INNER = 8.1;

/** 街灯。壁を染める道の灯り（表の lampOf）と、同じ色で光る */
function post(out: Item[], j: number) {
  const z = j * CELL - 0.3, tall = 6.3, arm = 1.7;
  for (const i of SIDES) {
    const [r, g, b] = lampOf(i, j), x = MIDDLE + i * KERB, tip = x - i * arm, left = Math.min(x, tip), live = [i, j - 1] as const, head = Math.min(tip, tip + i * 1.1);
    const bar = [r * 0.7 + 0.5, g * 0.7 + 0.5, b * 0.7 + 0.5] as const, glare = [r * 0.5, g * 0.5, b * 0.5] as const;
    const steel = (from: [number, number], wide: number, high: number) => out.push({ z, kind: 'plate', from: [from[0], from[1], z], across: [wide, 0, 0], up: [0, high, 0], area: PLAIN, ink: STEEL });
    steel([x - 0.13, 0], 0.26, 0.9);
    steel([x - 0.055, 0.9], 0.11, tall - 0.9);
    steel([left, tall - 0.10], arm, 0.09);
    steel([head - 0.06, tall - 0.12], 1.22, 0.13);
    out.push({ z: z - 0.01, kind: 'plate', from: [head, tall - 0.17, z], across: [1.1, 0, 0], up: [0, 0.07, 0], area: PLAIN, ink: bar, live });
    out.push({ z: z - 0.02, kind: 'glow', at: [head + 0.55, tall - 0.2, z], wide: 2.6, tall: 1.7, ink: glare, live });
    out.push({ z: FLOOR + z, kind: 'glow', at: [head + 0.55, -tall, z], wide: 1.0, tall: 4.2, ink: [r * 0.22, g * 0.22, b * 0.22], live });
  }
}

/** 立っている物 1 つと、濡れた歩道への映りこみ */
function standing(out: Item[], x: number, z: number, wide: number, high: number, area: Rect, turned: boolean, live: Spot) {
  const [u0, v0, u1, v1] = area, face: Rect = turned ? [u1, v0, u0, v1] : area;
  const one = { kind: 'plate', from: [x - wide / 2, 0.02, z], across: [wide, 0, 0], area: face, ink: WHITE, live, own: true } as const;
  out.push({ ...one, z, up: [0, high, 0] });
  out.push({ ...one, z: FLOOR + z, up: [0, -high, 0], ink: [0.5, 0.5, 0.5], solid: 0.30 });
}

const PEOPLE = 8, PROPS = 4;

/** 歩道の上のものを、out に足す */
export function sidewalk(out: Item[], v: View) {
  const from = Math.floor(v.travel / CELL);
  for (let j = from; j <= from + REACH; j++) {
    const row = mod(j, ROWS);
    if (j * CELL - 0.3 > v.travel + 1) post(out, j);
    if (row % 6 === 0) continue;
    for (const i of SIDES) {
      if (isStreet(i, row)) continue;
      const near = (z: number) => z < v.travel + 1.5, base = rand(i, row, 90);
      for (let n = 0; n < 4; n++) {
        const [a, b, c] = [91, 92, 93].map(q => rand(i * 3 + n, row, q));
        if (a < 0.28) continue;
        const z = (j + 0.10 + (n + 0.75 * b) * 0.21) * CELL;
        if (!near(z)) standing(out, MIDDLE + i * (INNER - 0.55 * c), z, 1.2, 2.4 * (0.94 + 0.10 * b), picture(Math.floor(((base + n * 0.375 + a * 0.1) % 1) * PEOPLE) * 64, 1024, 64, 128), c > 0.5, [i, j]);
      }
      // 路肩の物は、街灯のそば
      if (rand(i, row, 94) < 0.62) {
        const kind = Math.floor(rand(i, row, 95) * PROPS), z = (j + 0.055 + 0.03 * rand(i, row, 96)) * CELL;
        if (!near(z)) standing(out, MIDDLE + i * (INNER - 0.35), z, 2.4, 2.4, picture(512 + kind * 128, 1024, 128, 128), kind === 0 && i > 0, [i, j]);
      }
    }
  }
}
