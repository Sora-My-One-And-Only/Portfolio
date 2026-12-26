import { useLayoutEffect, useRef, type FC } from 'react';
import type { PageCut } from '../../layout/SubPageTransition';
import type { Page } from '../../../lib/navigation';
import { SHUT_MS, wipe } from '../../../lib/persona/wipe';

/** 去るページは、かけらが合わさるまで、下でそのまま待つ。次のページは、札の裏に、先に置いてある */
export const WIPE_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: SHUT_MS / 1000 } }),
};

/** ページが替わるたびに、紙のかけらを閉じ、次のページが入ったら、開く。画面には何も出さない（かけらは lib/persona/wipe が作る） */
export const PersonaTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    wipe.shut();
    const timer = window.setTimeout(wipe.open, SHUT_MS + 150);
    return () => { clearTimeout(timer); wipe.clear(); };
  }, [page]);
  return null;
};
