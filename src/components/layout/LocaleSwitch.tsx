import type { FC } from 'react';
import { motion } from 'motion/react';
import type { Locale } from '../../content/interface-copy';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { soundFX } from '../../lib/sound';

const LOCALES: Locale[] = ['ja', 'zh', 'en'];
/** 次に替わる言語の読み上げ用。その言葉がわかる人に伝わるよう、それぞれの言語で書く */
const NAMES: Record<Locale, string> = { ja: '日本語', zh: '中文', en: 'English' };

/** 言語の切り替え。スマホでは、章のアイコンに場所を譲るため、いまの言語だけを出して、押すたびに次の言語へ替える */
export const LocaleSwitch: FC<{ locale: Locale; onChange: (locale: Locale) => void }> = ({ locale, onChange }) => {
  const next = LOCALES[(LOCALES.indexOf(locale) + 1) % LOCALES.length];
  const change = (chosen: Locale) => {
    if (chosen === locale) return;
    soundFX.playBlip(600);
    onChange(chosen);
  };
  return (
    <>
      <motion.button
        type="button"
        whileTap={{ scale: 0.86 }}
        onClick={() => change(next)}
        aria-label={`${locale.toUpperCase()} → ${NAMES[next]}`}
        className="sm:hidden w-8 h-8 shrink-0 flex items-center justify-center overflow-hidden border border-[var(--c-rule)] bg-white/60 dark:bg-[var(--c-surface)] text-[11px] font-mono uppercase text-[var(--c-ink)] cursor-pointer"
      >
        {/* 押すたびに、次の言語が下から入れ替わる */}
        <motion.span key={locale} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}>
          {locale}
        </motion.span>
      </motion.button>

      {/* 選択中の黒い札は、押した言語へ滑って移る（layoutId で同じ札として動かす）。
          本文の文字はぼかさずにすぐ入れ替える（ぼかすと切り替えが待たされて重く感じるため） */}
      <div className="hidden sm:grid grid-cols-3 h-8 border border-[var(--c-rule)] bg-white/60 dark:bg-[var(--c-surface)]">
        {LOCALES.map((loc) => {
          const active = locale === loc;
          return (
            <motion.button
              key={loc}
              type="button"
              aria-pressed={active}
              whileTap={{ scale: 0.86 }}
              onClick={() => change(loc)}
              className={`relative w-8 h-full flex items-center justify-center text-[11px] font-mono uppercase transition-colors duration-300 cursor-pointer ${
                active ? 'text-[var(--c-bg)] font-medium' : 'text-[var(--c-ink-2)] hover:text-[var(--c-ink)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="locale-pill"
                  className="absolute inset-0 bg-[var(--c-ink)]"
                  transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                />
              )}
              <motion.span
                className="relative"
                animate={active ? { y: [3, 0], opacity: [0.4, 1] } : { y: 0, opacity: 1 }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              >
                {loc}
              </motion.span>
            </motion.button>
          );
        })}
      </div>
    </>
  );
};
