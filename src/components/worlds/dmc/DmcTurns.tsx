import { useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { blackPlate, SHUT_MS } from '../../../lib/dmc/cover';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、黒い板が画面をふさぐまで、向こう側でそのまま待つ */
export const BLADE_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、太刀筋を黒く広げて画面をふさぎ、もう一度、切り払う（絵は lib/dmc/cover が動かす） */
export const DmcTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    blackPlate.shut(page.kind === 'main');
    const timer = window.setTimeout(blackPlate.open, SHUT_MS + 190);
    return () => { clearTimeout(timer); blackPlate.drop(); };
  }, [page]);
  return null;
};
