import { useRef, type FC } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

/**
 * 走査で現れる図版。はじめは走査線だけの立体映像で、スクロールに合わせて、光の帯が下から上へ通ったところから実物の絵になる。
 * 動きを減らす設定の人には、はじめから絵を見せる（styles/world-strand-sections.css）
 */
export const StrandPlate: FC<{ image: string; focus: string; onOpen: () => void }> = ({ image, focus, onOpen }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'center 0.52'] });
  const seen = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const left = useTransform(seen, value => `${((1 - Math.min(1, Math.max(0, value))) * 100).toFixed(2)}%`);
  return (
    <motion.button ref={ref} type="button" className="st-plate" onClick={onOpen} tabIndex={-1} aria-hidden="true" style={{ '--left': left } as Record<string, unknown>}>
      <img src={image} alt="" loading="lazy" className="st-plate-holo" style={{ objectPosition: focus }} />
      <img src={image} alt="" loading="lazy" className="st-plate-real" style={{ objectPosition: focus }} />
      <i />
    </motion.button>
  );
};
