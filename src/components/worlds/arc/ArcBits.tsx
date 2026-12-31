import { useEffect, useRef, type CSSProperties, type FC, type ReactNode } from 'react';
import { touch, type Egg } from '../../../lib/arc/deck';
import { watchView } from '../../../lib/in-view';
import { Spot } from '../Spot';

/** 画面に入ったら、28 度の斜めの縁が左から右へ渡って、中身が現れる */
export const Slid: FC<{ className?: string; wait?: number; children: ReactNode }> = ({ className = '', wait = 0, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const one = ref.current!, watch = watchView(entry => { if (entry.isIntersecting) { one.setAttribute('data-in', ''); watch.disconnect(); } }, { rootMargin: '0px 0px -18% 0px' });
    watch.observe(one);
    return () => watch.disconnect();
  }, []);
  return <div ref={ref} className={`ar-slid ${className}`} style={{ '--wait': `${wait}ms` } as CSSProperties}>{children}</div>;
};

/** 傾いた 4 本の色の棒。飾りの印 */
export const Bars: FC = () => <i className="ar-bars" aria-hidden="true"><b /><b /><b /><b /></i>;

export const ArcSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="ar-spot" touch={touch} />;
