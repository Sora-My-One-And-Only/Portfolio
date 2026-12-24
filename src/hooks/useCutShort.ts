import { useEffect, useEffectEvent } from 'react';
import type { Locale } from '../content/interface-copy';
import { quoteOf, remember } from '../lib/rabbit-memory';

/** 話の途中で帰った人のことを、うさぎに覚えさせる。line は、いま話しかけている台詞（話し終えたあとは空）。続きを聞いてから帰れば、忘れる */
export function useCutShort(locale: Locale, line: string) {
  const leave = useEffectEvent(() => {
    const heard = quoteOf(line);
    remember(() => ({ cut: heard ? { locale, line: heard } : null }));
  });
  useEffect(() => {
    // 閉じる前には、かならず一度隠れる。
    const onVisibility = () => { if (document.hidden) leave(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);
}
