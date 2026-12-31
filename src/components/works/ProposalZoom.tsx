import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { useProposalReader } from '../../hooks/useProposalReader';
import type { Locale } from '../../content/interface-copy';
import { assetUrl } from '../../lib/asset-url';
import { VIEWER_COPY } from '../../content/works/proposal-copy';

interface ZoomProps {
  reader: ReturnType<typeof useProposalReader>;
  title: string;
  locale: Locale;
}

export function ProposalZoom({ reader, title, locale }: ZoomProps) {
  const { current, safeIdx, total, zoomed, setZoomed, goPrev, goNext, handleTouchStart, handleTouchEnd } = reader;
  const t = VIEWER_COPY[locale];
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <AnimatePresence>
      {zoomed && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setZoomed(false)}
          className="fixed inset-0 z-[80] bg-black/88 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
        >
          {/* モーダル上部バー */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-4 text-xs font-mono text-white/85"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="px-2 py-0.5 bg-white/12 tabular-nums shrink-0">
                P.{pad(current.page)} / {pad(total)}
              </span>
              <span className="truncate">{current.title[locale]}</span>
            </div>
            <button
              type="button"
              onClick={() => setZoomed(false)}
              className="inline-flex items-center gap-1.5 h-8 px-3 border border-white/25 hover:border-white text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.closeZoom}</span>
            </button>
          </div>

          {/* 拡大スライド */}
          <div
            className="relative flex-1 min-h-0 my-4 flex items-center justify-center"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={assetUrl(current.src)}
              alt={`${title} — ${pad(current.page)} ${current.title[locale]}`}
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-full object-contain shadow-2xl select-none"
            />
          </div>

          {/* モーダル下部ナビ */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-center gap-4 text-xs font-mono text-white"
          >
            <button
              type="button"
              disabled={safeIdx <= 0}
              onClick={goPrev}
              className="inline-flex items-center gap-1.5 h-9 px-4 border border-white/25 hover:border-white transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{t.prev}</span>
            </button>
            <span className="text-white/70 tabular-nums">
              {pad(current.page)} / {pad(total)}
            </span>
            <button
              type="button"
              disabled={safeIdx >= total - 1}
              onClick={goNext}
              className="inline-flex items-center gap-1.5 h-9 px-4 border border-white/25 hover:border-white transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default"
            >
              <span>{t.next}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
