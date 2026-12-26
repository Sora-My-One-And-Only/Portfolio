import { useLayoutEffect, useRef, type FC } from 'react';
import type { PageCut } from '../../layout/SubPageTransition';
import { LAY_MS, leafing } from '../../../lib/ghost/leafing';
import type { Page } from '../../../lib/navigation';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SOFT = [0.3, 0.7, 0.2, 1] as const;

/** 章：紙が敷かれるあいだ、そのまま下で待つ。戻るときも、紙の下に、先に置いておく */
export const CHAPTERS_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: LAY_MS / 1000 } }),
};
/** 専用ページ：敷かれた紙に、上から字が現れる。去るときは、すぐに紙へ吸われる */
export const PAPER_CUT: PageCut = {
  from: { clipPath: 'inset(0px 0px calc(100% - 0vh) 0px)', opacity: 1 },
  rest: () => ({ clipPath: 'inset(0px 0px calc(100% - 118vh) 0px)', opacity: 1, transition: { duration: 0.8, ease: SOFT }, transitionEnd: { clipPath: 'none' } }),
  gone: () => ({ opacity: 0, transition: { duration: 0.14 } }),
};

/** ページが替わるたびに、紙を敷き、戻ったら巻き取る。画面には何も出さない（紙は lib/ghost/leafing が作る） */
export const GhostTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page), way = useRef<'screen' | 'roll'>('roll');
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    if (calm || old === page || old.kind === page.kind) return;
    let timer = 0, raf = 0;
    if (page.kind !== 'main') {
      if (old.kind !== 'main') return;
      way.current = page.kind === 'spec-detail' ? 'screen' : 'roll';
      leafing.lay(way.current);
      timer = window.setTimeout(() => leafing.clear(), LAY_MS + 1000);
      return () => clearTimeout(timer);
    }
    leafing.laid('roll');
    // 章が紙の下に戻り、前に見ていた所まで送られたら、巻き取る
    const since = performance.now();
    const wait = () => {
      if (!document.querySelector('.world-ghost > main') && performance.now() - since < 1500) raf = requestAnimationFrame(wait);
      else timer = window.setTimeout(() => leafing.lift(way.current), 90);
    };
    raf = requestAnimationFrame(wait);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [page]);
  useLayoutEffect(() => () => leafing.clear(), []);
  return null;
};
