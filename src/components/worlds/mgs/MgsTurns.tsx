import { useLayoutEffect, useRef, type FC } from 'react';
import { lid, SHUT_MS } from '../../../lib/mgs/cover';
import type { Page } from '../../../lib/navigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、箱をかぶりきるまで、そのまま待つ */
export const BOX_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、見る人も箱をかぶる。専用ページは、その箱を切り開いた段ボールに書いてある。表紙へ戻ると、箱ごと持ち上がる */
export const MgsTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    lid.shut(page.kind !== 'main');
    const timer = window.setTimeout(lid.open, SHUT_MS + 230);
    return () => { clearTimeout(timer); lid.drop(); };
  }, [page]);
  return null;
};
