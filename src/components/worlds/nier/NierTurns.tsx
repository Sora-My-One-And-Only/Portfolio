import { useLayoutEffect, useRef, type FC } from 'react';
import type { PageCut } from '../../layout/SubPageTransition';
import type { Page } from '../../../lib/navigation';
import { FILL_MS, swarm } from '../../../lib/nier/swarm';

/** 去るページは、方形におおわれるまで、下でそのまま待つ */
export const SWARM_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (FILL_MS + 40) / 1000 } }),
};

/** ページが替わるたびに、方形の群れで画面をおおい、次のページが入ったら退かせる（絵は lib/nier/swarm が作る） */
export const NierTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    swarm.fill();
    const timer = window.setTimeout(swarm.clear, FILL_MS + 150);
    return () => { clearTimeout(timer); swarm.drop(); };
  }, [page]);
  return null;
};
