import { useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { paintCover, SHUT_MS } from '../../../lib/sifu/cover';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、筆が画面を塗りつぶすまで、向こう側でそのまま待つ */
export const PAINT_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、画面を塗りつぶして、ぬぐい取る（絵は lib/sifu/cover が動かす） */
export const SifuTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    paintCover.shut(page.kind === 'main');
    const timer = window.setTimeout(paintCover.open, SHUT_MS + 190);
    return () => { clearTimeout(timer); paintCover.drop(); };
  }, [page]);
  return null;
};
