import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { Locale } from '../../content/interface-copy';
import type { ProposalDeck } from '../../content/proposals';
import { soundFX } from '../../lib/sound';
import { VIEWER_COPY } from '../../content/works/proposal-copy';

interface ContentsProps {
  deck: ProposalDeck;
  safeIdx: number;
  locale: Locale;
  goTo: (index: number) => void;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function MobileContents({ deck, safeIdx, locale, goTo, mobileTocOpen, setMobileTocOpen }: ContentsProps & {
  mobileTocOpen: boolean;
  setMobileTocOpen: (open: boolean) => void;
}) {
  const t = VIEWER_COPY[locale];
  return (
    <AnimatePresence initial={false}>
      {mobileTocOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="lg:hidden overflow-hidden border-b border-[var(--c-rule)] bg-[var(--c-bg)]/60 dark:bg-[var(--c-bg)]/40"
        >
          <nav aria-label={t.tocHeading} className="max-h-60 overflow-y-auto editorial-scroll divide-y divide-[var(--c-rule)]/70">
            {deck.pages.map((p, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={p.page}
                  type="button"
                  onClick={() => {
                    goTo(idx);
                    setMobileTocOpen(false);
                  }}
                  className={`w-full px-4 py-2.5 text-left flex items-baseline gap-3 text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--c-inset)] text-[var(--c-ink)] font-medium border-l-2 border-l-[var(--c-accent)]'
                      : 'text-[var(--c-ink-2)] hover:bg-[var(--c-inset)]/50'
                  }`}
                >
                  <span
                    className={`font-mono tabular-nums text-[11px] shrink-0 ${
                      active ? 'text-[var(--c-accent)] font-semibold' : 'text-[var(--c-ink-3)]'
                    }`}
                  >
                    {pad(p.page)}
                  </span>
                  <span className="truncate">{p.title[locale]}</span>
                </button>
              );
            })}
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function DesktopContents({ deck, safeIdx, locale, goTo }: ContentsProps) {
  const t = VIEWER_COPY[locale];
  const total = deck.pages.length;
  const tocActiveRef = useRef<HTMLButtonElement | null>(null);
  // 目次リスト内の現在ページが常に見える位置にスクロール
  useEffect(() => {
    const row = tocActiveRef.current;
    const nav = row?.closest('nav');
    if (!row || !nav) return;
    const top = row.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    if (top < 0) nav.scrollTop += top;
    else if (top + row.offsetHeight > nav.clientHeight) nav.scrollTop += top + row.offsetHeight - nav.clientHeight;
  }, [safeIdx]);

  return (
    <aside
      aria-label={t.tocHeading}
      className="hidden lg:flex lg:col-span-3 flex-col border-r border-[var(--c-rule)] bg-[var(--c-bg)]/45 dark:bg-[var(--c-bg)]/35 min-h-0"
    >
      <div className="px-4 py-3 border-b border-[var(--c-rule)] flex items-center justify-between">
        <span className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-accent)]">
          ── {t.tocHeading}
        </span>
        <span className="text-[10px] font-mono tabular-nums text-[var(--c-ink-3)]">
          {total}P
        </span>
      </div>
      <div className="relative flex-1 min-h-0">
        <nav className="lg:absolute lg:inset-0 overflow-y-auto editorial-scroll divide-y divide-[var(--c-rule)]/60">
          {deck.pages.map((p, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={p.page}
                ref={active ? tocActiveRef : undefined}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => goTo(idx)}
                onMouseEnter={() => soundFX.playBlip(560 + (idx % 6) * 18)}
                className={`w-full px-3.5 py-2 text-left flex items-baseline gap-2.5 text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--c-inset)]/85 text-[var(--c-ink)] font-medium border-l-2 border-l-[var(--c-accent)]'
                    : 'text-[var(--c-ink-2)] hover:text-[var(--c-ink)] hover:bg-[var(--c-inset)]/40 border-l-2 border-l-transparent'
                }`}
              >
                <span
                  className={`font-mono tabular-nums text-[11px] shrink-0 ${
                    active ? 'text-[var(--c-accent)] font-semibold' : 'text-[var(--c-ink-3)]'
                  }`}
                >
                  {pad(p.page)}
                </span>
                <span className="leading-snug truncate">{p.title[locale]}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
