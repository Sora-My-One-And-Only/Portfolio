import type { FC, ReactNode } from 'react';

/** 章の見出し：中継地点の番号と、細く大きな題名 */
export const StrandHead: FC<{ num: string; title: string; lead: string; children?: ReactNode }> = ({ num, title, lead, children }) => (
  <header className="st-head st-fog">
    <span className="st-head-num" aria-hidden="true">{num}</span>
    <h2>{title}</h2>
    <p>{lead}</p>
    {children}
  </header>
);
