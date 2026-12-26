import { useLayoutEffect, useRef, type FC } from 'react';
import { doors, SHUT_MS } from '../../../lib/gta6/doors';
import type { Page } from '../../../lib/navigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、板がしまりきるまで、下でそのまま待つ */
export const DOORS_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、拼貼の板が、四方から滑りこんで、しまる（絵は lib/gta6/doors が動かす） */
export const Gta6Turns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    doors.shut(page.kind === 'main');
    const timer = window.setTimeout(doors.open, SHUT_MS + 210);
    return () => { clearTimeout(timer); doors.drop(); };
  }, [page]);
  return null;
};
