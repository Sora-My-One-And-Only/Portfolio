import { useEffect, useRef, type FC } from 'react';
import { watchAscent } from '../../lib/nightmare';

/** 断りきったあと、上へ戻るほど画面を染めていく赤。見た目は styles/omote-nightmare.css。active でなくなると、すぐ消える */
export const Crimson: FC<{ active: boolean; /** 断りきったときのスクロール位置 */ from: number }> = ({ active, from }) => {
  const shade = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active) return;
    return watchAscent(from, (red) => { if (shade.current) shade.current.style.opacity = red.toFixed(3); });
  }, [active, from]);
  return active && <div ref={shade} className="omote-crimson" aria-hidden="true" />;
};
