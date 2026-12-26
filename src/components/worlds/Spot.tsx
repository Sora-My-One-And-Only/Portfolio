/** 場面の中のものを押せるようにする、見えないボタン。場所と大きさは、場面のほうが、物の見えている所へ合わせる（lib/stage/marks）。景色が描けない間は、CSS で消しておく */
export function Spot<Egg extends string>({ egg, label, className, touch }: { egg: Egg; label: string; className: string; touch: (egg: Egg, event?: 'press' | 'look') => void }) {
  return <button type="button" className={className} data-spot={egg} data-away data-quiet aria-label={label} onPointerEnter={() => touch(egg, 'look')} onFocus={() => touch(egg, 'look')} onClick={() => touch(egg)} />;
}
