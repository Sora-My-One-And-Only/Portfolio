import { useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { flat, SHUT_MS } from '../../../lib/doctor/cover';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、画面が線までつぶれきるまで、向こう側でそのまま待つ */
export const FLAT_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、画面が 1 本の線までつぶれ、1 拍打って、また開く（絵は lib/doctor/cover が動かす） */
export const DoctorTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    flat.shut(page.kind === 'main');
    const timer = window.setTimeout(flat.open, SHUT_MS + 190);
    return () => { clearTimeout(timer); flat.drop(); };
  }, [page]);
  return null;
};
