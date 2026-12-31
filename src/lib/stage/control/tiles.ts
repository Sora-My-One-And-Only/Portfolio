import { dice } from '../maths';

/** 壁の上の、四角い場所（m。画面の真ん中が原点で、y は上向き） */
export interface Rect { x0: number; y0: number; x1: number; y1: number }
/** ほかの石に、またがれてはいけない場所。cells があれば、その数の升に割る。loose なら、不ぞろいに割る */
export interface Guide extends Rect { name: string; cells?: [number, number]; loose?: number }
/** 石 1 つ。of は、どの場所の中か（なければ、ただの壁） */
export interface Tile extends Rect { of: string | null; col: number; row: number }
const EPS = 0.03;

/** 壁を、大きさのそろわない石に割る。場所の縁が、いつも石の継ぎ目になるように、縁に沿って切っていく */
export function tile(area: Rect, guides: Guide[], seed: number): Tile[] {
  let n = 0; const rnd = () => dice(++n, seed), out: Tile[] = [], put = (r: Rect, of: string | null = null, col = 0, row = 0) => { if (r.x1 - r.x0 > 0.01 && r.y1 - r.y0 > 0.01) out.push({ ...r, of, col, row }); };
  /** 縦長の石へ、でたらめに割る。big は、石の大きさの目安 */
  function loose(r: Rect, of: string | null, big: number) {
    const w = r.x1 - r.x0, h = r.y1 - r.y0, tall = h / w; if (w <= 1.25 * big && h <= 3.4 * big && w * h <= 2.3 * big * big && (tall < 5 || h < 1.2) && rnd() > 0.10) { put(r, of); return; }
    const at = Math.round((0.34 + 0.32 * rnd()) * 20) / 20, side = w * (1.35 + rnd() * 0.8) > h; if ((side ? w : h) < 0.5) { put(r, of); return; }
    if (side) { const x = r.x0 + w * at; loose({ ...r, x1: x }, of, big); loose({ ...r, x0: x }, of, big); } else { const y = r.y0 + h * at; loose({ ...r, y1: y }, of, big); loose({ ...r, y0: y }, of, big); }
  }
  function cut(r: Rect) {
    const here = guides.filter(g => g.x0 < r.x1 - EPS && g.x1 > r.x0 + EPS && g.y0 < r.y1 - EPS && g.y1 > r.y0 + EPS); let best: { side: boolean; at: number; score: number } | null = null;
    for (const g of here) for (const [side, at] of [[true, g.x0], [true, g.x1], [false, g.y0], [false, g.y1]] as const) {
      const [lo, hi] = side ? [r.x0, r.x1] : [r.y0, r.y1]; if (at <= lo + EPS || at >= hi - EPS) continue;
      const hurt = here.filter(o => (side ? o.x0 < at - EPS && o.x1 > at + EPS : o.y0 < at - EPS && o.y1 > at + EPS)).length, score = hurt * 10 + Math.abs((at - lo) / (hi - lo) - 0.5); if (!best || score < best.score) best = { side, at, score };
    }
    if (best) { if (best.side) { cut({ ...r, x1: best.at }); cut({ ...r, x0: best.at }); } else { cut({ ...r, y1: best.at }); cut({ ...r, y0: best.at }); } return; }
    const size = (g: Guide) => (g.x1 - g.x0) * (g.y1 - g.y0), one = here.sort((p, q) => size(p) - size(q))[0]; if (!one) { loose(r, null, 1); return; } if (one.loose) { loose(r, one.name, one.loose); return; }
    const [cols, rows] = one.cells ?? [1, 1], [w, h] = [(r.x1 - r.x0) / cols, (r.y1 - r.y0) / rows]; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) put({ x0: r.x0 + w * i, x1: r.x0 + w * (i + 1), y0: r.y0 + h * j, y1: r.y0 + h * (j + 1) }, one.name, i, j);
  }
  cut(area); return out;
}
