import type { FC } from 'react';
import { Orbit } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { WORLD_COPY } from '../../content/worlds';

/** いつものサイトから、宇宙の入口（標志が流れる画面）へ戻るボタン。表紙とヘッダーに置く */
export const GateButton: FC<{ locale: Locale; onClick: () => void; className?: string }> = ({
  locale, onClick, className = 'border-[var(--c-rule)] hover:border-[var(--c-ink)] text-[var(--c-ink)]',
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={WORLD_COPY[locale].leave}
    title={WORLD_COPY[locale].leave}
    className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border transition-colors ${className}`}
  >
    <Orbit className="h-3.5 w-3.5" />
  </button>
);
