import { useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { branches, SHUT_MS } from '../../../lib/ori/cover';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、枝が画面を閉じきるまで、向こう側でそのまま待つ */
export const BRANCH_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、枝が四方から伸びて画面を閉じ、また引いていく（絵は lib/ori/cover が動かす） */
export const OriTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    branches.shut(page.kind === 'main');
    const timer = window.setTimeout(branches.open, SHUT_MS + 190);
    return () => { clearTimeout(timer); branches.drop(); };
  }, [page]);
  return null;
};
