/** 画面の部品（data-run の付いたもの）が、ページのどこにあるかを量る。色帯も物も、量った場所に合わせて置くので、窓の大きさが変わっても、版面と必ずそろう */
const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'];
/** 真ん中と大きさ。単位は、窓の高さを 10 とする長さ。x は窓の真ん中が 0、y はページのいちばん上が 0 で、下へ行くほど小さくなる */
export interface Box { x: number; y: number; w: number; h: number }
export interface Plan { /** 窓の幅の半分 */ half: number; wide: boolean; tops: number[]; foot: number; at: Record<string, Box>; key: string }

const main = () => document.querySelector<HTMLElement>('.world-arc main');
/** 作品の章だけは、留めている間スクロールしてもページが動かない。その分（いま動かずにいる長さと、全部の長さ） */
function held() {
  const area = document.getElementById('works'), view = area?.querySelector<HTMLElement>('.ar-works-view');
  if (!area || !view) return { now: 0, all: 0, view };
  const [a, b] = [area.getBoundingClientRect(), view.getBoundingClientRect()];
  return { now: b.top - a.top, all: a.height - b.height, view };
}
/** いま、ページのどこまで下りているか（窓の高さを 10 とする長さ） */
export function depth(high: number) { const one = main(); return one ? (-one.getBoundingClientRect().top - held().now) / high * 10 : null; }

export function survey(wide: number, high: number, big: boolean): Plan | null {
  const root = main(); if (!root) return null;
  const k = 10 / high, top = root.getBoundingClientRect().top, { now, all, view } = held(), works = document.getElementById('works');
  const box = (one: Element): Box => {
    const r = one.getBoundingClientRect(), after = works && !works.contains(one) && Boolean(works.compareDocumentPosition(one) & Node.DOCUMENT_POSITION_FOLLOWING);
    return { x: (r.left + r.width / 2 - wide / 2) * k, y: -(r.top + r.height / 2 - top - (view?.contains(one) ? now : after ? all : 0)) * k, w: r.width * k, h: r.height * k };
  };
  const at: Record<string, Box> = {}, tops = IDS.map(id => { const one = document.getElementById(id); if (!one) return 0; const b = box(one); return id === 'works' ? -(one.getBoundingClientRect().top - top) * k : b.y + b.h / 2; });
  for (const one of root.querySelectorAll<HTMLElement>('[data-run]')) at[one.dataset.run!] = box(one);
  const foot = -(root.getBoundingClientRect().height - all) * k;
  return { half: wide * k / 2, wide: big, tops, foot, at, key: [wide, high, foot.toFixed(2), ...Object.values(at).map(b => `${b.x.toFixed(2)},${b.y.toFixed(2)},${b.w.toFixed(2)},${b.h.toFixed(2)}`)].join('|') };
}
