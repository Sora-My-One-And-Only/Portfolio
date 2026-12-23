import { SECTIONS, type Section } from '../../lib/navigation';
import { useState, type FC, type ReactNode } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react';
import { Sun, Moon } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { CONTACT_COPY } from '../../content/section-copy';
import { hasContact, SHOW_PLACEHOLDERS } from '../../content/personal';
import { soundFX } from '../../lib/sound';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { animateScrollTo } from '../../lib/smooth-scroll';
import { StudioMark } from '../common/StudioMark';
import { SettingsMenu } from './SettingsMenu';

/** 上端の読書ゲージのマス数 */
const TOTAL_BLOCKS = 36;

const LOCALES: Locale[] = ['ja', 'zh', 'en'];

export interface SiteHeaderProps {
  /** 表紙では隠し、2 画面目から出す（専用ページでは常に出す） */
  visible: boolean;
  /** いま強調する章の id。トップページ以外では null */
  currentSection: string | null;
  locale: Locale;
  darkMode: boolean;
  onLogoClick: () => void;
  onNavigate: (sectionId: Section) => void;
  onLocaleChange: (locale: Locale) => void;
  onToggleTheme?: () => void;
  /** ロゴの横の名前（表版では伏せ字にする） */
  brand?: string;
  /** 章へのリンクの文字を包む（表版で、故障して別の名前に変わる） */
  renderNavLabel?: (id: Section, label: string) => ReactNode;
  /** 昼夜の切り替えと設定の代わりに置く部品（表版用） */
  tools?: ReactNode;
}

/**
 * 上端に固定するヘッダー：読書ゲージ＋[ロゴ | 章へのリンク | 言語・昼夜・設定]
 */
