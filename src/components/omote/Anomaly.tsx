import type { FC, ReactNode } from 'react';

/** 章に紛れた「見覚えのない文字」。押せるようには見せず、読み上げにも出さない */
export const Anomaly: FC<{ children: ReactNode }> = ({ children }) => (
  <span className="omote-odd inline-flex align-baseline" aria-hidden="true">{children}</span>
);
