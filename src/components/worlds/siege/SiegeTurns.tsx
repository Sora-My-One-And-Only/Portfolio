import { useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { boards, SHUT_MS } from '../../../lib/siege/boards';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、板が打ちつけられて、画面をふさぎきるまで、向こう側でそのまま待つ */
export const BOARD_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、板でふさいで、打ち破る（絵は lib/siege/boards が動かす） */
export const SiegeTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    boards.shut(page.kind === 'main');
    const timer = window.setTimeout(boards.open, SHUT_MS + 210);
    return () => { clearTimeout(timer); boards.drop(); };
  }, [page]);
  return null;
};
