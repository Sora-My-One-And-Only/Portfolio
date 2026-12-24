import type { FC } from 'react';
import { Box, Cake, CircleDot, Droplets, MoveUpRight, Zap } from 'lucide-react';
import { SECTIONS } from '../../../lib/navigation';

/** 試験室の入口の札に並ぶ、危険の印。いまの部屋にあるものだけが、濃くなる */
const HAZARDS = [Box, MoveUpRight, CircleDot, Droplets, Zap, Cake];
const LIT = [[0, 1], [1, 2], [2, 3], [4], [5]];
/** 目盛りの数 */
const TICKS = 25;

/** 試験室の札：大きな番号・進み具合の目盛り・印。章の見出しになる */
export const PortalSign: FC<{ index: number; title: string; lead: string }> = ({ index, title, lead }) => {
  const total = SECTIONS.length;
  return (
    <header className="pt-sign">
      <p className="pt-sign-num" aria-hidden="true">{String(index).padStart(2, '0')}</p>
      <div className="pt-sign-bar" aria-hidden="true">
        <span>{String(index).padStart(2, '0')}/{String(total).padStart(2, '0')}</span>
        <div>{Array.from({ length: TICKS }, (_, i) => <i key={i} data-on={i < TICKS * index / total || undefined} />)}</div>
      </div>
      <div className="pt-sign-text">
        <h2>{title}</h2>
        <p>{lead}</p>
      </div>
      <div className="pt-sign-icons" aria-hidden="true">
        {HAZARDS.map((Icon, i) => <span key={i} data-on={LIT[index - 1]?.includes(i) || undefined}><Icon strokeWidth={1.7} /></span>)}
      </div>
    </header>
  );
};
