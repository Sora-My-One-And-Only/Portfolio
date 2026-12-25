import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { DARK_MS } from '../lib/nightmare';
import { cancelActiveSmoothScroll } from '../lib/smooth-scroll';
import { soundFX } from '../lib/sound';
import type { Shutter } from './useGlimpse';

/** まばたきの間に切れる電球の、音の大きさ */
const LAMP_LEVEL = 0.3;

/**
 * 1 回しか通れない、連絡先と最後の問いの間の長い余白を、もう一度出す（フッターの伏せ字に隠したスイッチ。omote/FooterOwner）。
 * まばたきの、目を閉じている間に余白を置き直し（onAgain）、目を開けると、余白のいちばん上に立っている。
 * rounds は、出し直した回数。blankRef は、余白に付ける。
 */
export function useBlankAgain(shut: (way: Shutter) => void, onAgain: () => void) {
  const blankRef = useRef<HTMLDivElement>(null);
  const [rounds, setRounds] = useState(0);
  const [closing, setClosing] = useState(false);
  const again = useEffectEvent(onAgain);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => {
      setClosing(false);
      setRounds(count => count + 1);
      again();
    }, DARK_MS);
    return () => window.clearTimeout(timer);
  }, [closing]);

  // 描画の前に移る。遅れると、伸びたページのフッターが一瞬見える。
  useLayoutEffect(() => {
    if (!rounds) return;
    cancelActiveSmoothScroll();
    blankRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, [rounds]);

  return {
    rounds, blankRef,
    press() {
      if (closing) return;
      void soundFX.playLamp('lamp-flicker-01', LAMP_LEVEL);
      shut('blink');
      setClosing(true);
    },
  };
}
