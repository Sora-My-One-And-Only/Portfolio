import { useEffect, useRef, useState, type FC } from 'react';
import type { Navigation } from '../../../hooks/useNavigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 扉が閉まりきるまでの長さ（秒）。この間、いまのページは見えたままで、閉まった裏で次のページに替わる */
const SHUT = 0.34;

/** ページの入れ替わり。動くのは扉（RiftGate）だけで、ページそのものは、扉の裏で入れ替わる */
export const RIFT_CUT: PageCut = {
  from: { opacity: 0 },
  rest: () => ({ opacity: 1, transition: { duration: 0.01 } }),
  gone: () => ({ opacity: 0, transition: { duration: 0.01, delay: SHUT } }),
};

/** 専用ページを開くたびに、左右から金の扉が閉じ、真ん中の輪が錠前のように回って、また開く */
export const RiftGate: FC<{ page: Navigation['page'] }> = ({ page }) => {
  const shown = useRef(page);
  const [turns, setTurns] = useState(0);
  useEffect(() => {
    if (shown.current === page) return;
    shown.current = page;
    setTurns(count => count + 1);
  }, [page]);
  if (!turns) return null;
  return <div key={turns} className="rf-gate" aria-hidden="true"><i /><i /></div>;
};
