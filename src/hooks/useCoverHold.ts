import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EASE_OUT_EXPO } from '../lib/motion';
import { isCalm } from '../lib/omote';
import { watchDepth } from '../lib/page-depth';

/** 表紙のほとんどが見えたら、つかまえる（画面の高さに対する割合）。深いうちにつかまえると、溶けかけの本文が急に消えて見える */
const CATCH_AT = 0.15;
/** 残りの分を、表紙が引き寄せられるように滑る時間 */
const PULL_MS = 700;

/**
 * 悪夢の間、表紙まで戻ってきた人を、もう下へ行かせない。戻り値が true の間、本文を隠す。
 * スクロールを止めるのではなく本文ごと隠すので、ホイール・タッチ・キー操作のどれでも進めない。
 * 本文を隠すとページが短くなり、画面が一瞬でいちばん上へ飛ぶので、飛んだ分だけ表紙をずらして、そこから滑らせる。
 */
export function useCoverHold(active: boolean) {
  const [held, setHeld] = useState(false);
  const short = useRef(0);
  if (!active && held) setHeld(false);

  useEffect(() => {
    if (!active || held) return;
    return watchDepth(() => {
      if (window.scrollY > window.innerHeight * CATCH_AT) return;
      short.current = window.scrollY;
      setHeld(true);
    });
  }, [active, held]);

  useLayoutEffect(() => {
    if (!held || !short.current || isCalm()) return;
    document.getElementById('logo-stage')?.animate(
      [{ transform: `translateY(${-short.current}px)` }, { transform: 'none' }],
      { duration: PULL_MS, easing: `cubic-bezier(${EASE_OUT_EXPO})` },
    );
  }, [held]);

  return held;
}
