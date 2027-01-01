import { FRONT_WORKS } from '../../content/front-page';

/** 拼貼の表紙の割り付け。どの升も 4 つの角を持ち、となりの升と、角を分け合う。座標は、版面の幅と高さを 1 とする */
export type Dot = readonly [number, number];
/** 左上・右上・右下・左下 */
export type Quad = readonly [Dot, Dot, Dot, Dot];
type Cut = string | { way: 'x' | 'y'; a: number; b: number; one: Cut; two: Cut };

/** たてに切って、左と右へ分ける。a は上の端、b は下の端の、切る所 */
const X = (a: number, b: number, one: Cut, two: Cut): Cut => ({ way: 'x', a, b, one, two });
/** よこに切って、上と下へ分ける。a は左の端、b は右の端の、切る所 */
const Y = (a: number, b: number, one: Cut, two: Cut): Cut => ({ way: 'y', a, b, one, two });
export const between = (p: Dot, q: Dot, k: number): Dot => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];

function solve(cut: Cut, q: Quad, out: Record<string, Quad>) {
  if (typeof cut === 'string') { out[cut] = q; return out; }
  const { way, a, b, one, two } = cut, [tl, tr, br, bl] = q;
  if (way === 'x') { const [t, u] = [between(tl, tr, a), between(bl, br, b)]; solve(one, [tl, t, u, bl], out); return solve(two, [t, tr, br, u], out); }
  const [l, r] = [between(tl, bl, a), between(tr, br, b)]; solve(one, [tl, tr, r, l], out); return solve(two, [l, r, br, bl], out);
}
/** 記事の 1 段。切る所を、段ごとにずらす（そろえると、ただの格子に見える） */
const row = (n: number, at: number, lean: number) => X(at + lean, at - lean, `post-${n}`, `post-${n + 1}`);
/** 作品の下の段：選んでいないものを、横に並べる。切る所は、交互に傾ける */
const strip = (n = 1): Cut => { const rest = FRONT_WORKS.length - n; return rest < 2 ? `shot-${n}` : X(1 / rest + (n % 2 ? 0.006 : -0.006), 1 / rest - (n % 2 ? 0.006 : -0.006), `shot-${n}`, strip(n + 1)); };
const WHOLE: Quad = [[0, 0], [1, 0], [1, 1], [0, 1]];
/** 作品の、大きな 1 枚の幅。高さは、絵の比（16:9）から決めて、切らずに見せる */
export const BIG = 0.56, HEAD = 0.15;

/** 升と升のすき間の半分（px） */
export const GAP = 5;
/** 6 つの章の割り付け。版面の幅と高さ（px）から決める */
export function covers(wide: number, high: number): Record<string, Quad>[] {
  const shot = Math.min(0.68, ((BIG * wide - GAP * 2) * 0.5625 + GAP * 2) / high) / (1 - HEAD);
  return [
    X(0.345, 0.325, Y(0.545, 0.525, X(0.42, 0.44, 'flamingo', 'duo'), 'car'), X(0.475, 0.49, Y(0.205, 0.19, 'blimp', Y(0.775, 0.79, 'palms', 'words')), Y(0.37, 0.39, 'boat', X(0.46, 0.44, 'hotel', 'gator')))),
    X(0.4, 0.385, Y(0.39, 0.365, 'about', 'licence'), Y(0.5, 0.525, X(0.52, 0.5, 'duo', 'flamingo'), X(0.47, 0.49, 'car', 'hotel'))),
    X(BIG, BIG, Y(HEAD, HEAD, 'works', Y(shot, shot, 'shot-0', strip())), Y(0.715, 0.735, 'story', 'palms')),
    X(0.645, 0.63, Y(0.18, 0.165, 'reads', Y(0.34, 0.33, row(0, 0.565, 0.007), Y(0.5, 0.505, row(2, 0.425, -0.008), row(4, 0.555, 0.006)))), 'palms'),
    X(0.52, 0.54, 'hotel', Y(0.63, 0.61, 'mail', Y(0, 0, 'car', X(0.52, 0.5, 'duo', 'boat')))),
    'car' as Cut,
  ].map(cut => solve(cut, WHOLE, {}));
}
/** スマホ・タブレットの割り付け。文章の升は、上から順に並べるので、ここには、絵の升だけを書く */
export const pocket: Record<string, Quad>[] = [
  Y(0.30, 0.285, X(0.47, 0.45, 'duo', 'boat'), Y(0.62, 0.64, X(0.20, 0.18, 'flamingo', X(0.775, 0.755, 'palms', 'hotel')), X(0.63, 0.65, 'car', 'gator'))),
  Y(0.5, 0.515, X(0.53, 0.51, 'duo', 'flamingo'), X(0.48, 0.5, 'car', 'hotel')),
  Y(0.71, 0.71, 'shot-0', strip()),
  Y(0.3333, 0.3333, X(0.5, 0.49, 'post-0', 'post-1'), Y(0.5, 0.5, X(0.49, 0.5, 'post-2', 'post-3'), X(0.5, 0.49, 'post-4', 'post-5'))),
  'hotel' as Cut,
  'car' as Cut,
].map(cut => solve(cut, WHOLE, {}));
/** 広い画面での、版面の大きさ（px）。幅は、スクロールバーの分を引いた body から取る（html の幅には、その分も入っている）。上は、ヘッダーの分を空ける。world-gta6.css の --vi-bar, --vi-rim と、必ずそろえる */
export function sheet() { const [w, h] = [document.body.clientWidth, innerHeight], top = Math.max(54, h * 0.064); return { x: 6, y: top, w: w - 12, h: h - top - 6 }; }

