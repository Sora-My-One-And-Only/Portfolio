import { useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { peek, SHUT_MS } from '../../../lib/walk/peek';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、友だちの顔が画面をふさぎきるまで、下でそのまま待つ */
export const PEEK_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};

/** ページが替わるたびに、友だちが、カメラの前へ顔を出す（絵は lib/walk/peek が動かす） */
export const WalkTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    peek.shut(page.kind === 'main');
    const timer = window.setTimeout(peek.open, SHUT_MS + 210);
    return () => { clearTimeout(timer); peek.drop(); };
  }, [page]);
  return null;
};
