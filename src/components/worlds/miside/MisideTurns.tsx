import { useLayoutEffect, useRef, type FC } from 'react';
import { curtain, SHUT_MS } from '../../../lib/miside/cover';
import type { Page } from '../../../lib/navigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、カーテンが閉まりきるまで、そのまま待つ */
export const CURTAIN_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、部屋のカーテンが左右から閉まって、向こうで替わってから、また開く */
export const MisideTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    curtain.shut();
    const timer = window.setTimeout(curtain.open, SHUT_MS + 210);
    return () => { clearTimeout(timer); curtain.drop(); };
  }, [page]);
  return null;
};
