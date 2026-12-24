import type { FC } from 'react';

/** 章の見出し：黄色い札に黒い題名 */
export const CyberHead: FC<{ title: string; lead: string }> = ({ title, lead }) => (
  <header className="cy-head">
    <h2><span>{title}</span></h2>
    <p>{lead}</p>
  </header>
);
