import type { ScrollTarget } from './navigation';

/** 章の頭を、画面の上の端からどれだけ下げて止めるか。表版は、章の上の余白を通り越して中身を画面に収めるので、余白とヘッダーの高さから決めた値（styles/omote-fit.css の scroll-margin-top。ふつうは負になる）を読む。ゲームの世界のページ（.world）と、設定資料集の章（.bk）も、枠の形が違うので同じように読む */
export const headerOffset = (section: HTMLElement) => (section.closest('.omote, .world, .bk') ? parseFloat(getComputedStyle(section).scrollMarginTop) || 0 : 56);

/** その章へ飛んだとき、ページのどこまで送るか（px）。章がなければ null */
export function sectionTop(id: ScrollTarget | 'ending') {
  if (id === 'top') return 0;
  const el = document.getElementById(id);
  return el ? Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset(el)) : null;
}

/** いま見ている所が、章の頭からどれだけ先か（px）。専用ページから戻ったとき、ちょうどここへ送り直す */
export function beyondSection(id: ScrollTarget) {
  const top = sectionTop(id);
  return top === null ? 0 : window.scrollY - top;
}

/** スマホで横に送れる作品や記事の一覧。章から離れる前の位置を、戻るときだけ復元する。 */
export const sectionStrip = (id: ScrollTarget) =>
  document.getElementById(id)?.querySelector<HTMLElement>('[data-scroll-strip]');
