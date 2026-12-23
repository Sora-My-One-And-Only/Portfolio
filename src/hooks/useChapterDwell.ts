import { useEffect, useEffectEvent } from 'react';
import { CHAPTERS, type ChapterId } from '../lib/omote';

/** 章と、最後の問いかけ */
export type DwellPlace = ChapterId | 'ending';
const PLACES: readonly DwellPlace[] = [...CHAPTERS, 'ending'];

/** 表版の章が、wait() ミリ秒のあいだ画面の中央にとどまったら知らせる。ヘッダーから飛ぶ途中に通り過ぎた章は数えない。scene が変わると、いまいる所をもう一度知らせる */
export function useChapterDwell(active: boolean, wait: () => number, onDwell: (place: DwellPlace) => void, scene = '') {
  const arrive = useEffectEvent(onDwell);

  useEffect(() => {
    if (!active) return;
    const ms = wait();
    const timers = new Map<Element, number>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        window.clearTimeout(timers.get(target));
        const place = PLACES.find(id => id === target.id);
        if (isIntersecting && place) timers.set(target, window.setTimeout(() => arrive(place), ms));
      }
    }, { rootMargin: '-50% 0px -50% 0px' });
    for (const place of PLACES) {
      const section = document.getElementById(place);
      if (section) observer.observe(section);
    }
    return () => {
      observer.disconnect();
      timers.forEach(timer => window.clearTimeout(timer));
    };
  }, [active, scene]);
}
