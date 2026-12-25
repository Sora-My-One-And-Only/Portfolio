import { useRef, type FC } from 'react';
import { useInView } from 'motion/react';
import type { Piece } from '../../../lib/scene/kratos-pieces';
import { Relief } from './Relief';

/** 章の境目で、大蛇の胴を壁に留める円い盾。次の章が近づくと、刻んだ文字が灯る */
export const Boss: FC<{ rune: Extract<Piece, `rune-${string}`> }> = ({ rune }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const near = useInView(ref, { margin: '0px 0px -22% 0px' });
  return <span ref={ref} className="kr-boss" aria-hidden="true"><Relief piece="boss" over /><Relief piece={rune} over lit={near} /></span>;
};
