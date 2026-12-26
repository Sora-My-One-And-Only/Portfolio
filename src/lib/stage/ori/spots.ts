import type { Spot } from './areas';

export const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'];
/** 画面の中の、景色を描く 1 か所。box は px（左上が 0）、unit は、森の座標の 1 が何 px か、asp は、場面を組むときの横の広さ */
export interface View { box: [number, number, number, number]; unit: number; fit: [number, number, number]; cam: Spot; i: number; f: number; alone: boolean; asp: number }
/** 画面の部品の場所。x・y（真ん中）と w・h は、森の座標 */
export interface Sign { x: number; y: number; w: number; h: number; on: boolean; hot: boolean; el: HTMLElement }

/** 森の座標と、px を行き来する */
export const toPx = ({ box: [x, y, w, h], unit, fit, cam }: View, [a, b]: Spot): Spot => [x + w / 2 + (a - cam[0]) * unit, y + h / 2 - (b - cam[1] - fit[2]) * unit];
export const fromPx = ({ box: [x, y, w, h], unit, fit, cam }: View, a: number, b: number): Spot => [cam[0] + (a - x - w / 2) / unit, cam[1] + fit[2] + (y + h / 2 - b) / unit];

/** 章の中身を、まるごと動かす箱 */
export const inner = (i: number) => document.querySelector<HTMLElement>(`#${IDS[i]} .or-in`);
/**
 * 章の中の部品（[data-sign] の名前）を探して、森のどこにあるかを返す。
 * home は、章を画面に留めているときの、その章の場所（箱ごと動いているので、箱の左上から測る）。留めていなければ null で、見えている場所をそのまま使う
 */
export function signs(i: number, name: string, view: View, home: Spot | null): Sign[] {
  const from = home && inner(i)?.getBoundingClientRect(), found: Sign[] = [];
  for (const el of document.querySelectorAll<HTMLElement>(`#${IDS[i]} [data-sign='${name}']`)) {
    const r = el.getBoundingClientRect(); if (!r.width) continue; const [cx, cy] = [r.left + r.width / 2 - (from?.left ?? 0), r.top + r.height / 2 - (from?.top ?? 0)];
    const [x, y] = home ? fromPx({ ...view, cam: home }, cx, cy) : fromPx(view, cx, cy), owner = el.closest('button') ?? el;
    found.push({ x, y, w: r.width / view.unit, h: r.height / view.unit, on: owner.getAttribute('aria-current') !== null, hot: owner.matches(':hover, :focus-visible'), el });
  }
  return found;
}
/** 場面の中のものを押せる、見えないボタンを、物の見えている所へ合わせる。r は px */
export function lay(places: Record<string, { at: Spot; r: number } | null>, wide: number, high: number) {
  for (const one of document.querySelectorAll<HTMLElement>('.world-ori [data-spot]')) {
    const item = places[one.dataset.spot!]; if (!item) { one.setAttribute('data-away', ''); continue; } const [x, y] = item.at, r = Math.max(24, item.r);
    one.toggleAttribute('data-away', x < r * 0.4 || x > wide - r * 0.4 || y < 40 || y > high - r * 0.3); one.style.transform = `translate(${(x - r).toFixed(1)}px, ${(y - r).toFixed(1)}px)`; one.style.width = one.style.height = `${(r * 2).toFixed(0)}px`;
  }
}
