import type { FC, ReactNode } from 'react';

/** 題名：乾いた筆の一筆の上に、欠けのある彫り文字。筆は、章が見えてくるのに合わせて、左から右へ引かれる */
export const Brushed: FC<{ as?: 'h2' | 'h3' | 'p'; children: ReactNode; className?: string }> = ({ as: Tag = 'h2', children, className = '' }) => (
  <Tag className={`ze-title ${className}`}><span>{children}</span></Tag>
);
