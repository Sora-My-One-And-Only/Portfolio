import type { FC } from 'react';
import { ArrowRight, Lightbulb } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { IDEA_BOOK_COPY, IDEAS_NEWEST_FIRST } from '../../content/idea-book';
import { soundFX } from '../../lib/sound';

/**
 * アイデア帳への入口。作品の章と作品一覧の 2 か所で使う。
 * compact はボタン 1 つ分、そうでなければ説明付きの横長のカード。
 */
export const IdeaBookEntry: FC<{ locale: Locale; compact?: boolean; onOpen: () => void }> = ({
  locale,
  compact = false,
  onOpen,
}) => {
  const t = IDEA_BOOK_COPY[locale];

  if (compact) {
    return (
      <button
        type="button"
        onMouseEnter={() => soundFX.playBlip(620)}
        onClick={onOpen}
        className="inline-flex items-center justify-between gap-2.5 h-11 min-w-[220px] px-5 text-xs font-mono tracking-wider btn-3d-secondary cursor-pointer shrink-0 whitespace-nowrap"
      >
        <Lightbulb className="w-3.5 h-3.5 shrink-0" />
        <span>{t.entry}</span>
        <span className="tabular-nums opacity-60">{IDEAS_NEWEST_FIRST.length}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onMouseEnter={() => soundFX.playBlip(620)}
      onClick={onOpen}
      className="group w-full mt-12 p-6 card-3d-console flex items-center gap-5 text-left cursor-pointer"
    >
      <Lightbulb className="w-6 h-6 shrink-0 text-[var(--c-accent)]" />
      <div className="flex-1 min-w-0">
        <div className="font-editorial text-xl font-semibold tracking-tight">{t.entry}</div>
        <p className="mt-1 text-sm text-[var(--c-ink-2)]">{t.entryLead}</p>
      </div>
      <span className="text-xs font-mono tabular-nums text-[var(--c-ink-3)]">{t.count(IDEAS_NEWEST_FIRST.length)}</span>
      <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1" />
    </button>
  );
};
