import { useEffect, useLayoutEffect, useRef, type FC } from 'react';
import type { PageCut } from '../../layout/SubPageTransition';
import type { Page } from '../../../lib/navigation';
import { doors, SHUT_MS } from '../../../lib/zelda/doors';

/** 去るページは、扉が閉じるまで、下でそのまま待つ */
export const DOOR_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};

/** ページが替わるたびに、石の扉を閉じ、次のページが入ったら開ける（絵は lib/zelda/doors が作る） */
export const ZeldaTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page);
  useEffect(() => { const timer = window.setTimeout(doors.ready, 5200); return () => clearTimeout(timer); }, []);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    doors.shut();
    const timer = window.setTimeout(doors.open, SHUT_MS + 170);
    return () => { clearTimeout(timer); doors.drop(); };
  }, [page]);
  return null;
};
