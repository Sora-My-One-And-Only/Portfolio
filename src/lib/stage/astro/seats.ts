/** 章と、星球の面の番号（planet.ts の NOON の順）。記事と連絡先の間には、章のない海の面を 1 つはさむ */
const STOPS: [string, number][] = [['top', 0], ['about', 1], ['works', 2], ['analysis', 3], ['contact', 5], ['ending', 6]];
export interface Seat { x: number; y: number; r: number }

const read = (box: Element | null | undefined): Seat | null => {
  const at = box?.getBoundingClientRect();
  return at?.width ? { x: at.left + at.width / 2, y: at.top + at.height / 2, r: at.width / 2 } : null;
};
export const mix = (a: Seat, b: Seat, k: number): Seat => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, r: a.r * (b.r / a.r) ** k });
/** 専用ページの、星球の席 */
export const seatOf = (name: 'aside') => read(document.querySelector(`[data-seat='${name}']`));

/**
 * いまの章（小数）と、星球の席。席は、章ごとに置いた丸い枠（data-seat）で、場所と大きさは CSS が決める。
 * 次の章の頭が画面の下から上まで動く間に、席を 1 つ移り、星球もちょうど 1 章ぶん転がる
 */
export function sitting(): { chapter: number; seat: Seat } | null {
  const list = STOPS.flatMap(([id, k]) => { const one = document.getElementById(id); return one ? [{ k, one }] : []; });
  if (list.length < 5) return null;
  let i = 0, f = 0;
  for (let n = 1; n < list.length; n++) {
    const top = list[n].one.getBoundingClientRect().top;
    if (top <= 1) { i = n; continue; }
    f = Math.max(0, 1 - top / innerHeight);
    break;
  }
  const here = read(list[i].one.querySelector('[data-seat]')), next = f > 0 ? read(list[i + 1].one.querySelector('[data-seat]')) : null;
  if (!here) return null;
  const from = list[i].k, to = list[Math.min(i + 1, list.length - 1)].k, k = f * f * (3 - 2 * f);
  return { chapter: from + (to - from) * k, seat: next ? mix(here, next, k) : here };
}
