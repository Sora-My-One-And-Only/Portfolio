import { DRAWS, type Box } from './arcane-draws';
import { HUE, chance, drift, type Point } from './arcane-pen';

/**
 * ゲーム分析の章の、稲妻。ふだんは、細い幹から、記事 1 本ごとに枝が伸びているだけ。
 * 記事を選ぶと、その枝から幹をつたって、右の絵まで、太い稲妻が走る
 */

/** 幹の折れ目。長く斜めに落ちては、短く戻る。長さも、戻る幅も、1 回ずつ違う */
function trunk({ x, y, w, h }: Box): Point[] {
  const out: Point[] = [], turns = 5, cuts = [0, 0.17, 0.41, 0.58, 0.83, 1];
  for (let i = 0; i <= turns; i++) {
    const right = x + w * [0.94, 0.72, 0.98, 0.66, 0.86, 0.5][i], left = x + w * [0.34, 0.2, 0.42, 0.12, 0.3][i], top = y + h * cuts[i], long = h * ((cuts[i + 1] ?? 1) - cuts[i]);
    out.push([right, top]);
    // 落ちる途中で、ほんの少しだけ折れる
    if (i < turns) out.push([right + (left - right) * 0.52 + w * 0.07, top + long * 0.5], [left, top + long * 1.05]);
  }
  return out;
}
/** 幹の上の、高さ y の所 */
function on(points: Point[], y: number): { at: Point; next: number } {
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i];
    if (ay <= y && by >= y && by > ay) return { at: [ax + (bx - ax) * (y - ay) / (by - ay), y], next: i };
  }
  return { at: points[points.length - 1], next: points.length };
}
/** まっすぐな折れ線を、手で引いたように、細かくゆらす */
function shaky(points: readonly Point[], step: number, sway: number, seed: number): Point[] {
  return points.flatMap((p, i): Point[] => {
    const q = points[i + 1];
    if (!q) return [p];
    const long = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(long / step)), nx = -(q[1] - p[1]) / (long || 1), ny = (q[0] - p[0]) / (long || 1);
    return Array.from({ length: n }, (_, k) => { const t = k / n, off = k ? sway * drift(seed + i * 9.1 + k * 0.7) : 0; return [p[0] + (q[0] - p[0]) * t + nx * off, p[1] + (q[1] - p[1]) * t + ny * off]; });
  });
}
/** a から b へ、途中で 2 回折れて進む */
function jag([ax, ay]: Point, [bx, by]: Point, lift: number, seed: number): Point[] {
  const at = (t: number, off: number): Point => [ax + (bx - ax) * t, ay + (by - ay) * t + off * lift];
  return [[ax, ay], at(0.34 + 0.1 * chance(seed), -1), at(0.44 + 0.1 * chance(seed + 4), 0.9), [bx, by]];
}

DRAWS.bolt = (pen, box, size, hue) => {
  const line = trunk(box), way = (points: Point[], w: number, from: number, to: number, own = hue, taper: [number, number] = [0.02, 0.4]) => pen.stroke(shaky(points, 11 * size, 1.3 * size, w + from), { w: w * size, hue: own, from, to, taper });
  way(line, 6.4, 0, 0.5, hue, [0.01, 0.95]);
  way(line.map(([x, y]) => [x + 9 * size, y + 1 * size]), 1.3, 0.05, 0.56, hue, [0.1, 0.6]);
  way(line.map(([x, y]) => [x - 7 * size, y - 1 * size]), 1.1, 0.1, 0.6, HUE.gold, [0.2, 0.6]);
  // 折れ目から、空へ消える枝。枝の先も、もう一度分かれる
  line.forEach(([x, y], i) => {
    if (i % 3 !== 2) return;
    const far = (34 + 30 * chance(i * 1.3)) * size, tip: Point = [x - far * 0.9, y + far * 1.25], mid = jag([x, y], tip, 5 * size, i);
    way(mid, 2.2, 0.26 + i * 0.02, 0.46 + i * 0.02, hue, [0.02, 0.9]);
    way([mid[1], [mid[1][0] - far * 0.1, mid[1][1] + far * 0.34], [mid[1][0] + far * 0.12, mid[1][1] + far * 0.7]], 1.2, 0.34 + i * 0.02, 0.5 + i * 0.02, hue, [0.02, 0.9]);
  });
};

DRAWS.twig = (pen, { x, y, w, h }, size, hue, slot, own, { bolt, cover }) => {
  if (!bolt) return;
  const line = trunk(bolt), level = y + h * 0.56, from: Point = [x + w + 12 * size, level], root = on(line, level), start = 0.36 + own * 0.03;
  const twig = jag(root.at, from, 7 * size, own * 3.3);
  pen.stroke(shaky(twig, 14 * size, 0.9 * size, own), { w: 2.1 * size, hue, from: start, to: start + 0.16, taper: [0.02, 0.9] });
  if (!cover) return;
  // 選んだとき：枝 → 幹 → 絵。幹は、絵の高さまで、上へも下へも走る
  const goal = cover.y + cover.h * 0.5, end = on(line, goal), run = root.next < end.next ? line.slice(root.next, end.next) : line.slice(end.next, root.next).reverse();
  const last: Point = [cover.x - 10 * size, goal], path = [...[...twig].reverse(), ...run, end.at, ...jag(end.at, last, 9 * size, 7.7).slice(1)];
  const strike = (by: number, thick: number, tint: number, lag: number) => pen.stroke(shaky(path.map(([u, v]): Point => [u + by * size, v + by * 0.4 * size]), 9 * size, 1.5 * size, own + by), { w: thick * size, hue: tint, part: slot, from: lag, to: 0.62 + lag, taper: [0.3, 0.12] });
  strike(0, 7.6, hue, 0);
  strike(5.5, 1.6, HUE.gold, 0.1);
  strike(-5, 1.3, hue, 0.16);
  pen.star(...from, 9 * size, 7 * size, 0, { hue: HUE.gold, part: slot, from: 0.02, to: 0.2 });
  // 当たった所で、短い火花が散る
  for (let i = 0; i < 5; i++) { const a = Math.PI + (i - 2) * 0.42, far = (20 + 16 * chance(i + own)) * size; pen.stroke(shaky(jag(last, [last[0] + Math.cos(a) * far, last[1] + Math.sin(a) * far], 3 * size, i), 8 * size, size, i), { w: 1.7 * size, hue: i % 2 ? HUE.gold : hue, part: slot, from: 0.6, to: 0.86, taper: [0.05, 0.7] }); }
};
