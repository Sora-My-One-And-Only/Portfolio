import { useEffect, useMemo, useRef, type RefObject } from 'react';

/** 手で替えたあと、スクロールの位置を、その品物に合わせている間（ミリ秒） */
const SETTLES_MS = 900;

/**
 * 章を画面に留めている間、スクロールした分だけ、次の品物へ替える（留めるのは CSS の position: sticky）。
 * 矢印や一覧で替えたときは、反対に、スクロールの位置のほうを、こっそり合わせる。替える直前に hand() を呼んでおく
 */
export function usePinnedSteps(area: RefObject<HTMLElement | null>, { count, index, go, on, held = false }: { count: number; index: number; go: (index: number) => void; on: boolean; held?: boolean }) {
  const byHand = useRef(-9999), want = useRef(index);
  useEffect(() => {
    if (!on) return;
    const read = () => {
      const box = area.current?.getBoundingClientRect();
      if (!box) return;
      const long = box.height - innerHeight;
      if (performance.now() - byHand.current < SETTLES_MS || box.top > innerHeight * 0.5 || box.bottom < innerHeight * 0.5) return;
      const next = Math.round(Math.min(1, Math.max(0, -box.top / long)) * (count - 1));
      if (next !== want.current) { want.current = next; go(next); }
    };
    const wheel = () => { byHand.current = -9999; };
    addEventListener('scroll', read, { passive: true });
    addEventListener('wheel', wheel, { passive: true });
    return () => { removeEventListener('scroll', read); removeEventListener('wheel', wheel); };
  }, [area, on, count, go]);
  useEffect(() => {
    if (!on || held || index === want.current || performance.now() - byHand.current > SETTLES_MS) return;
    want.current = index;
    const box = area.current!, { top } = box.getBoundingClientRect(), long = box.offsetHeight - innerHeight;
    if (top <= 1 && top >= -long - 1) scrollTo({ top: scrollY + top + long * index / (count - 1), behavior: 'instant' });
  }, [area, on, held, index, count]);
  return useMemo(() => ({ hand: () => { byHand.current = performance.now(); } }), []);
}
