import type { FC, ReactNode } from 'react';
import { motion } from 'motion/react';
import { EASE_OUT_EXPO } from '../../lib/motion';

/**
 * 専用ページ（作品一覧・作品詳細・自己紹介・ゲーム分析）の出入りのアニメーション。
 * App の <AnimatePresence> の直下に、ページごとに別の key を付けて置く。
 */
export const SubPageTransition: FC<{ children: ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -16 }}
    transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
    className="relative z-10 pt-16 will-change-transform"
  >
    {children}
  </motion.div>
);
