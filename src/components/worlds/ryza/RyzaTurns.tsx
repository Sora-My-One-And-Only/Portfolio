import { useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { SHUT_MS, whirl } from '../../../lib/ryza/whirl';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、渦がふさぎきるまで、下でそのまま待つ */
export const WHIRL_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};

/** ページが替わるたびに、画面をかき混ぜる（絵は lib/ryza/whirl が描く） */
export const RyzaTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    whirl.shut(page.kind === 'main');
    const timer = window.setTimeout(whirl.open, SHUT_MS + 170);
    return () => { clearTimeout(timer); whirl.drop(); };
  }, [page]);
  return null;
};
