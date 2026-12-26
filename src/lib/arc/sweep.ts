import { LANES } from './deck';

/** 専用ページへ移るときの絵：4 本の色帯を先頭にした、茄子紺の大きな面が、28 度のまま、画面を斜めに渡っていく */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** ふさぎきるまで。この時刻に、下のページを入れ替える */
export const SHUT_MS = 420;
let sheet: HTMLElement | null = null, since = -1e9;
const stripes = `<i>${LANES.map((lane, i) => `<b style="background:${lane};--n:${i}"></b>`).join('')}</i>`;

export const sweep = {
  /** まだふさいでいる途中か。うしろの場面は、ふさぎきるまで、前のままにする */
  falling: () => performance.now() - since < SHUT_MS,
  /** back：トップページへ戻るときは、逆の向きに渡る */
  shut(back: boolean) {
    if (calm) return;
    sweep.drop(); since = performance.now(); sheet = document.createElement('div'); sheet.className = 'ar-sweep'; sheet.dataset.way = back ? 'back' : 'go'; sheet.setAttribute('aria-hidden', 'true'); sheet.innerHTML = `${stripes}<u></u>${stripes}`; document.body.append(sheet);
    sheet.animate([{ transform: `translateX(${back ? -118 : 118}%)` }, { transform: 'translateX(0)' }], { duration: SHUT_MS, easing: 'cubic-bezier(0.62, 0.02, 0.24, 1)', fill: 'both' });
  },
  open() {
    if (!sheet) return;
    const one = sheet, to = one.dataset.way === 'back' ? 118 : -118; one.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${to}%)` }], { duration: 560, easing: 'cubic-bezier(0.66, 0, 0.30, 1)', fill: 'both' }).finished.then(() => { if (one === sheet) sweep.drop(); }, () => {});
  },
  drop() { sheet?.remove(); sheet = null; },
};
