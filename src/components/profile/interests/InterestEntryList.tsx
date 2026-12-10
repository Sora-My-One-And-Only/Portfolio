import type { FC } from 'react';
import { Star } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import type { InterestEntry } from '../../../content/interest-details';

/** 5 段階の評価を星で表示する */
const Rating: FC<{ value: number }> = ({ value }) => (
  <span className="inline-flex gap-0.5" aria-label={`${value} / 5`}>
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`w-3 h-3 ${i < value ? 'fill-[var(--c-accent)] text-[var(--c-accent)]' : 'text-[var(--c-rule)]'}`}
      />
    ))}
  </span>
);

/**
 * 文字だけの一覧（ゲーム・アニメ・小説・映画）。ranked なら左に順位を出す。
 */
export const InterestEntryList: FC<{
  entries: InterestEntry[];
  locale: Locale;
  ranked: boolean;
  favoriteLabel: string;
}> = ({ entries, locale, ranked, favoriteLabel }) => (
  <ol className="border-t border-[var(--c-rule)]">
    {entries.map((entry, i) => (
      <li key={i} className="flex items-baseline gap-4 py-4 border-b border-[var(--c-rule)]">
        {ranked && (
          <span
            className={`w-7 shrink-0 text-right font-mono text-sm tabular-nums ${
              i < 3 ? 'text-[var(--c-accent)] font-semibold' : 'text-[var(--c-ink-3)]'
            }`}
          >
            {i + 1}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-medium">{entry.title[locale]}</span>
            {entry.favorite && (
              <span className="text-[10px] font-mono tracking-wider text-[var(--c-accent)]">★ {favoriteLabel}</span>
            )}
            {entry.meta && <span className="text-xs text-[var(--c-ink-3)]">{entry.meta[locale]}</span>}
          </div>
          {entry.note && (
            <p className="mt-1 text-sm text-[var(--c-ink-2)] leading-relaxed">{entry.note[locale]}</p>
          )}
        </div>
        <div className="shrink-0 flex flex-col items-end gap-1">
          {entry.rating !== undefined && <Rating value={entry.rating} />}
          {entry.date && <span className="text-[11px] font-mono tabular-nums text-[var(--c-ink-3)]">{entry.date}</span>}
        </div>
      </li>
    ))}
  </ol>
);