/** 升の角を、内側へ寄せる（px） */
export const shrink = (q: Quad, g: number): Quad => [[q[0][0] + g, q[0][1] + g], [q[1][0] - g, q[1][1] + g], [q[2][0] - g, q[2][1] - g], [q[3][0] + g, q[3][1] - g]];
export const bounds = (q: Quad) => { const [x, y] = [q.map(d => d[0]), q.map(d => d[1])], [l, t] = [Math.min(...x), Math.min(...y)]; return { x: l, y: t, w: Math.max(...x) - l, h: Math.max(...y) - t }; };
export const middle = (q: Quad): Dot => [q.reduce((s, d) => s + d[0], 0) / 4, q.reduce((s, d) => s + d[1], 0) / 4];
/** 升を置く CSS。割り付けの割合で場所を決め、斜めの辺は切り抜く */
export function placed(q: Quad) {
  const { x, y, w, h } = bounds(q), pc = (n: number) => `${(n * 100).toFixed(3)}%`, corner = ([a, b]: Dot, sx: number, sy: number) => `calc(${pc((a - x) / w)} + ${sx * GAP}px) calc(${pc((b - y) / h)} + ${sy * GAP}px)`;
  return { left: pc(x), top: pc(y), width: pc(w), height: pc(h), '--in': pc((q[3][0] - x) / w), '--cut': `polygon(${corner(q[0], 1, 1)}, ${corner(q[1], -1, 1)}, ${corner(q[2], -1, -1)}, ${corner(q[3], 1, -1)})` };
}

/** 指した升を広げて、ほかを押し縮める。どの角も同じ決まりで動かすので、升と升は、くっついたままになる */
export function swell([x, y]: Dot, [cx, cy]: Dot, k: number): Dot {
  const push = (a: number, c: number, near: number) => a + k * near * (a - c) * Math.exp(-(((a - c) / 0.34) ** 2)) * Math.min(1, a * 7, (1 - a) * 7);
  return [push(x, cx, 0.34), push(y, cy, 0.30)];
}
/** 升が、画面の外へ出ていく向きと長さ（版面の割合）。いちばん近い端へ */
export function exit(q: Quad): Dot {
  const { x, y, w, h } = bounds(q), [cx, cy] = [x + w / 2, y + h / 2], far = [cx, 1 - cx, cy * 0.86, (1 - cy) * 0.86], i = far.indexOf(Math.min(...far));
  return i === 0 ? [-(x + w) - 0.03, 0] : i === 1 ? [1 - x + 0.03, 0] : i === 2 ? [0, -(y + h) - 0.12] : [0, 1 - y + 0.04];
}
export const inside = ([x, y]: Dot, q: Quad) => q.every((a, i) => { const b = q[(i + 1) % 4]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) >= 0; });
/** 0〜1 の、升ごとに違う数。動き出しと速さを、ずらすのに使う */
export const beat = (id: string) => { let n = 7; for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 997; return (n * 0.618) % 1; };
