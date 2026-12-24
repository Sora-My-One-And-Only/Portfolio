import { useEffect, useEffectEvent, useRef } from 'react';
import type { Page } from '../lib/navigation';

/** これだけの長さ、実際にページを動かしたら、走査を 1 度出す */
const SCROLLED_MS = 2200;
/** スクロールの知らせの間がこれより空いたら、止まっていたとみなして数えない */
const PAUSE_MS = 160;
/** きっかけごとの休み。どのきっかけで出た走査からも数える */
const SCROLL_REST_MS = 12_000;
const OPEN_REST_MS = 8_000;

/**
 * 走査がひとりでに出るきっかけ：トップページをしばらくスクロールしたときと、専用ページを開いたとき。
 * 題名を指すたびに出すと、うるさく、ありがたみもなくなるので、きっかけごとに休みを置く。
 * 返り値は、どこから出た走査でも、出るたびに呼ぶ（休みを数え始める）
 */
export function useScanCues(page: Page, scan: () => void) {
  const lastAt = useRef(-Infinity);
  const cue = useEffectEvent((restMs: number) => {
    if (performance.now() - lastAt.current < restMs) return false;
    scan();
    return true;
  });

  useEffect(() => { if (page.kind !== 'main') cue(OPEN_REST_MS); }, [page]);

  const main = page.kind === 'main';
  useEffect(() => {
    if (!main) return;
    let moved = 0;
    let before = -Infinity;
    const onScroll = () => {
      const now = performance.now();
      if (now - before < PAUSE_MS) moved += now - before;
      before = now;
      if (moved >= SCROLLED_MS && cue(SCROLL_REST_MS)) moved = 0;
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, [main]);

  return () => { lastAt.current = performance.now(); };
}
