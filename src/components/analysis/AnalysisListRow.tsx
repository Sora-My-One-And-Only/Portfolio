import type { FC } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import type { GameAnalysis } from '../../content/game-analysis';
import { soundFX } from '../../lib/sound';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { assetUrl } from '../../lib/asset-url';
import { phrase } from '../../lib/phrase';

/**
 * 記事一覧の 1 行（番号・主視覚・ゲーム名・題名・要約）。
 * トップページの章と専用ページの目次で同じ見た目を使う。
 */
export const AnalysisListRow: FC<{
  article: GameAnalysis;
  /** 0 から数えた通し番号 */
  index: number;
  locale: Locale;
  onSelect: (id: string) => void;
  /** 題名の見出しレベル（トップページでは章の h2 の下なので h3） */
  headingLevel?: 'h2' | 'h3';
  /** 画面に入ったときに下からふわっと出す（トップページ用） */
  reveal?: boolean;
}> = ({ article: g, index, locale, onSelect, headingLevel = 'h2', reveal = false }) => {
  const Heading = headingLevel;
  const num = String(index + 1).padStart(2, '0');

  return (
    <motion.button
      type="button"
      {...(reveal && {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.7, delay: index * 0.04, ease: EASE_OUT_EXPO },
      })}
      onMouseEnter={() => soundFX.playBlip(560)}
      onClick={() => onSelect(g.id)}
      // 両わきの余白の分だけ、左右へ広がる行。button は w-full だけだと、右が 2rem 足りず、スマホで絵の右が空くので、「空いている幅いっぱい」より狭くしない（2 つは、ブラウザーごとの同じ書き方）
      className="group w-full min-w-[-webkit-fill-available] [min-width:-moz-available] text-left py-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-6 hover:bg-white/60 dark:hover:bg-[var(--c-surface)] px-4 -mx-4 transition-colors cursor-pointer"
    >
      <div className="hidden md:block w-7 shrink-0 text-xs font-mono text-[var(--c-accent)]">
        {num}
      </div>

      <div className="w-full md:w-[320px] lg:w-[380px] shrink-0 overflow-hidden border border-[var(--c-rule)] bg-black/15">
        <img
          src={assetUrl(g.cover)}
          alt={g.game[locale]}
          loading="lazy"
          className="w-full aspect-[1920/620] object-cover group-hover:scale-[1.03] transition-transform duration-500"
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 text-[11px] font-mono tracking-[0.14em] text-[var(--c-ink-3)]">
          <span className="md:hidden text-[var(--c-accent)]">{num}</span>
          <span className="truncate">{g.game[locale]}</span>
        </div>
        <Heading className="mt-1.5 font-editorial text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight leading-snug group-hover:text-[var(--c-accent)] transition-colors">
          {phrase(g.title[locale])}
        </Heading>
        <p className="mt-2 text-sm text-[var(--c-ink-2)] leading-relaxed line-clamp-3">
          {g.summary[locale]}
        </p>
      </div>

      <div className="hidden lg:flex shrink-0 pl-2">
        <ArrowRight className="w-4 h-4 text-[var(--c-ink-3)] group-hover:text-[var(--c-accent)] group-hover:translate-x-1 transition-all" />
      </div>
    </motion.button>
  );
};
