import { useEffect, useRef, type CSSProperties, type FC, type ReactNode } from 'react';
import { touch, type Egg } from '../../../lib/scarlet/link';
import { watchView } from '../../../lib/in-view';
import { Spot } from '../Spot';

/** 画面に入ったら、60 度の切れ目が真ん中から左右へ裂けて、中身が見える */
export const Torn: FC<{ className?: string; wait?: number; children: ReactNode }> = ({ className = '', wait = 0, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const one = ref.current!, watch = watchView(entry => { if (entry.isIntersecting) { one.setAttribute('data-in', ''); watch.disconnect(); } }, { rootMargin: '0px 0px -16% 0px' });
    watch.observe(one);
    return () => watch.disconnect();
  }, []);
  return <div ref={ref} className={`sc-torn ${className}`} style={{ '--wait': `${wait}ms` } as CSSProperties}>{children}</div>;
};

/** 60 度の線で切れて、上下に少しずれた題名。切れ目を、赤い線が通る */
export const CutTitle: FC<{ children: string }> = ({ children }) => <h2 className="sc-title"><span className="sr-only">{children}</span><b aria-hidden="true">{children}</b><b aria-hidden="true">{children}</b><i aria-hidden="true" /></h2>;

/** 線を挿す所。live：いま、つながっているか */
export const Socket: FC<{ rope: string; live?: boolean; className?: string }> = ({ rope, live = false, className = '' }) => <i className={`sc-socket ${className}`} data-socket={rope} data-live={live || undefined} aria-hidden="true" />;

export const ScarletSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="sc-spot" touch={touch} />;
