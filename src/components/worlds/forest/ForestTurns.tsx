import { useEffect, useLayoutEffect, useRef, useState, type FC } from 'react';
import { leaf, ready, SHUT_MS } from '../../../lib/forest/cover';
import type { Page } from '../../../lib/navigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、葉っぱが窓をふさぎきるまで、そのまま待つ */
export const LEAF_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、窓が、1 枚の葉っぱになって、向こうのページで、ぽんと開く */
export const ForestTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page), /** 紙のうしろから、のぞいている物。窓がふさがってから替える */ [kind, setKind] = useState(page.kind); useEffect(() => { const wait = window.setTimeout(ready, 2500); return () => clearTimeout(wait); }, []); // 地の模様は、着いて落ち着いてから、読みこんでおく
  useLayoutEffect(() => {
    const old = before.current; before.current = page; const timer = window.setTimeout(() => setKind(page.kind), leaf.calm() ? 0 : SHUT_MS); const stop = () => clearTimeout(timer);
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return stop;
    leaf.shut(page.kind === 'main'); const wait = window.setTimeout(leaf.open, SHUT_MS + 210);
    return () => { stop(); clearTimeout(wait); leaf.drop(); };
  }, [page]);
  return <i className="fr-turns" hidden data-page={kind} />;
};
