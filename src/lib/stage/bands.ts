let last = 0;
/**
 * 縦に長い画面では、場面は、章ごとに空けた帯（[data-band] の要素）の中にだけ見える。
 * いま見えている帯の真ん中の高さを、画面の真ん中を 0、上の端を 1 として返す。
 * 場面の絵を、この分だけ上下にずらすと、帯の中の絵が、ページと一緒に動いて見える
 */
export function bandLift(root: string, high: number) {
  let [sum, all] = [0, 0];
  for (const one of document.querySelectorAll<HTMLElement>(`${root} [data-band]`)) {
    const { top, bottom, height } = one.getBoundingClientRect(), seen = Math.min(high, bottom) - Math.max(0, top);
    if (height && seen > 0) { sum += seen * (top + height / 2); all += seen; }
  }
  // どの帯も見えていない間は、前の値のまま（見えていないので、どこにあってもよい）
  if (all) last = 1 - 2 * sum / all / high;
  return last;
}
