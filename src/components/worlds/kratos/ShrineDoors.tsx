import { useEffect, useRef, useState, type FC } from 'react';
import doors from '../../../assets/textures/kratos/doors.webp';
import type { Navigation } from '../../../hooks/useNavigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 扉が閉まりきるまでの長さ（秒）。この間、いまのページは見えたままで、扉の裏で次のページに替わる */
const SHUTS = 0.5;

/** ページの入れ替わり。動くのは扉（ShrineDoors）だけで、ページそのものは、扉の裏で入れ替わる */
export const KRATOS_CUT: PageCut = {
  from: { opacity: 0 },
  rest: () => ({ opacity: 1, transition: { duration: 0.01 } }),
  gone: () => ({ opacity: 0, transition: { duration: 0.01, delay: SHUTS } }),
};

/** 専用ページを開くたびに、社の両開きの扉が閉まり、重い音を立てて、また手前へ開く */
export const ShrineDoors: FC<{ page: Navigation['page'] }> = ({ page }) => {
  const shown = useRef(page);
  const [times, setTimes] = useState(0);
  // はじめて使うときに、絵が間に合わないことがないように、先に読んでおく
  useEffect(() => { new Image().src = doors; }, []);
  useEffect(() => {
    if (shown.current === page) return;
    shown.current = page;
    setTimes(count => count + 1);
  }, [page]);
  if (!times) return null;
  return <div key={times} className="kr-doors" aria-hidden="true">{[0, 1].map(i => <i key={i} style={{ backgroundImage: `url(${doors})` }} />)}</div>;
};
