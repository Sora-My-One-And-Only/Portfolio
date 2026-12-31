import { useEffect, useLayoutEffect, useRef, type FC } from 'react';
import { gulp, ready, SHUT_MS } from '../../../lib/kirby/cover';
import type { Page } from '../../../lib/navigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、口が窓をふさぎきるまで、そのまま待つ */
export const GULP_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、もちが、見る人ごと、ひと口で含んで、向こうのページで、口を開ける */
export const KirbyTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page); useEffect(() => { const wait = window.setTimeout(ready, 2500); return () => clearTimeout(wait); }, []); // 飛びつくもちの絵は、着いて落ち着いてから、読みこんでおく
  useLayoutEffect(() => {
    const old = before.current; before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    gulp.shut(page.kind === 'main'); const timer = window.setTimeout(gulp.open, SHUT_MS + 210);
    return () => { clearTimeout(timer); gulp.drop(); };
  }, [page]);
  return null;
};
