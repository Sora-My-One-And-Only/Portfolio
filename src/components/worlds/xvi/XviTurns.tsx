import { useEffect, useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { shatter, SHUT_MS } from '../../../lib/xvi/shatter';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、結晶が覆いきるまで、下でそのまま待つ */
export const SHATTER_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};

/** ページが替わるたびに、押した所から結晶を育てて覆い、次のページが入ったら砕く（絵は lib/xvi/shatter が描く） */
export const XviTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useEffect(() => shatter.ready(), []);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    shatter.shut();
    const timer = window.setTimeout(shatter.open, SHUT_MS + 150);
    return () => { clearTimeout(timer); shatter.drop(); };
  }, [page]);
  return null;
};
