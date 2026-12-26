/** 世界の中を指す印を、画面の端からこれだけ離しておく（px） */
const EDGE = 44;

/**
 * 世界の中の物を指す印（data-pin の要素）を、画面の上の場所（px）へ置く。CSS が --pin を translate に使う。
 * find は、印の名前から場所を返す。歩いて通りすぎた印も、押せなくならないよう、画面の端で止める。
 * 端に近い物へぴったり重ねる印には、data-loose を付ける（止めない）
 */
export function pinDown(canvas: HTMLCanvasElement, find: (name: string) => readonly number[] | undefined) {
  for (const one of document.querySelectorAll<HTMLElement>('[data-pin]')) {
    const at = find(one.dataset.pin!);
    if (!at) continue;
    if ('loose' in one.dataset) { one.style.setProperty('--pin', at.map(v => `${v.toFixed(1)}px`).join(' ')); continue; }
    const [x, y] = [Math.min(at[0], canvas.clientWidth - one.offsetWidth), Math.min(at[1], canvas.clientHeight * 0.86)];
    one.style.setProperty('--pin', [x, y].map(v => `${Math.max(EDGE, v).toFixed(1)}px`).join(' '));
  }
}
