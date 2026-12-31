import { useEffect, useLayoutEffect, useRef, type FC } from 'react';
import { slam, SHUT_MS } from '../../../lib/hifi/cover';
import { ticks } from '../../../lib/hifi/tick';
import type { Page } from '../../../lib/navigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、4 本の帯が打ちこまれて窓をふさぐまで、そのまま待つ */
export const SLAM_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、斜めの帯が 4 本、16 分音符で左右から打ちこまれ、向こうで替わってから、斜めに断ち切られて開く */
export const HifiTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useEffect(ticks, []);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    slam.shut();
    const timer = window.setTimeout(slam.open, SHUT_MS + 210);
    return () => { clearTimeout(timer); slam.drop(); };
  }, [page]);
  return null;
};
