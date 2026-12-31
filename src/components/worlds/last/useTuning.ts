import { useEffect, useRef, useState } from 'react';
import { soundFX } from '../../../lib/sound';
import { watchView } from '../../../lib/in-view';

/** 周波数が合うまでの長さ（ミリ秒）と、雑音の文字が入れ替わる間 */
const TUNES_MS = 1500;
const STEP_MS = 60;
const STATIC = '-=~/\\|:.*+';

/** 画面に入ると、雑音の文字が、左から順に、ほんとうの文字へ落ち着く。動きを減らす設定の人には、はじめから見せる */
export function useTuning(text: string) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setAt(1); return; }
    let timer = 0;
    const seen = watchView(entry => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      soundFX.playWorld('special');
      const from = performance.now();
      timer = window.setInterval(() => {
        const next = Math.min(1, (performance.now() - from) / TUNES_MS);
        setAt(next);
        if (next === 1) window.clearInterval(timer);
      }, STEP_MS);
    }, { threshold: 0.7 });
    seen.observe(box.current!);
    return () => { seen.disconnect(); window.clearInterval(timer); };
  }, []);
  const clear = Math.max(0, at - 0.35) / 0.65 * text.length;
  const heard = [...text].map((char, i) => (i < clear ? char : STATIC[Math.floor(Math.random() * STATIC.length)])).join('');
  return { box, heard, tuned: at > 0 };
}
