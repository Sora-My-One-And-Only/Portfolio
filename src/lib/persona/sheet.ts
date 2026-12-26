import { BEAT } from './burst';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, hold = { easing: 'steps(1, end)' };
/** 破り取られて、落ちていく 1 枚の形。上の端の、とじ目から裂ける */
const POSES = [[0, 0, 2, 0], [-1, 1, 8, 4], [-5, 5, 17, 10], [-14, 20, 30, 20], [-26, 52, 46, 34], [-40, 118, 64, 44]];
/** めくった長さ（ミリ秒） */
export const TEAR = POSES.length * BEAT;

/** 日めくりを 1 枚、破り取る（way が -1 なら、逆まわしで戻ってくる）。start は、つまんで引いていた分のずれ（px） */
export function tear(sheet: HTMLElement, way: 1 | -1, late = 0, start: [number, number] = [0, 0]) {
  if (calm) return Promise.resolve();
  const poses = POSES.map(([x, y, turn, curl], i) => ({ transform: `translate(calc(${x}% + ${(start[0] * (1 - i / POSES.length)).toFixed(0)}px), calc(${y}vh + ${(start[1] * (1 - i / POSES.length)).toFixed(0)}px)) rotate(${turn}deg) skewX(${-curl * 0.4}deg)`, ...hold }));
  const frames = way > 0 ? poses : [...poses].reverse();
  return sheet.animate([...frames, way > 0 ? frames.at(-1)! : { transform: 'none' }], { duration: TEAR, delay: late, fill: 'both' }).finished.then(() => {}, () => {});
}
