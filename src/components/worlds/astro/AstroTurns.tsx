import { useLayoutEffect, useRef, type FC } from 'react';
import type { PageCut } from '../../layout/SubPageTransition';
import { balloon, BLOW_MS } from '../../../lib/astro/balloon';
import { chapterOf, type Page } from '../../../lib/navigation';

/** 去るページは、風船が膨らみきるまで、下でそのまま待つ。次のページは、風船の下に、先に置いてある */
export const BALLOON_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: BLOW_MS / 1000 } }),
};

/** ページが替わるたびに、風船を膨らませ、次のページが入ったら、割る。画面には何も出さない（風船は lib/astro/balloon が作る） */
export const AstroTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（次の記事・ほかのタブ）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    balloon.blow(page.kind === 'main' ? 'page' : chapterOf(page));
    const timer = window.setTimeout(balloon.pop, BLOW_MS + 130);
    return () => { clearTimeout(timer); balloon.clear(); };
  }, [page]);
  return null;
};
