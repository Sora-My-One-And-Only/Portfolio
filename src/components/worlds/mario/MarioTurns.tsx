import { useLayoutEffect, useRef, type FC } from 'react';
import { cap, SHUT_MS } from '../../../lib/mario/cover';
import type { Page } from '../../../lib/navigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、帽子がかぶさって真っ暗になるまで、そのまま待つ */
export const CAP_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、本物の帽子が、見る人の頭にかぶさり、向こうで替わってから、脱げて飛んでいく */
export const MarioTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current; before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    cap.shut(); const timer = window.setTimeout(cap.open, SHUT_MS + 210);
    return () => { clearTimeout(timer); cap.drop(); };
  }, [page]);
  return null;
};
