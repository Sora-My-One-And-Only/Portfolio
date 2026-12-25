import { useEffect, useRef, useState, type FC } from 'react';
import type { Navigation } from '../../../hooks/useNavigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 霧が画面を覆いきるまでの長さ（秒）。この間、いまのページは見えたままで、霧の裏で次のページに替わる */
const COVERS = 0.46;

/** ページの入れ替わり。動くのは霧（RingMist）だけで、ページそのものは、霧の裏で入れ替わる */
export const RING_CUT: PageCut = {
  from: { opacity: 0 },
  rest: () => ({ opacity: 1, transition: { duration: 0.01 } }),
  gone: () => ({ opacity: 0, transition: { duration: 0.01, delay: COVERS } }),
};

/** 専用ページを開くたびに、強敵の間の入口をくぐるように、金色の霧が下から満ちて、上へ抜けていく */
export const RingMist: FC<{ page: Navigation['page'] }> = ({ page }) => {
  const shown = useRef(page);
  const [times, setTimes] = useState(0);
  useEffect(() => {
    if (shown.current === page) return;
    shown.current = page;
    setTimes(count => count + 1);
  }, [page]);
  if (!times) return null;
  return <div key={times} className="rg-mist" aria-hidden="true"><i /><i /></div>;
};
