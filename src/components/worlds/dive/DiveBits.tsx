import { useEffect, useRef, type CSSProperties, type FC, type ReactNode } from 'react';
import { touch, type Egg, type Way } from '../../../lib/dive/deck';
import { watchView } from '../../../lib/in-view';
import { Spot } from '../Spot';

/** 支援を呼ぶ、方向の並び。指すと、左から 1 つずつ灯る（飾り。打つ必要はない） */
export const Code: FC<{ of: Way[] }> = ({ of }) => <i className="dv-code" aria-hidden="true">{of.map((way, i) => <b key={i} data-way={way} style={{ '--n': i } as CSSProperties} />)}</i>;

/** 章の題名と、翼のような 3 本の速度線 */
export const DiveTitle: FC<{ children: ReactNode }> = ({ children }) => <h2 className="dv-title"><span>{children}</span><i aria-hidden="true"><b /><b /><b /></i></h2>;

/** 海報と海報の境目に貼る、注意の縞。傾きは、場面と同じ角度に、場面のほうがそろえる */
export const DiveTape: FC<{ n: number }> = ({ n }) => <i className="dv-tape" data-tape={n} aria-hidden="true" />;

/** 画面に入ったら、真上から落ちてきて、ぴたりと止まる */
export const Dropped: FC<{ className?: string; wait?: number; children: ReactNode }> = ({ className = '', wait = 0, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const one = ref.current!, watch = watchView(entry => { if (entry.isIntersecting) { one.setAttribute('data-in', ''); watch.disconnect(); } }, { rootMargin: '0px 0px -24% 0px' });
    watch.observe(one);
    return () => watch.disconnect();
  }, []);
  return <div ref={ref} className={`dv-drop ${className}`} style={{ '--wait': `${wait}ms` } as CSSProperties}>{children}</div>;
};

export const DiveSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="dv-spot" touch={touch} />;
