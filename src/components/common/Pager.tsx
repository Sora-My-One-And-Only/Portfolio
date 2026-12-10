import type { FC } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

/** 前へ・ページ番号・次へ */
export const Pager: FC<{
  page: number;
  pageCount: number;
  total: number;
  start: number;
  size: number;
  onChange: (page: number) => void;
}> = ({ page, pageCount, total, start, size, onChange }) => {
  const btn =
    'inline-flex items-center justify-center min-w-9 h-9 px-2 text-xs font-mono tabular-nums border transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default';
  return (
    <nav className="mt-8 pt-6 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)] flex flex-wrap items-center justify-between gap-4">
      <span className="text-xs font-mono tabular-nums text-[var(--c-ink-3)]">
        {start + 1}–{start + size} / {total}
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className={`${btn} border-[var(--c-rule)] dark:border-[var(--c-rule)] hover:border-current`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            aria-current={n === page ? 'page' : undefined}
            onClick={() => onChange(n)}
            className={`${btn} ${
              n === page
                ? 'bg-[var(--c-ink)] dark:bg-[var(--c-ink)] text-[var(--c-bg)] dark:text-[var(--c-bg)] border-[var(--c-ink)] dark:border-[var(--c-ink)]'
                : 'border-[var(--c-rule)] dark:border-[var(--c-rule)] hover:border-current'
            }`}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => onChange(page + 1)}
          className={`${btn} border-[var(--c-rule)] dark:border-[var(--c-rule)] hover:border-current`}
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </nav>
  );
};
