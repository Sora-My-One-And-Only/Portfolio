import { useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { LOOK_MS, SHUT_MS, slit } from '../../../lib/scarlet/slit';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、黒い面がふさぎきるまで、下でそのまま待つ */
export const SLIT_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};

/** ページが替わるたびに、60 度の切れ目を閉じ、暗い中で目が開いて、また切れ目を開く（絵は lib/scarlet/slit が描く） */
export const ScarletTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    slit.shut(page.kind === 'main');
    const timer = window.setTimeout(slit.open, SHUT_MS + LOOK_MS - 70);
    return () => { clearTimeout(timer); slit.drop(); };
  }, [page]);
  return null;
};
