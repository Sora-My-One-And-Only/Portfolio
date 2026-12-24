import { useEffect, useRef } from 'react';
import { CHAPTERS, atCover } from '../lib/omote';
import { remember } from '../lib/rabbit-memory';
import { useSoundSettings } from './useSiteSettings';
import type { OmoteView } from './useOmoteSheet';

const TICK_S = 20;

/** 画面の真ん中にある章。表紙なら空 */
const chapterHere = () => (atCover() ? undefined : CHAPTERS.find((chapter) => {
  const box = document.getElementById(chapter)?.getBoundingClientRect();
  return box && box.top < window.innerHeight / 2 && box.bottom > window.innerHeight / 2;
}));

/** 訪問者のしたことを、うさぎに覚えさせる（何を覚えるかは lib/rabbit-memory.ts）。view は、いま開いている 2 階層目 */
export function useMemoryKeeper(view: OmoteView | null) {
  // ---- 一緒にいた長さ・時刻・帰るときに見ていた所 ----
  useEffect(() => {
    const clock = window.setInterval(() => {
      if (!document.hidden) remember(now => ({ minutes: now.minutes + TICK_S / 60 }));
    }, TICK_S * 1000);
    // 閉じる前には、かならず一度隠れる（beforeunload は、スマホでは届かない）。
    const onVisibility = () => {
      if (!document.hidden) return;
      remember(now => ({ leaves: now.leaves + 1, hour: new Date().getHours(), spot: chapterHere() ?? now.spot }));
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(clock);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // ---- 音 ----
  const { bgmEnabled } = useSoundSettings().soundState;
  useEffect(() => { remember(() => ({ muted: !bgmEnabled })); }, [bgmEnabled]);

  // ---- いちばん長く見ていたページ ----
  const opened = useRef(0);
  useEffect(() => {
    if (!view) return;
    opened.current = performance.now();
    return () => {
      const seconds = Math.round((performance.now() - opened.current) / 1000);
      remember(now => (seconds > (now.longest?.seconds ?? 0) ? { longest: { view, seconds } } : {}));
    };
  }, [view]);
}
