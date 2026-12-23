import { useEffect, useEffectEvent, useRef, useState, type FC } from 'react';
import { claimOmen } from '../../lib/omens';
import { atCover, isCalm } from '../../lib/omote';
import { StudioMark } from '../common/StudioMark';

/** ページを送る手が、これだけ止まってから現れる（ミリ秒）。読み始めた人の、目の端に入れる */
const SETTLED_MS = 1600;
/** 気づかれなくても、これだけ経ったら引っ込む */
const STAY_MS = 9000;
/** マウスがこれより近づくか、これだけ送ったら、すぐ引っ込む（px） */
const NEAR_PX = 260;
const MOVED_PX = 60;

/** 表紙からいなくなったうさぎが、本文の端からこちらをのぞいている。見つかると引っ込む。1 回だけ */
export const PeekingRabbit: FC<{ active: boolean; onGone: () => void }> = ({ active, onGone }) => {
  const [state, setState] = useState<'' | 'here' | 'gone'>('');
  const mark = useRef<HTMLDivElement>(null);
  const gone = useEffectEvent(onGone);

  useEffect(() => {
    if (!active || state || isCalm()) return;
    let timer = 0;
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        // 表紙からいなくなったすぐあとでないと、つながらない。ほかの異変との間は空けない。
        if (!atCover() && !document.hidden && claimOmen('peek', true)) setState('here');
      }, SETTLED_MS);
    };
    wait();
    window.addEventListener('scroll', wait, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', wait);
    };
  }, [active, state]);

  useEffect(() => {
    if (state !== 'here') return;
    const from = window.scrollY;
    const hide = () => {
      setState('gone');
      gone();
    };
    const timer = window.setTimeout(hide, STAY_MS);
    const onScroll = () => { if (Math.abs(window.scrollY - from) > MOVED_PX) hide(); };
    const onMove = ({ clientX, clientY }: PointerEvent) => {
      const { left, top, bottom } = mark.current!.getBoundingClientRect();
      if (Math.hypot(clientX - left, clientY - (top + bottom) / 2) < NEAR_PX) hide();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
    };
  }, [state]);

  return <div ref={mark} className="omote-peek" data-state={state} aria-hidden="true"><StudioMark frameless className="w-full h-full" /></div>;
};
