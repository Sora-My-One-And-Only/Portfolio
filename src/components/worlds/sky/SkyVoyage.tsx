import { useLayoutEffect, useRef, type FC, type ReactNode } from 'react';
import { sail } from '../../../lib/voyage/course';

/** 章を横へ並べて、縦のスクロールで右へ渡っていく（狭い画面では、ふつうに縦へ流れる）。航路の上の小さな船も、一緒に動かす */
export const SkyVoyage: FC<{ children: ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => sail(ref.current!, at => document.querySelector<HTMLElement>('.sk-header')?.style.setProperty('--at', at.toFixed(4))), []);
  return <div ref={ref}>{children}</div>;
};

/** 章 1 つ分。外側はスクロールの長さを受け持ち、中の 1 枚だけが横へ流れる */
export const SkySheet: FC<{ id: string; className: string; children: ReactNode }> = ({ id, className, children }) => (
  <section id={id} className="sk-leg"><div className={`sk-sheet ${className}`}>{children}</div></section>
);
