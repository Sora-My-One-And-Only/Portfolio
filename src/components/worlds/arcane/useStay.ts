import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { TURN, WIDE } from '../../../lib/scene/arcane-sheet';

/** 手で選んだあと、スクロールの位置を、それに合わせている間（ミリ秒） */
const SETTLES_MS = 700;

/**
 * 章が画面に留まっている間（CSS の --stay の長さ）を等分して、スクロールした分だけ、次へ送る。
 * 手で選んだときは、反対に、スクロールの位置のほうを、こっそり合わせる。選ぶ直前に hand() を呼んでおく
 */
export function useStay(area: RefObject<HTMLElement | null>, { count, index, go }: { count: number; index: number; go: (index: number) => void }) {
  const byHand = useRef(-9999), want = useRef(index), latest = useRef(go);
  latest.current = go;
  const long = () => area.current!.offsetHeight - TURN * innerHeight;
  useEffect(() => {
    const read = () => {
      if (!WIDE.matches || !area.current) return;
      const distance = long();
      if (distance <= 1 || count < 2) return;
      const gone = -area.current.getBoundingClientRect().top / distance;
      // 章に着く前と、離れたあとは、最後に見ていたもののままにする
      if (gone < -0.02 || gone > 1.02) return;
      const next = Math.min(count - 1, Math.max(0, Math.floor(gone * count)));
      if (next !== want.current) { byHand.current = -9999; want.current = next; latest.current(next); }
    };
    // 手で選んだすぐあとでも、また回し始めたら、スクロールに従う
    const wheel = (event: WheelEvent) => { if (!event.defaultPrevented && event.deltaY) byHand.current = -9999; };
    read();
    addEventListener('scroll', read, { passive: true });
    addEventListener('resize', read);
    addEventListener('wheel', wheel, { passive: true });
    return () => {
      removeEventListener('scroll', read);
      removeEventListener('resize', read);
      removeEventListener('wheel', wheel);
    };
  }, [area, count]);
  useEffect(() => {
    if (index === want.current) return;
    want.current = index;
    if (!WIDE.matches || performance.now() - byHand.current > SETTLES_MS) return;
    const { top } = area.current!.getBoundingClientRect(), all = long();
    if (count > 1 && all > 1 && top <= 1 && top >= -all - 1) scrollTo({ top: scrollY + top + all * (index + 0.5) / count, behavior: 'instant' });
  }, [area, index, count]);
  return useMemo(() => ({ hand: () => { byHand.current = performance.now(); } }), []);
}
