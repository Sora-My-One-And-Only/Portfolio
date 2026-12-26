import { useLayoutEffect, useRef, type FC } from 'react';
import { SHUT_MS, sweep } from '../../../lib/arc/sweep';
import type { Page } from '../../../lib/navigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、色帯の面がふさぎきるまで、下でそのまま待つ */
export const SWEEP_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};

/** ページが替わるたびに、色帯を先頭にした面を渡らせ、次のページが入ったら、そのまま通りすぎさせる（絵は lib/arc/sweep が描く） */
export const ArcTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    sweep.shut(page.kind === 'main');
    const timer = window.setTimeout(sweep.open, SHUT_MS + 170);
    return () => { clearTimeout(timer); sweep.drop(); };
  }, [page]);
  return null;
};
