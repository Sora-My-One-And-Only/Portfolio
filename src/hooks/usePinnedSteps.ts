import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { pinnedStep } from '../lib/glide-input';

/** 手で替えたあと、スクロールの位置を、その品物に合わせている間（ミリ秒） */
const SETTLES_MS = 900;

/**
 * 章を画面に留めている間、スクロールした分だけ、次の品物へ替える（留めるのは CSS の position: sticky）。
 * 矢印や一覧で替えたときは、反対に、スクロールの位置のほうを、こっそり合わせる。替える直前に hand() を呼んでおく
 */
export function usePinnedSteps(area: RefObject<HTMLElement | null>, { count, index, go, on, held = false }: { count: number; index: number; go: (index: number) => void; on: boolean; held?: boolean }) {
  const byHand = useRef(-9999), want = useRef(index);
  const dragging = useRef(false);
  useEffect(() => {
    if (!on) return;
    const read = () => {
      if (dragging.current) return;
      const box = area.current?.getBoundingClientRect();
      if (!box) return;
      const next = pinnedStep(box.top, box.height, innerHeight, count);
      // 自分で合わせた位置なら want と同じ。別の位置へ動いたら、キーやスクロールバーの操作もすぐに反映する。
      if (next === null || next === want.current) return;
      resume();
      want.current = next;
      go(next);
    };
    const resume = () => { byHand.current = -9999; };
    const wheel = (event: WheelEvent) => {
      // useGlide が受け取った横送りも矢印と同様に、縦の位置を作品に合わせる。
      if (event.defaultPrevented && event.target instanceof Node && area.current?.contains(event.target)) byHand.current = performance.now();
      else if (event.deltaY) resume();
    };
    const resize = () => { resume(); read(); };
    read();
    addEventListener('scroll', read, { passive: true });
    addEventListener('wheel', wheel, { passive: true });
    addEventListener('pointercancel', resume);
    addEventListener('resize', resize);
    return () => {
      removeEventListener('scroll', read);
      removeEventListener('wheel', wheel);
      removeEventListener('pointercancel', resume);
      removeEventListener('resize', resize);
    };
  }, [area, on, count, go]);
  useEffect(() => {
    const released = dragging.current && !held;
    dragging.current = held;
    if (!on || !area.current || count < 2 || held) return;
    // ゆっくり動かしてから長くつかんでいても、離したときから位置を合わせる。
    if (released) byHand.current = performance.now();
    if (index === want.current || performance.now() - byHand.current > SETTLES_MS) return;
    want.current = index;
    const { top, height } = area.current.getBoundingClientRect(), long = height - innerHeight;
    if (long > 1 && top <= 1 && top >= -long - 1) scrollTo({ top: scrollY + top + long * index / (count - 1), behavior: 'instant' });
  }, [area, on, held, index, count]);
  return useMemo(() => ({ hand: () => { byHand.current = performance.now(); } }), []);
}
