import { lineOf, STATIONS } from '../../arc/deck';
import type { Box, Plan } from './survey';
import { type Bend, beside, nearest, type Point, trace, type Ring } from './trace';

export interface Lane { lane: number; leg: number; path: Point[] }
export interface Route { lanes: Lane[]; /** 4 つの入口それぞれの、帯に入る所 */ rows: { lane: number; s: number }[]; /** 記事の駅 */ stops: { lane: number; s: number }[]; /** 路線図の線が、まだ 1 本にまとまっている所 */ trunk: { x: number; y: number } | null }

/** 斜めの帯の傾き（縦から 28 度） */
const LEAN = Math.tan(28 * Math.PI / 180), I = [0, 1, 2, 3], side = (i: number, pitch: number) => (i - 1.5) * pitch;

/** 量った版面に合わせて、4 本の色帯の道すじを決める。leg 0：表紙 → 4 つの入口、leg 1：作品の枠 → 路線図、leg 2：昇降機 → 家の丸い窓 */
export function route({ half, tops, at, wide }: Plan): Route {
  const lanes: Lane[] = [], add = (leg: number, lane: number, line: Bend[], width: number, ring?: Ring) => { const path = trace(line, width, ring); lanes.push({ leg, lane, path }); return path; };
  const out = half + 1.4, rows: Box[] = I.map(k => at[`row-${k}`]).filter(Boolean), stops: Box[] = STATIONS.map((_, i) => at[`stop-${i}`]).filter(Boolean), entries: Route['rows'] = [], places: Route['stops'] = [];

  if (at.trunk && rows.length === 4) {
    // 表紙の左上の角から 28 度で下り、章の境目の手前で、まっすぐ下へ向く。スマホでは、文章に重ならないよう、右の端を下りてから、丸い窓の上を斜めに横切る
    const x = at.trunk.x, w = at.trunk.w / 4.78, pitch = w * 1.22, bend = tops[1] + (wide ? 2.0 : 1.2), head = 1.2, far = half - pitch * 2 - 0.12, turn = at.sun ? at.sun.y + at.sun.h * 0.46 : -4,
      line: Bend[] = [...(wide ? [{ x: x + (head - bend) * LEAN * -1, y: head }] : [{ x: far, y: head }, { x: far, y: turn, r: 1.1 }]), { x, y: bend, r: wide ? 3.4 : 1.4 }, { x, y: rows[0].y + 1 }];
    I.forEach(i => {
      // いちばん右の赤が、いちばん先に、右へ曲がる
      const k = 3 - i, own = beside(line, side(i, pitch)), row = rows[k], tx = x + side(i, pitch), left = row.x - row.w / 2; own.pop();
      const path = add(0, i, [...own, { x: tx, y: row.y, r: Math.min(row.h * 0.5 + 0.30 + side(3, pitch) - side(i, pitch), Math.max(0.3, left - tx + row.h)), w: row.h }, { x: out, y: row.y }], w);
      entries[k] = { lane: lanes.length - 1, s: nearest(path, left, row.y) };
    });
  }
  let trunk: Route['trunk'] = null;
  if (at.frame && stops.length === STATIONS.length) {
    const f = at.frame, w = wide ? 0.15 : 0.10, pitch = w * 1.32, gap = (wide ? 0.24 : 0.14) + pitch * 1.5 + w / 2, x = f.x - f.w / 2 - gap, y = f.y + f.h / 2 + gap, thick = wide ? 0.20 : 0.11;
    // 画面の右から入って、大きな絵の上と左を、同じ中心の丸い角でかこむ
    const line: Bend[] = [{ x: out, y }, { x, y, r: gap + 0.32 }, { x, y: stops[0].y + 2 }];
    if (wide) trunk = { x, y: Math.max(...stops.map(one => one.y)) + 1.4 };
    I.forEach(i => {
      const own = beside(line, side(i, pitch)), tx = x + side(i, pitch), mine = stops.filter((_, n) => lineOf(n) === i); own.pop();
      // 広い画面では、赤と黄は右へ、青と緑は左へ分かれる。スマホでは、一覧の左をまっすぐ下り、それぞれの最後の駅で終わる
      const path = wide ? add(1, i, [...own, { x: tx, y: mine[0].y, r: 0.95, w: thick }, { x: i > 1 ? out : -out, y: mine[0].y }], w)
        : add(1, i, [...own, { x: tx, y: tops[3] + 0.4, r: 0.6, w: thick }, { x: mine[0].x, y: tops[3] - 0.8, r: 0.6 }, { x: mine[0].x, y: mine.at(-1)!.y }], w);
      stops.forEach((stop, n) => { if (lineOf(n) === i) places[n] = { lane: lanes.length - 1, s: nearest(path, stop.x, stop.y) }; });
    });
  }
  if (at.cage && at.ring) {
    const w = wide ? 0.27 : 0.15, pitch = w * 1.24, r = at.ring.w / 2 + pitch * 1.9, x = at.cage.x, end = at.ring.x + r, jog = tops[5] + (wide ? 0.9 : 0.5), enter = wide ? tops[4] - 1.9 : at.cage.y + at.cage.h / 2 + 1.0, line: Bend[] = [{ x: out, y: enter }, { x, y: enter, r: 1.3 }, { x, y: jog, r: 0.9 }, { x: end, y: jog - Math.abs(end - x), r: 0.9 }, { x: end, y: at.ring.y }];
    const flat = Math.abs(end - x) < 0.05 ? line.filter((_, n) => n !== 2 && n !== 3) : line;
    // ひと回りした帯は、下りてきた青い帯の下で終わる（重なりが、網目に見えないように）
    I.forEach(i => { const d = side(i, pitch), inner = r + side(0, pitch); add(2, i, beside(flat, d), w, { cx: at.ring.x, cy: at.ring.y, r: r + d, a: 0, b: -Math.PI * 2 + Math.acos(Math.min(1, inner / (r + d))) }); });
  }
  return { lanes, rows: entries, stops: places, trunk };
}

/** 専用ページのうしろ：右の端を、28 度で下りていく 4 本。文章の板からはみ出した所だけに見える */
export function beyond(half: number): Lane[] {
  const pitch = 0.62, line: Bend[] = [{ x: half * 0.62 - 12 * LEAN * 0.5, y: 1.4 }, { x: half * 0.62 + 6 * LEAN * 0.5, y: -5, r: 3 }, { x: half * 0.62 + 6 * LEAN * 0.5 + 8 * LEAN, y: -13 }];
  return I.map(i => ({ leg: 0, lane: i, path: trace(beside(line, side(i, pitch)), 0.5) }));
}
