import { useEffect, useRef } from 'react';
import { CHAPTERS, atCover } from '../lib/omote';
import { past, remember } from '../lib/rabbit-memory';
import { visibleNow } from '../lib/visible-clock';
import { saveLastVisit } from '../lib/visitor-traces';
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
    // 来た時刻を書き込む前に、前に来たときのことを読んでおく。
    past();
    remember(() => ({ came: new Date().getHours() }));
    const clock = window.setInterval(() => {
      if (!document.hidden) remember(now => ({ minutes: now.minutes + TICK_S / 60 }));
    }, TICK_S * 1000);
    // 閉じる前には、かならず一度隠れる（beforeunload は、スマホでは届かない）。
    let away = false;
    const onVisibility = () => {
      // ページを閉じたのを「よそへ行った」と数えないよう、戻ってきたときに数える。
      if (!document.hidden) {
        if (away) remember(now => ({ leaves: now.leaves + 1 }));
        away = false;
        return;
      }
      away = true;
      saveLastVisit();
      remember(now => ({ hour: new Date().getHours(), spot: chapterHere() ?? now.spot }));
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
    opened.current = visibleNow();
    return () => {
      const seconds = Math.round((visibleNow() - opened.current) / 1000);
      remember(now => (seconds > (now.longest?.seconds ?? 0) ? { longest: { view, seconds } } : {}));
    };
  }, [view]);
}
