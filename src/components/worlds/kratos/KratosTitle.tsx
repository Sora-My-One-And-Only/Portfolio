import { useRef, type FC, type ReactNode } from 'react';
import { useInView } from 'motion/react';

/** 壁に刻んだ題名。上のルーンが順に光ってから、金を流しこむように、文字が左から現れる */
export const KratosTitle: FC<{ runes: string; children: ReactNode }> = ({ runes, children }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  return (
    <h2 ref={ref} className="kr-title" data-seen={seen || undefined}>
      <i aria-hidden="true">{[...runes].map((rune, i) => <b key={i} style={{ transitionDelay: `${i * 90}ms` }}>{rune}</b>)}</i>
      <span>{children}</span>
    </h2>
  );
};
