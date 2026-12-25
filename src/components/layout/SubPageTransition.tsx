import { useEffect, type FC, type ReactNode } from 'react';
import { motion, type TargetAndTransition } from 'motion/react';
import { EASE_OUT_EXPO } from '../../lib/motion';

/** ページの入れ替わり方：現れる前の形・現れきった形・去るときの形。関数にすると、動き出す瞬間に決まる */
export interface PageCut { from: TargetAndTransition; rest: () => TargetAndTransition; gone: () => TargetAndTransition }

/** いつものサイトの、すっと浮かんで消える動き */
const EASE = { duration: 0.45, ease: EASE_OUT_EXPO };
export const PLAIN_CUT: PageCut = {
  from: { opacity: 0, y: 24 },
  rest: () => ({ opacity: 1, y: 0, transition: EASE }),
  gone: () => ({ opacity: 0, y: -16, transition: EASE }),
};

/**
 * 専用ページ（作品一覧・作品詳細・自己紹介・ゲーム分析）の出入りのアニメーション。
 * App の <AnimatePresence> の直下に、ページごとに別の key を付けて置く。
 * resume は、戻ってきたページで、前に見ていた所（px）。どのページも、開くと自分で先頭へ戻すので、そのあとに送り直す（親の効果は、子のあとに動く）。
 */
export const SubPageTransition: FC<{ cut?: PageCut; resume?: number; children: ReactNode }> = ({ cut = PLAIN_CUT, resume = 0, children }) => {
  useEffect(() => { if (resume) window.scrollTo({ top: resume, behavior: 'instant' }); }, [resume]);
  return (
    <motion.div
      variants={{ from: cut.from, rest: cut.rest, gone: cut.gone }}
      initial="from"
      animate="rest"
      exit="gone"
      className="relative z-10 pt-16 will-change-transform"
    >
      {children}
    </motion.div>
  );
};
