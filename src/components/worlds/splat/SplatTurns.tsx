import { useEffect, useLayoutEffect, useRef, type FC } from 'react';
import type { Page } from '../../../lib/navigation';
import { flood, SHUT_MS } from '../../../lib/splat/cover';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、墨に覆われきるまで、そのまま待つ */
export const FLOOD_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** ページが替わるたびに、押した所から墨が広がって窓を覆い、向こうで替わってから、流れ落ちる */
export const SplatTurns: FC<{ page: Page }> = ({ page }) => {
  const before = useRef(page), pressed = useRef<{ at: [number, number]; when: number } | null>(null);
  useEffect(() => { const note = (event: PointerEvent) => { pressed.current = { at: [event.clientX, event.clientY], when: performance.now() }; }; addEventListener('pointerdown', note, true); return () => removeEventListener('pointerdown', note, true); }, []);
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    const press = pressed.current; flood.shut(press && performance.now() - press.when < 900 ? press.at : null);
    const timer = window.setTimeout(flood.open, SHUT_MS + 230);
    return () => { clearTimeout(timer); flood.drop(); };
  }, [page]);
  return null;
};
