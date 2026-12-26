import type { Box } from './kit';

export const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'];
export type Spot = [number, number];
/** 画面の部品の場所。どれも、ドットの座標（左上が 0） */
export interface Sign extends Box { on: boolean; hot: boolean }
const kept = new Map<number, HTMLElement>();
/** 章の中身を、窓ごと動かす箱 */
export const inner = (i: number) => { const old = kept.get(i); if (old?.isConnected) return old; const box = document.querySelector<HTMLElement>(`#${IDS[i]} .hb-win`); if (box) kept.set(i, box); return box; };
/**
 * 章の中の部品（[data-sign] の名前）の場所を測る。unit は、1 ドットが何 px か。
 * band を渡すと、その帯の左上から測る。渡さなければ、章の箱から測る（窓が踊っている間も、踊っていないときの場所が分かるように、変形を含まない値を足していく）
 */
export function signs(i: number, name: string, unit: number, band?: DOMRect): Sign[] {
  const root = inner(i), found: Sign[] = []; if (!root) return found;
  for (const el of root.closest('.hb-stage')!.querySelectorAll<HTMLElement>(`[data-sign='${name}']`)) {
    let [x, y, w, h] = [0, 0, el.offsetWidth, el.offsetHeight]; if (!w) continue;
    if (band) { const r = el.getBoundingClientRect(); [x, y, w, h] = [r.left - band.left, r.top - band.top, r.width, r.height]; } else for (let at: HTMLElement | null = el; at && at !== root; at = at.offsetParent as HTMLElement | null) { x += at.offsetLeft; y += at.offsetTop; }
    const owner = el.closest('button') ?? el; found.push({ x: x / unit, y: y / unit, w: w / unit, h: h / unit, on: owner.getAttribute('aria-current') !== null, hot: owner.matches(':hover, :focus-visible') });
  }
  return found;
}
/** 場面の中のものを押せる、見えないボタンを、物の見えている所へ合わせる。at・r は px */
export function lay(places: Record<string, { at: Spot; r: number } | null>, wide: number, high: number) {
  for (const one of document.querySelectorAll<HTMLElement>('.world-doctor [data-spot]')) {
    const item = places[one.dataset.spot!]; if (!item) { one.setAttribute('data-away', ''); continue; } const [x, y] = item.at, r = Math.max(24, item.r);
    one.toggleAttribute('data-away', x < r * 0.3 || x > wide - r * 0.3 || y < 40 || y > high - r * 0.3); one.style.transform = `translate(${(x - r).toFixed(1)}px, ${(y - r).toFixed(1)}px)`; one.style.width = one.style.height = `${(r * 2).toFixed(0)}px`;
  }
}
