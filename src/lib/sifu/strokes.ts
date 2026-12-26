/** 画面を塗り替える筆あとの数と、傾き（右上がり） */
export const BANDS = 6, LEAN = 8 * Math.PI / 180;
/** 1 本ずつの遅れ・1 本にかかる長さ・絵の具が乾いて、次の絵が見えてくるまで（どれも、塗り替え全体の中での割合のもと） */
const [LAG, LONG, DRY] = [0.105, 0.46, 0.17], [C, S] = [Math.cos(LEAN), Math.sin(LEAN)];
const clamp = (x: number) => Math.max(0, Math.min(1, x)), pace = (t: number) => 0.5 * t + 0.5 * t * t * (3 - 2 * t), dice = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
/** f は、塗り替えの進み（0〜1）。wet は絵の具の先、dry は、次の絵が見えてきた所（1 本ずつ、0〜1）。場面と文章の、両方が使う */
export function fronts(f: number) { const x = f * (LAG * (BANDS - 1) + LONG + DRY), from = (start: number) => Array.from({ length: BANDS }, (_, j) => pace(clamp((x - start - LAG * j) / LONG))); return { wet: from(0), dry: from(DRY) }; }
/** 筆あと 1 本の、長さと太さ（画面の高さを 1 とした数） */
export const span = (aspect: number) => ({ long: aspect * C + S, tall: (aspect * S + C) / BANDS });

/** 文章の切り抜き（clip-path）。keep が 'new' なら、塗りおえた所だけを、'old' なら、まだ塗られていない所だけを残す。うしろの場面の筆あとと、同じ形に切れる */
export function cutout(k: number[], w: number, h: number, keep: 'new' | 'old') {
  const all = k.every(v => v >= 1), none = k.every(v => v <= 0); if (all || none) return all === (keep === 'new') ? 'none' : 'inset(50%)';
  const { long, tall } = span(w / h), out: string[] = [], starts: string[] = [];
  const at = (along: number, v: number) => { const x = along - long / 2, y = BANDS * tall / 2 - v * tall; return `${(w / 2 + (x * C - y * S) * h).toFixed(1)}px ${(h / 2 - (x * S + y * C) * h).toFixed(1)}px`; };
  k.forEach((one, j) => {
    const right = j % 2 === 0, fresh = keep === 'new'; if (fresh ? one <= 0 : one >= 1) return;
    // 先の側は、毛の束ごとに、少しずつ長さが違う
    const front = right ? one * long : long - one * long, side = (fresh === right) ? -0.05 : long + 0.05, edge = Array.from({ length: 9 }, (_, m) => at(one >= 1 || one <= 0 ? front : front + (dice(j * 9 + m) - 0.5) * 0.09, j + m / 8)), quad = side < front ? [at(side, j), ...edge, at(side, j + 1)] : [edge[0], at(side, j), at(side, j + 1), ...edge.slice(1).reverse()];
    starts.push(quad[0]); out.push(...quad, quad[0]);
  });
  return `polygon(${[...out, ...starts.reverse().slice(1)].join(',')})`;
}
