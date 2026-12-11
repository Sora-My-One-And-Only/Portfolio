import type { FC } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../content/game-analysis';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { AnalysisListRow } from './AnalysisListRow';

/** トップページに載せる記事の数。残りは専用ページの「記事一覧」で読める */
const HOME_LIMIT = 10;

/**
 * トップページの「ゲーム分析・研究」章 (`#analysis`)
 */
export const GameAnalysisSection: FC<{
  locale: Locale;
  onOpen: (analysisId?: string) => void;
}> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  const shown = GAME_ANALYSES.slice(0, HOME_LIMIT);

  return (
    <section
      id="analysis"
      className="section-lazy py-28 lg:py-40 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)]"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-12">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 pb-8 rule-bottom"
        >
          <div className="min-w-0 max-w-3xl">
            <div className="text-xs font-mono tracking-[0.24em] text-[var(--c-accent)] dark:text-[var(--c-accent)] mb-4 editorial-callout-line">
              {t.chapter}
            </div>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.12]">
              {t.title}
            </h2>
            <p className="mt-5 text-base sm:text-lg text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed">
              {t.lead}
            </p>
          </div>

          <ReadAllButton label={t.readAll} total={GAME_ANALYSES.length} onClick={() => onOpen()} />
        </motion.div>

        <div className="divide-y divide-[var(--c-rule)] dark:divide-[var(--c-rule)] border-b border-[var(--c-rule)] dark:border-[var(--c-rule)]">
          {shown.map((g, idx) => (
            <AnalysisListRow
              key={g.id}
              article={g}
              index={idx}
              locale={locale}
              onSelect={onOpen}
              headingLevel="h3"
              reveal
            />
          ))}
        </div>

        {/* 載せきれなかった記事があるときは、一覧の下にも入口を置く */}
        {GAME_ANALYSES.length > shown.length && (
          <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs font-mono tracking-wider text-[var(--c-ink-3)]">
              {t.moreNote(GAME_ANALYSES.length - shown.length)}
            </p>
            <ReadAllButton label={t.readAll} total={GAME_ANALYSES.length} onClick={() => onOpen()} />
          </div>
        )}
      </div>
    </section>
  );
};

const ReadAllButton: FC<{ label: string; total: number; onClick: () => void }> = ({ label, total, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center justify-between gap-2.5 h-11 min-w-[220px] px-5 text-xs font-mono tracking-wider btn-3d-secondary self-start sm:self-auto cursor-pointer shrink-0 whitespace-nowrap"
  >
    <span>
      {label}
      <span className="ml-2 tabular-nums text-[var(--c-ink-3)]">{total}</span>
    </span>
    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
  </button>
);
