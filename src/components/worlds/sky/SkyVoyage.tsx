import { useLayoutEffect, useRef, type FC, type ReactNode } from 'react';
import { sail } from '../../../lib/voyage/course';

/** 章を横へ並べて、縦のスクロールで右へ渡っていく（狭い画面では、ふつうに縦へ流れる）。航路の上の小さな船も、一緒に動かす */
export const SkyVoyage: FC<{ children: ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  // --at を使うのは船だけ。メニュー全体には毎コマ継承させない。
  useLayoutEffect(() => sail(ref.current!, at => document.querySelector<HTMLElement>('.sk-little-ship')?.style.setProperty('--at', at.toFixed(4))), []);
  return <div ref={ref}>{children}</div>;
};

/** 章 1 つ分。外側はスクロールの長さを受け持ち、中の 1 枚だけが横へ流れる。eggs は、その章の景色に隠した物（SkyEggs.tsx）で、流れる 1 枚の外に置く */
export const SkySheet: FC<{ id: string; className: string; eggs?: ReactNode; children: ReactNode }> = ({ id, className, eggs, children }) => (
  <section id={id} className="sk-leg"><div className={`sk-sheet ${className}`}>{children}</div>{eggs}</section>
);
