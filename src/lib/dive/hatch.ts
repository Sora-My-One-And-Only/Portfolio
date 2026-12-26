import type { Way } from './deck';

/** 専用ページへ移るときの絵：降下ポッドの黒い舱板が、真上から落ちてきて画面をふさぎ、4 つの矢印が灯ると、また空へ引き上げられる */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** ふさぎきるまで。この時刻に、下のページを入れ替える */
export const SHUT_MS = 330;
const CALL: Way[] = ['u', 'd', 'r', 'u'];
let sheet: HTMLElement | null = null, since = -1e9;

export const hatch = {
  /** まだ落ちている途中か。うしろの場面は、ふさぎきるまで、前の海報のままにする（先に替えると、去る前の文章の地の色が変わる） */
  falling: () => performance.now() - since < SHUT_MS,
  shut() {
    if (calm) return;
    hatch.drop(); since = performance.now(); sheet = document.createElement('div'); sheet.className = 'dv-hatch'; sheet.setAttribute('aria-hidden', 'true');
    sheet.innerHTML = `<i class="dv-code">${CALL.map((way, i) => `<b data-way="${way}" style="--n:${i}"></b>`).join('')}</i>`;
    document.body.append(sheet);
    // 落ちる：だんだん速くなって、ぴたりと止まり、2 度だけ震える
    sheet.animate([{ transform: 'translateY(-112%)', easing: 'cubic-bezier(0.55, 0, 0.95, 0.60)' }, { transform: 'translateY(0)', offset: 0.60, easing: 'ease-out' }, { transform: 'translateY(-1.3%)', offset: 0.72, easing: 'ease-in' }, { transform: 'translateY(0)', offset: 0.84, easing: 'ease-out' }, { transform: 'translateY(-0.4%)', offset: 0.92 }, { transform: 'translateY(0)' }], { duration: SHUT_MS / 0.60, fill: 'both' });
  },
  open() {
    if (!sheet) return;
    const one = sheet; one.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(1.2%)', offset: 0.18 }, { transform: 'translateY(-112%)' }], { duration: 420, easing: 'cubic-bezier(0.60, 0, 0.90, 0.55)', fill: 'both' }).finished.then(() => { if (one === sheet) hatch.drop(); }, () => {});
  },
  drop() { sheet?.remove(); sheet = null; },
};
