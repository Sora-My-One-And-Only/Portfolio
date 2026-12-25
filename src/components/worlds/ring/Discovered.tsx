import { useRef, type FC, type ReactNode } from 'react';
import { useInView } from 'motion/react';

/** 新しい土地に着いたときの、大きな題名。字の間が開きながら、光の中から浮かび、下に細い線が引かれる */
export const Discovered: FC<{ children: ReactNode; className?: string }> = ({ children, className = '' }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  return <h2 ref={ref} className={`rg-place ${className}`} data-seen={seen || undefined}><span>{children}</span></h2>;
};
