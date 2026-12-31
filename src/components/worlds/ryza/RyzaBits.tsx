import { useEffect, useRef, type CSSProperties, type FC, type ReactNode } from 'react';
import { touch, type Egg } from '../../../lib/ryza/link';
import { watchView } from '../../../lib/in-view';
import { Spot } from '../Spot';

/** 画面に入ったら、乾いた筆を 5 回走らせて、中身を塗り出す */
export const Brushed: FC<{ className?: string; wait?: number; children: ReactNode }> = ({ className = '', wait = 0, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const one = ref.current!, watch = watchView(entry => { if (entry.isIntersecting) { one.setAttribute('data-in', ''); watch.disconnect(); } }, { rootMargin: '0px 0px -14% 0px' });
    watch.observe(one);
    return () => watch.disconnect();
  }, []);
  return <div ref={ref} onAnimationEnd={event => { if (event.target === event.currentTarget) event.currentTarget.setAttribute('data-done', ''); }} className={`rz-brushed ${className}`} style={{ '--wait': `${wait}ms` } as CSSProperties}>{children}</div>;
};

/** 藍から水色へ移る題名と、その下を走る金の飾り線 */
export const InkTitle: FC<{ children: string }> = ({ children }) => <h2 className="rz-title"><span>{children}</span></h2>;

export const RyzaSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="rz-spot" touch={touch} />;
