import { useLayoutEffect, useRef, type FC } from 'react';
import { hatch, SHUT_MS } from '../../../lib/dive/hatch';
import type { Page } from '../../../lib/navigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、舱板が落ちきるまで、下でそのまま待つ */
export const HATCH_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};

/** ページが替わるたびに、舱板を落として覆い、次のページが入ったら、また引き上げる（絵は lib/dive/hatch が描く） */
export const DiveTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    hatch.shut();
    const timer = window.setTimeout(hatch.open, SHUT_MS + 260);
    return () => { clearTimeout(timer); hatch.drop(); };
  }, [page]);
  return null;
};
