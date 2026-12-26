/** 専用ページへ移るときの絵：黒い面が 2 枚、60 度の切れ目に沿って、下と上から閉じる。真っ暗な中で X の目が開き、面はそのまま行きちがっていく */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** ふさぎきるまで。この時刻に、下のページを入れ替える */
export const SHUT_MS = 400;
/** 目が開いて、閉じるまで */
export const LOOK_MS = 300;
let sheet: HTMLElement | null = null, since = -1e9;
const [IN, OUT] = ['cubic-bezier(0.55, 0, 0.12, 1)', 'cubic-bezier(0.70, 0, 0.30, 1)'];

export const slit = {
  /** まだふさいでいる途中か。うしろの場面は、ふさぎきるまで、前のままにする */
  falling: () => performance.now() - since < SHUT_MS,
  /** back：トップページへ戻るときは、左右の面の向きを入れ替える */
  shut(back: boolean) {
    if (calm) return;
    slit.drop(); since = performance.now(); sheet = document.createElement('div'); sheet.className = 'sc-slit'; sheet.dataset.way = back ? 'back' : 'go'; sheet.setAttribute('aria-hidden', 'true');
    sheet.innerHTML = '<b></b><b></b><p><i></i><i></i></p>'; document.body.append(sheet);
    const [left, right, eyes] = [...sheet.children] as HTMLElement[], s = back ? -1 : 1;
    left.animate([{ transform: `translateY(${106 * s}%)` }, { transform: 'none' }], { duration: SHUT_MS, easing: IN, fill: 'both' });
    right.animate([{ transform: `translateY(${-106 * s}%)` }, { transform: 'none' }], { duration: SHUT_MS, easing: IN, fill: 'both' });
    eyes.animate([{ transform: 'scaleY(0)', offset: 0 }, { transform: 'scaleY(1.12)', offset: 0.24 }, { transform: 'none', offset: 0.36 }, { transform: 'none', offset: 0.80 }, { transform: 'scaleY(0)', offset: 1 }], { duration: LOOK_MS, delay: SHUT_MS - 60, easing: 'ease-out', fill: 'both' });
  },
  open() {
    if (!sheet) return;
    const one = sheet, s = one.dataset.way === 'back' ? -1 : 1, [left, right] = [...one.children] as HTMLElement[], how: KeyframeAnimationOptions = { duration: 460, easing: OUT, fill: 'both' };
    left.animate([{ transform: 'none' }, { transform: `translateY(${-106 * s}%)` }], how);
    right.animate([{ transform: 'none' }, { transform: `translateY(${106 * s}%)` }], how).finished.then(() => { if (one === sheet) slit.drop(); }, () => {});
  },
  drop() { sheet?.remove(); sheet = null; },
};
