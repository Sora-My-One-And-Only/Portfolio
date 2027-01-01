/** 世界の中を指す印を、画面の端からこれだけ離しておく（px） */
const EDGE = 44;

/**
 * 世界の中の物を指す印（data-pin の要素）を、画面の上の場所（px）へ置く。CSS が --pin を translate に使う。
 * find は、印の名前から場所を返す。歩いて通りすぎた印も、押せなくならないよう、画面の端で止める。
 * 端に近い物へぴったり重ねる印には、data-loose を付ける（止めない）
 */
export function pinDown(canvas: HTMLCanvasElement, find: (name: string, width: number, height: number) => readonly number[] | undefined) {
  // 1 個ずつ書いた直後に次の幅を読むと、そのたびにスタイルを計算し直す。
  const moves: [HTMLElement, string][] = [];
  const width = canvas.clientWidth, height = canvas.clientHeight;
  const room = document.documentElement?.dataset.room;
  const panels = width >= 1100 && height >= 620 && width / height >= 1.25 && width / height <= 2.35;
  for (const one of document.querySelectorAll<HTMLElement>('[data-pin]')) {
    // 狭い画面のプロフィールはふつうのリスト。下にある全カードへ毎回 --pin を渡さない。
    if ((!panels && 'panelPin' in one.dataset) ||
        (room !== undefined && one.dataset.in !== undefined && one.dataset.in !== room && one.closest('.world-flows'))) continue;
    const at = find(one.dataset.pin!, width, height);
    if (!at) continue;
    const loose = 'loose' in one.dataset;
    const x = loose ? at[0] : Math.max(EDGE, Math.min(at[0], width - one.offsetWidth));
    const y = loose ? at[1] : Math.max(EDGE, Math.min(at[1], height * 0.86));
    const next = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    if (one.style.getPropertyValue('--pin') !== next) moves.push([one, next]);
  }
  for (const [one, next] of moves) one.style.setProperty('--pin', next);
}
