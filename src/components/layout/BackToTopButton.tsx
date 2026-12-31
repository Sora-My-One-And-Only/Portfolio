import type { FC } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { soundFX } from '../../lib/sound';

const LABEL: Record<Locale, { aria: string; title: string; text: string }> = {
  ja: { aria: '巻頭（トップ）へ戻る', title: '巻頭へ戻る (Back to Top)', text: 'TOP · 巻頭へ' },
  zh: { aria: '平滑返回设定集卷首', title: '返回顶部 (Back to Top)', text: 'TOP · 返回卷首' },
  en: { aria: 'Return to Top of Portfolio', title: 'Back to Top', text: 'BACK TO TOP' },
};

/** 表紙を過ぎると右下に出る「トップへ戻る」ボタン */
export const BackToTopButton: FC<{
  visible: boolean;
  locale: Locale;
  /** 矢印だけの小さな形。設定資料集のトップページで、ページ番号に重ならないように使う */
  compact?: boolean;
  onClick: () => void;
}> = ({ visible, locale, compact = false, onClick }) => {
  const label = LABEL[locale];

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="floating-back-to-top"
          type="button"
          initial={{ opacity: 0, y: 28, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.92 }}
          whileHover={{ y: -4, scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          transition={{
            type: 'spring',
            stiffness: 260,
            damping: 22,
            mass: 0.6,
          }}
          onMouseEnter={() => soundFX.playBlip(660)}
          onClick={() => {
            soundFX.playSelect();
            onClick();
          }}
          aria-label={label.aria}
          title={label.title}
          className={`fixed z-40 group flex items-center gap-2.5 ${compact ? 'bottom-4 right-2 w-10 h-10 justify-center' : 'bottom-6 right-6 sm:bottom-8 sm:right-8 px-4 py-3'} bg-[var(--c-ink)] text-[var(--c-bg)] border border-[var(--c-ink)] hover:bg-[var(--c-accent)] hover:border-[var(--c-accent)] dark:hover:bg-[var(--c-accent)] dark:hover:border-[var(--c-accent)] dark:hover:text-white shadow-lg cursor-pointer select-none`}
        >
          <ArrowUp className="w-4 h-4 text-[var(--c-accent)] group-hover:text-white transition-transform duration-200 group-hover:-translate-y-0.5" />
          {!compact && <span className="back-to-top-label text-xs font-mono tracking-[0.18em] whitespace-nowrap">{label.text}</span>}
        </motion.button>
      )}
    </AnimatePresence>
  );
};
