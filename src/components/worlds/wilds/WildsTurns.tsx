import { useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { SHUT_MS, stampede } from '../../../lib/wilds/stampede';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、群れと砂ぼこりが画面をふさぎきるまで、向こう側でそのまま待つ */
export const HERD_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、長毛の群れが、こちらへ駆けてくる（絵は lib/wilds/stampede が動かす） */
export const WildsTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    stampede.shut(page.kind === 'main');
    const timer = window.setTimeout(stampede.open, SHUT_MS + 210);
    return () => { clearTimeout(timer); stampede.drop(); };
  }, [page]);
  return null;
};
