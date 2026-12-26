import { ARROW, CHEST, FLAG, GROWN, HEART, HOPPER, INKS, MOTIFS, PAW, RECEIVER, STAR, SWORD, WINGED } from './well-art';
import { clearing, filled, lampAt, ROWS, type Box, type Dots } from './well-dots';

/**
 * ANIMAL WELL の壁に、見えない塗料で描いてある絵。青い明かりを当てると見える。描いたのは、井戸に住む、見えないうさぎ。
 * 部屋ごとに、その章の話を描く：来た道の地図・背くらべ・考えかけのステージ・遊びの輪・長電話・夜空の星座
 */
type Point = readonly [number, number];
type Pen = Pick<Dots, 'dot' | 'stamp'>;
interface Piece { size: Point; /** 置きたい所（画面の横と縦に対する割合。左下が 0） */ want: Point; draw: (pen: Pen, x: number, y: number) => void }

/** 点を打って引く線。gap は、点の間 */
function dash({ dot }: Pen, from: Point, to: Point, ink: string, gap = 1) {
  const steps = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / gap));
  for (let i = 0; i <= steps; i++) dot(from[0] + (to[0] - from[0]) * i / steps, from[1] + (to[1] - from[1]) * i / steps, INKS[ink]);
}
/** 跳んだ跡の、弧 */
function leap(pen: Pen, [ax, ay]: Point, [bx, by]: Point, high: number, ink: string) {
  const steps = Math.round((Math.abs(bx - ax) + high) / 3.4);
  for (let i = 1; i < steps; i++) { const t = i / steps; pen.dot(ax + (bx - ax) * t, ay + (by - ay) * t + 4 * high * t * (1 - t), INKS[ink]); }
}

/** この井戸の地図：部屋が縦に 5 つ。いちばん下から外へ出ると、花火が上がる */
const map: Piece = {
  size: [30, 54], want: [0.1, 0.4],
  draw(pen, x, y) {
    for (let i = 0; i < 5; i++) {
      const b = y + 1 + i * 10;
      for (const [from, to] of [[[x, b], [x + 13, b]], [[x, b + 6], [x + 13, b + 6]], [[x, b], [x, b + 6]], [[x + 13, b], [x + 13, b + 6]]] as const) dash(pen, from, to, i === 4 ? 'y' : 'c');
      if (i) dash(pen, [x + 6, b - 1], [x + 6, b - 3], 'c');
    }
    pen.stamp(['y.y', '.y.', 'y.y'], x + 5, y + 43);
    dash(pen, [x + 15, y + 4], [x + 24, y + 4], 'g', 2);
    dash(pen, [x + 24, y + 6], [x + 24, y + 30], 'g', 2);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, far = i % 2 ? 3 : 5.4; pen.dot(x + 24 + Math.cos(a) * far, y + 38 + Math.sin(a) * far, INKS[i % 2 ? 'y' : 'm']); }
  },
};
const downward: Piece = {
  size: [9, 34], want: [0.9, 0.62],
  draw(pen, x, y) { pen.stamp(ARROW, x, y); for (let i = 0; i < 3; i++) pen.stamp(PAW, x + (i % 2 ? 4 : 0), y + 14 + i * 7); },
};
/** 柱の傷：うさぎの背くらべ */
const growth: Piece = {
  size: [58, 25], want: [0.24, 0.88],
  draw(pen, x, y) {
    dash(pen, [x, y], [x + 57, y], 'a');
    [2, 14, 30].forEach((at, i) => {
      pen.stamp(GROWN[i], x + at, y + 2);
      dash(pen, [x + at + GROWN[i][0].length + 2, y + 2 + GROWN[i].length], [x + 56, y + 2 + GROWN[i].length], 'g', 3);
    });
    dash(pen, [x + 52, y + 1], [x + 52, y + 24], 'a');
    for (let i = 0; i < 6; i++) dash(pen, [x + 50, y + 4 + i * 4], [x + 52, y + 4 + i * 4], 'a');
  },
};
const loves: Piece = {
  size: [44, 8], want: [0.76, 0.86],
  draw(pen, x, y) { [HEART, SWORD, STAR, CHEST].forEach((one, i) => pen.stamp(one, x + i * 12, y)); },
};
/** 考えかけのステージ：足場・とげ・跳ぶ道すじ・旗 */
const level: Piece = {
  size: [76, 32], want: [0.82, 0.88],
  draw(pen, x, y) {
    for (const [from, to, up] of [[0, 18, 3], [24, 35, 12], [42, 53, 17], [61, 75, 3]]) { dash(pen, [x + from, y + up], [x + to, y + up], 'c'); dash(pen, [x + from, y + up - 1], [x + to, y + up - 1], 'c', 3); }
    for (let i = 0; i < 41; i++) pen.dot(x + 20 + i, y + [0, 1, 2, 1][i % 4], INKS.r);
    pen.stamp(HOPPER, x + 1, y + 5);
    leap(pen, [x + 15, y + 14], [x + 29, y + 14], 8, 'y');
    leap(pen, [x + 30, y + 15], [x + 47, y + 19], 8, 'y');
    leap(pen, [x + 48, y + 20], [x + 66, y + 5], 7, 'y');
    pen.stamp(STAR, x + 44, y + 23);
    pen.stamp(FLAG, x + 70, y + 4);
  },
};
/** 遊びの輪：戦う → 拾う → 好きになる → また行く */
const loop: Piece = {
  size: [40, 38], want: [0.62, 0.9],
  draw(pen, x, y) {
    const [cx, cy, far] = [x + 20, y + 19, 14.5];
    for (let i = 0; i < 4; i++) {
      const from = i * 1.571 + 0.50, to = (i + 1) * 1.571 - 0.50;
      for (let k = 0; k <= 6; k++) { const a = -(from + (to - from) * k / 6) + 1.571; pen.dot(cx + Math.cos(a) * far, cy + Math.sin(a) * far, INKS.g); }
      // 矢の先
      const a = 1.571 - to, tip: Point = [cx + Math.cos(a) * far, cy + Math.sin(a) * far], along = a - 1.571;
      for (const side of [2.5, -2.5]) dash(pen, tip, [tip[0] + Math.cos(along + side) * 3, tip[1] + Math.sin(along + side) * 3], 'g');
    }
    pen.stamp(SWORD, cx - 3, cy + 11); pen.stamp(CHEST, cx + 11, cy - 3); pen.stamp(HEART, cx - 3, cy - 17); pen.stamp(STAR, cx - 18, cy - 3);
  },
};
/** 長電話。線は、壁をはって、うさぎの耳まで続く */
const call: Piece = {
  size: [96, 20], want: [0.3, 0.88],
  draw(pen, x, y) {
    pen.stamp(RECEIVER, x, y + 8);
    for (let i = 0; i < 124; i++) { const t = i / 124; pen.dot(x + 14 + t * 62 + 1.6 * Math.cos(i * 0.62), y + 8 + 3.2 * Math.sin(i * 0.62) + 2 * Math.sin(t * 7), INKS.r); }
    pen.stamp(MOTIFS[4], x + 80, y + 2);
  },
};
const post = (x: number, y: number): Piece => ({ size: [22, 6], want: [x, y], draw(pen, at, up) { pen.stamp(WINGED, at, up); } });
const small = (rows: readonly string[], x: number, y: number): Piece => ({ size: [rows[0].length, rows.length], want: [x, y], draw(pen, at, up) { pen.stamp(rows, at, up); } });

