import { useRef, type FC, type ReactNode } from 'react';
import { useInView } from 'motion/react';

/** 見出し：金の文字の下で、ひし形から左右へ、金の線が伸びる */
export const RiftTitle: FC<{ children: ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  return <h2 ref={ref} className="rf-title" data-seen={seen || undefined}>{children}</h2>;
};
