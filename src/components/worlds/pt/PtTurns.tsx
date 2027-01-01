import { useEffect, useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { gate, ready, SHUT_MS } from '../../../lib/pt/cover';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、戸が閉まりきるまで、そのまま待つ */
export const GATE_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、うさぎの戸が閉まって、また開く。開いた先は、次のページ */
export const PtTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page); useEffect(() => { const wait = window.setTimeout(ready, 2500); return () => clearTimeout(wait); }, []); // 戸の絵は、着いて落ち着いてから、読みこんでおく
  useLayoutEffect(() => {
    const old = before.current; before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    gate.shut(); const wait = window.setTimeout(gate.open, SHUT_MS + 180);
    return () => { clearTimeout(wait); gate.drop(); };
  }, [page]);
  return null;
};