export const SiteHeader: FC<SiteHeaderProps> = ({
  visible,
  currentSection,
  locale,
  darkMode,
  onLogoClick,
  onNavigate,
  onLocaleChange,
  onToggleTheme = () => {},
  brand = 'Sora',
  renderNavLabel,
  tools,
}) => {
  const c = EDITORIAL_COPY[locale];

  // 読み進めた割合（0〜100）はヘッダーの中だけで持つ。App で持つとスクロールのたびにページ全体を描き直してしまうため
  const { scrollYProgress } = useScroll();
  const [scrollPct, setScrollPct] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const next = Math.round(Math.max(0, Math.min(1, latest)) * 100);
    setScrollPct((prev) => (prev === next ? prev : next));
  });
  const filledBlocks = Math.round((scrollPct / 100) * TOTAL_BLOCKS);

  const navItems = SECTIONS
    .filter(id => id !== 'contact' || hasContact || SHOW_PLACEHOLDERS)
    .map((id, index) => ({
      id,
      label: id === 'contact' ? CONTACT_COPY[locale].title : c.nav[id],
      num: String(index + 1).padStart(2, '0'),
    }));

  // ゲージのマスをクリックすると、その割合の位置まで流れるように移動する
  const handleGaugeSeek = (blockIndex: number) => {
    soundFX.playBlip(520 + blockIndex * 8);
    const ratio = blockIndex / (TOTAL_BLOCKS - 1);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll > 0) {
      animateScrollTo(ratio * maxScroll, 880);
    }
  };

  return (
    <motion.div
      initial={false}
      animate={{
        y: visible ? '0%' : '-110%',
        opacity: visible ? 1 : 0,
      }}
      transition={{
        type: 'spring',
        stiffness: 180,
        damping: 24,
        mass: 0.65,
      }}
      className={`fixed top-0 left-0 right-0 z-50 will-change-transform ${
        visible ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* 読書ゲージ */}
      <div
        role="progressbar"
        aria-valuenow={scrollPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Archive Reading Progress"
        className="h-2.5 bg-[var(--c-inset)]/95 border-b border-[var(--c-rule)] px-4 flex items-center gap-3 select-none"
      >
        <span className="hidden sm:inline-block text-[9px] font-mono tracking-[0.2em] text-[var(--c-ink-3)] shrink-0">
          {scrollPct >= 99 ? 'END OF VOLUME' : 'ARCHIVE FOLIO'}
        </span>

        <div className="flex-1 h-1 flex items-center gap-[2px]">
          {Array.from({ length: TOTAL_BLOCKS }).map((_, idx) => {
            const isFilled = idx < filledBlocks;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleGaugeSeek(idx)}
                title={`Page ${Math.round((idx / (TOTAL_BLOCKS - 1)) * 100)}%`}
                className={`flex-1 h-full transition-colors duration-75 cursor-pointer ${
                  isFilled
                    ? 'bg-[var(--c-accent)]'
                    : 'bg-[#D8D5CC] dark:bg-[var(--c-rule)] hover:bg-[var(--c-accent)]/50'
                }`}
              />
            );
          })}
        </div>

        <span className="text-[9px] font-mono tabular-nums tracking-wider text-[var(--c-ink-2)] shrink-0">
          P.{String(scrollPct).padStart(3, '0')}
        </span>
      </div>

      {/* ヘッダー本体：左にロゴ、中央に章へのリンク、右に切り替え */}
      <header className="border-b border-[var(--c-rule)] bg-[var(--c-bg)]/94 backdrop-blur-md">
        <div className="w-full px-6 sm:px-10 lg:px-14 xl:px-20 h-16 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* 左：ロゴ */}
          <div className="justify-self-start flex items-center">
            <button
              type="button"
              onClick={() => {
                soundFX.playBlip(520);
                onLogoClick();
              }}
              className="inline-flex items-center gap-3 text-left cursor-pointer group whitespace-nowrap"
            >
              <StudioMark
                className="w-12 h-12 shrink-0 text-[var(--c-ink)] transition-transform duration-300 group-hover:rotate-[-6deg]"
              />
              {/* 表版は右側の部品が広いので、スマホでは名前を省いて重なりを防ぐ */}
              <span className={`font-logo text-xl sm:text-[22px] font-semibold tracking-[0.04em] leading-none text-[var(--c-ink)] ${tools ? 'hidden sm:inline' : ''}`}>
                {brand}
              </span>
            </button>
          </div>

          {/* 中央：章へのリンク（言語が変わっても幅が変わらないよう、最小幅を固定） */}
          <nav className="hidden lg:flex items-center justify-center gap-3 xl:gap-6 justify-self-center text-xs font-mono tracking-wider text-[var(--c-ink-2)]">
            {navItems.map((item) => {
              const isCurrent = currentSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`group relative h-10 min-w-[82px] xl:min-w-[94px] px-1.5 inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    isCurrent
                      ? 'text-[var(--c-ink)] font-medium'
                      : 'hover:text-[var(--c-ink)]'
                  }`}
                >
                  <span
                    className={`text-[10px] text-[var(--c-accent)] transition-opacity shrink-0 ${
                      isCurrent ? 'opacity-100' : 'opacity-75 group-hover:opacity-100'
                    }`}
                  >
                    {item.num}.
                  </span>
                  <span>{renderNavLabel?.(item.id, item.label) ?? item.label}</span>

                  {isCurrent && (
                    <motion.span
                      layoutId="top-nav-active-underline"
                      transition={{
                        type: 'spring',
                        stiffness: 320,
                        damping: 30,
                        mass: 0.6,
                      }}
                      className="absolute left-2 right-2 bottom-1 h-[1.5px] bg-[var(--c-accent)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* 右側：言語・昼夜の切り替えと「設定」（サウンドと配色テーマ） */}
          <div className="justify-self-end flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* 言語の切り替え。選択中の黒い札は、押した言語へ滑って移る（layoutId で同じ札として動かす）。
                本文の文字はぼかさずにすぐ入れ替える（ぼかすと切り替えが待たされて重く感じるため） */}
            <div
              className="grid grid-cols-3 h-8 border border-[var(--c-rule)] bg-white/60 dark:bg-[var(--c-surface)]"
            >
              {LOCALES.map((loc) => {
                const active = locale === loc;
                return (
                  <motion.button
                    key={loc}
                    type="button"
                    aria-pressed={active}
                    whileTap={{ scale: 0.86 }}
                    onClick={() => {
                      if (active) return;
                      soundFX.playBlip(600);
                      onLocaleChange(loc);
                    }}
                    className={`relative w-7 sm:w-8 h-full flex items-center justify-center text-[11px] font-mono uppercase transition-colors duration-300 cursor-pointer ${
                      active
                        ? 'text-[var(--c-bg)] font-medium'
                        : 'text-[var(--c-ink-2)] hover:text-[var(--c-ink)]'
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

            {tools ?? <>
            {/* 昼夜の切り替え */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle Light/Dark Theme"
              title="Switch Day Print / Night Archive Edition"
              className="w-8 h-8 flex items-center justify-center border border-[var(--c-rule)] hover:border-[var(--c-ink)] text-[var(--c-ink)] transition-colors cursor-pointer overflow-hidden shrink-0"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={darkMode ? 'dark-icon' : 'light-icon'}
                  initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                >
                  {darkMode ? <Sun className="w-3.5 h-3.5 text-[var(--c-accent)]" /> : <Moon className="w-3.5 h-3.5" />}
                </motion.div>
              </AnimatePresence>
            </button>

            <SettingsMenu
              locale={locale}
              darkMode={darkMode}
              onToggleTheme={onToggleTheme}
            />
            </>}
          </div>
        </div>
      </header>
    </motion.div>
  );
};
