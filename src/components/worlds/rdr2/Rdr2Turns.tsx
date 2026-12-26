import { useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { express, SHUT_MS } from '../../../lib/rdr2/express';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、列車が画面をふさぎきるまで、向こう側でそのまま待つ */
export const EXPRESS_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、目の前を貨物列車が駆けぬける（絵は lib/rdr2/express が動かす） */
export const Rdr2Turns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    express.shut(page.kind === 'main');
    const timer = window.setTimeout(express.open, SHUT_MS + 230);
    return () => { clearTimeout(timer); express.drop(); };
  }, [page]);
  return null;
};
