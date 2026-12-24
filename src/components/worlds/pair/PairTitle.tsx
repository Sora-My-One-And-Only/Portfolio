import { useRef, type FC } from 'react';
import { useInView } from 'motion/react';

/** 見出し：左半分と右半分が、上と下から別々に来て、真ん中でぴたりと合う。半分ずつ、布の色が違う */
export const PairTitle: FC<{ children: string }> = ({ children }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  return (
    <h2 ref={ref} className="pr-title" data-seen={seen || undefined}>
      <span>{children}</span><span aria-hidden="true">{children}</span>
    </h2>
  );
};