/** 井戸の外の、うさぎの星座。[横, 縦] の星と、つなぐ順 */
const STARS: readonly Point[] = [[14, 58], [21, 60], [25, 38], [43, 38], [47, 60], [54, 58], [57, 34], [66, 20], [56, 6], [34, 1], [12, 6], [2, 20], [11, 34], [22, 18], [46, 18]];
const constellation: Piece = {
  size: [69, 63], want: [0.13, 0.7],
  draw(pen, x, y) {
    const at = (i: number): Point => [x + STARS[i][0], y + STARS[i][1]];
    for (let i = 0; i < 13; i++) dash(pen, at(i), at((i + 1) % 13), 'c', 3);
    STARS.forEach((_, i) => {
      const [a, b] = at(i), eye = i > 12;
      for (const [dx, dy] of eye ? [[0, 0], [2, 2], [-2, 2], [2, -2], [-2, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]] : [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) pen.dot(a + dx, b + dy, INKS[eye ? 'y' : 'w']);
    });
  },
};

const FILLERS = [small(MOTIFS[1], 0.9, 0.2), small(STAR, 0.12, 0.88), small(HEART, 0.5, 0.12), small(HOPPER, 0.14, 0.18), small(STAR, 0.7, 0.12), small(HEART, 0.94, 0.8)];
const ROOMS: readonly (readonly Piece[])[] = [
  [map, downward, small(HOPPER, 0.12, 0.78), small(HEART, 0.06, 0.6), small(MOTIFS[1], 0.07, 0.24), small(STAR, 0.16, 0.42), small(STAR, 0.86, 0.86)],
  [growth, loves, small(MOTIFS[4], 0.94, 0.72), ...FILLERS],
  [level, small(HOPPER, 0.5, 0.9), ...FILLERS],
  [loop, small(MOTIFS[2], 0.88, 0.9), ...FILLERS],
  [call, post(0.74, 0.9), post(0.9, 0.76), ...FILLERS],
  [constellation],
];
/** 章の並び。部屋の番号と同じ */
export const PLACES = ['top', 'about', 'works', 'analysis', 'contact', 'ending'] as const;

/** 部屋の壁に、絵を描く。章が画面にちょうど収まったときに、文章に隠れない所を選ぶ。描いた所を返す */
export function drawMurals(paint: Dots, n: number): Box[] {
  const { wide } = paint, taken = filled(wide, PLACES[n]), made: Box[] = [];
  for (let i = 0; i < 3; i++) { const lamp = lampAt(i, n, wide); if (lamp) taken.push({ x: lamp[0] - 6, y: lamp[1] - 10, w: 12, h: 20 }); }
  // 夜空の絵は、山にかからない高さに
  const cost = n > 4 ? (_: number, y: number) => (y < 62 ? null : 0) : undefined;
  const pen: Pen = {
    dot: (x, y, ...rest) => paint.dot(x, y + n * ROWS, ...rest),
    stamp: (rows, x, y, how) => paint.stamp(rows, x, y + n * ROWS, how),
  };
  for (const { size, want, draw } of ROOMS[n]) {
    const spot = clearing([...taken, ...made], wide, size, [want[0] * wide, want[1] * ROWS], cost);
    if (!spot) continue;
    made.push(spot);
    draw(pen, spot.x, spot.y);
  }
  return made;
}
