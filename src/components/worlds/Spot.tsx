/** 塗られている（うしろの景色が透けない）色か */
const solid = (tint: string) => { const a = /^rgba\(.*, ([\d.]+)\)$|\/ ([\d.]+)\)$/.exec(tint); return tint !== 'transparent' && (!a || +(a[1] ?? a[2]) > 0.4); };

/** 押した所で、場面の上にかぶさっているページのボタン。スマホでは、文章の札が場面の上を流れていくので、見えないボタンだけが、札のボタンの手前に残ることがある。ボタンそのものに色がなくても、塗られた札に載っていれば、見えているのはページのほう。景色に直に重ねた、色のないボタンの所では、場面の物を先にする */
function covering(x: number, y: number) {
  let button: HTMLElement | null = null;
  for (const one of document.elementsFromPoint(x, y)) {
    if (one.matches('[data-spot]') || !one.closest('main')) continue;
    button ??= one.closest<HTMLElement>(':is(a, button)');
    const look = getComputedStyle(one); if (+look.opacity > 0.4 && (one instanceof HTMLImageElement || look.backgroundImage !== 'none' || solid(look.backgroundColor))) return button;
  }
  return null;
}

/** 場面の中のものを押せるようにする、見えないボタン。場所と大きさは、場面のほうが、物の見えている所へ合わせる（lib/stage/marks）。景色が描けない間は、CSS で消しておく。ページのボタンに隠れている所を押したときは、そのボタンを押したことにする（遊びより、中身が先） */
export function Spot<Egg extends string>({ egg, label, className, touch }: { egg: Egg; label: string; className: string; touch: (egg: Egg, event?: 'press' | 'look') => void }) {
  return <button type="button" className={className} data-spot={egg} data-away data-quiet aria-label={label} onPointerEnter={() => touch(egg, 'look')} onFocus={() => touch(egg, 'look')} onClick={event => { const over = event.detail ? covering(event.clientX, event.clientY) : null; if (over) over.click(); else touch(egg); }} />;
}
