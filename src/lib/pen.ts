/** 手で書いたような 1 画。始点・ふくらみ・終点の二次曲線（座標は PEN_BOX の中） */
type Point = readonly [x: number, y: number];
type Stroke = readonly [from: Point, bend: Point, to: Point];

export const PEN_BOX = { width: 100, height: 112 };

/** だれかの手が書く A。まっすぐすぎると図形に見えるので、少しずつゆがめて、線の端もはみ出させる */
export const STROKES: readonly Stroke[] = [
  [[53, 4], [40, 50], [8, 108]],
  [[49, 8], [66, 48], [94, 105]],
  [[21, 71], [48, 62], [86, 69]],
];
export const strokePath = ([from, bend, to]: Stroke) => `M${from} Q${bend} ${to}`;

/** 画面の外から来るまで・1 画・次の画へ移るまで（ミリ秒） */
const ENTER_MS = 1500;
const STROKE_MS = [1150, 1150, 850];
const LIFT_MS = 420;
/** はじめにいる所（右下の、画面の外寄り） */
const START: Point = [230, 170];

const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const along = ([from, bend, to]: Stroke, t: number) => mix(mix(from, bend, t), mix(bend, to, t), t);
const ease = (t: number) => t * t * (3 - 2 * t);

/** 書き始めてから elapsed ミリ秒後の、筆先の場所と、それぞれの画がどこまで書けているか（0〜1） */
export function penAt(elapsed: number) {
  const drawn = STROKES.map(() => 0);
  let left = elapsed;
  let place = START;
  for (const [i, stroke] of STROKES.entries()) {
    const travel = i ? LIFT_MS : ENTER_MS;
    if (left < travel) return { place: mix(place, stroke[0], ease(left / travel)), drawn, done: false };
    left -= travel;
    const t = Math.min(1, left / STROKE_MS[i]);
    drawn[i] = ease(t);
    place = along(stroke, drawn[i]);
    if (t < 1) return { place, drawn, done: false };
    left -= STROKE_MS[i];
  }
  return { place, drawn, done: true };
}
