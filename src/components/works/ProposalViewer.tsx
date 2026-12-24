import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  List,
  Maximize2,
} from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import type { ProposalDeck } from '../../content/proposals';
import { soundFX } from '../../lib/sound';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { assetUrl } from '../../lib/asset-url';
import { VIEWER_COPY } from '../../content/works/proposal-copy';
import { useProposalReader } from '../../hooks/useProposalReader';
import { MobileContents, DesktopContents } from './ProposalContents';
import { ProposalZoom } from './ProposalZoom';

interface ProposalViewerProps {
  viewerRef: React.RefObject<HTMLElement | null>;
  projectId: string;
  title: string;
  pdfUrl: string;
  fileName: string;
  deck: ProposalDeck;
  locale: Locale;
}

export const ProposalViewer: React.FC<ProposalViewerProps> = ({
  viewerRef,
  projectId,
  title,
  pdfUrl,
  fileName,
  deck,
  locale,
}) => {
  const t = VIEWER_COPY[locale];
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const reader = useProposalReader(projectId, deck, viewerRef);
  const {
    slideRef, current, safeIdx, total, direction, setZoomed,
    goTo, goPrev, goNext, handleTouchStart, handleTouchEnd,
  } = reader;
  const contents = { deck, safeIdx, locale, goTo };
  if (!current) return null;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      ref={viewerRef}
      id="proposal-viewer"
      tabIndex={-1}
      className="proposal mt-14 pb-12 rule-bottom focus:outline-none"
    >
      {/* セクション見出し＋PDF操作 */}
      <div className="proposal-head flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-[var(--c-accent)] mb-2 editorial-callout-line">
            {t.sectionTag} // {pad(safeIdx + 1)} / {pad(total)}
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[var(--c-accent)] shrink-0" />
            <span>{title}</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundFX.playSelect();
              setMobileTocOpen((v) => !v);
            }}
            className="lg:hidden inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-mono tracking-wider btn-3d-secondary cursor-pointer"
          >
            <List className="w-3.5 h-3.5 text-[var(--c-accent)]" />
            <span>{t.tocToggle}</span>
          </button>

          <a
            href={pdfUrl}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => soundFX.playBlip(580)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-mono tracking-wider btn-3d-secondary whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>{t.openPdf}</span>
          </a>
          <a
            href={pdfUrl}
            download={fileName}
            onMouseEnter={() => soundFX.playBlip(620)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-mono tracking-wider btn-3d-primary whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{t.downloadPdf}</span>
          </a>
        </div>
      </div>

      {/* 本体：設定資料集の見開きフレーム（左：目次 / 右：スライド表示＋ページ送り） */}
      <div className="proposal-frame border border-[var(--c-rule)] bg-[var(--c-surface)]">
        {/* 上部の細いフォリオ進捗バー（クリックで任意ページへ移動） */}
        <div className="px-4 py-2.5 bg-[var(--c-inset)]/70 border-b border-[var(--c-rule)] flex items-center gap-3">
          <span className="text-[10px] font-mono tracking-[0.2em] text-[var(--c-ink-3)] shrink-0">
            FOLIO {pad(current.page)} / {pad(total)}
          </span>
          <div className="flex-1 h-1.5 flex items-center gap-[3px]">
            {deck.pages.map((p, idx) => {
              const isActive = idx === safeIdx;
              const isRead = idx < safeIdx;
              return (
                <button
                  key={p.page}
                  type="button"
                  onClick={() => goTo(idx)}
                  title={`${pad(p.page)}. ${p.title[locale]}`}
                  aria-label={`${pad(p.page)}. ${p.title[locale]}`}
                  className={`flex-1 h-full transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--c-accent)]'
                      : isRead
                      ? 'bg-[var(--c-accent)]/40 hover:bg-[var(--c-accent)]/75'
                      : 'bg-[var(--c-rule)] hover:bg-[var(--c-accent)]/50'
                  }`}
                />
              );
            })}
          </div>
          <span className="hidden sm:inline text-[10px] font-mono text-[var(--c-ink-3)] truncate max-w-[220px]">
            {current.title[locale]}
          </span>
        </div>

        <MobileContents {...contents} mobileTocOpen={mobileTocOpen} setMobileTocOpen={setMobileTocOpen} />

        {/* 2カラム本体 */}
        <div className="proposal-body grid grid-cols-1 lg:grid-cols-12">
          <DesktopContents {...contents} />

          {/* 右：スライド表示ステージ */}
          <div className="lg:col-span-9 flex flex-col justify-between bg-[var(--c-inset)]/35 dark:bg-[var(--c-bg)]/55">
            {/* 紙の台紙（マット）に載せたスライドプレート */}
            <div
              className="relative p-3 sm:p-5 lg:p-6 flex-1 flex items-center justify-center select-none"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div
                ref={slideRef}
                className="relative w-full overflow-hidden border border-[var(--c-rule)] bg-[var(--c-surface)] shadow-[0_8px_28px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.42)]"
                style={{ aspectRatio: `${deck.width} / ${deck.height}` }}
              >
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                  <motion.img
                    key={`${projectId}-${current.page}`}
                    src={assetUrl(current.src)}
                    alt={`${title} — ${pad(current.page)} ${current.title[locale]}`}
                    custom={direction}
                    initial={{ opacity: 0, x: direction * 22 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -22 }}
                    transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                    onClick={() => {
                      soundFX.playSelect();
                      setZoomed(true);
                    }}
                    className="block w-full h-full object-contain cursor-zoom-in"
                  />
                </AnimatePresence>

                {/* 左右端のクリック送りホットゾーン（デスクトップ用） */}
                {safeIdx > 0 && (
                  <button
                    type="button"
                    aria-label={t.prev}
                    onClick={(e) => {
                      e.stopPropagation();
                      goPrev();
                    }}
                    className="hidden sm:flex absolute inset-y-0 left-0 w-14 items-center justify-start pl-2.5 opacity-0 hover:opacity-100 focus:opacity-100 transition-opacity bg-gradient-to-r from-black/25 to-transparent cursor-pointer"
                  >
                    <span className="w-8 h-8 flex items-center justify-center bg-[var(--c-surface)]/92 text-[var(--c-ink)] border border-[var(--c-rule)] shadow-sm">
                      <ChevronLeft className="w-4 h-4" />
                    </span>
                  </button>
                )}

                {safeIdx < total - 1 && (
                  <button
                    type="button"
                    aria-label={t.next}
                    onClick={(e) => {
                      e.stopPropagation();
                      goNext();
                    }}
                    className="hidden sm:flex absolute inset-y-0 right-0 w-14 items-center justify-end pr-2.5 opacity-0 hover:opacity-100 focus:opacity-100 transition-opacity bg-gradient-to-l from-black/25 to-transparent cursor-pointer"
                  >
                    <span className="w-8 h-8 flex items-center justify-center bg-[var(--c-surface)]/92 text-[var(--c-ink)] border border-[var(--c-rule)] shadow-sm">
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </button>
                )}

                {/* 右上の拡大ボタン */}
                <button
                  type="button"
                  aria-label={t.zoom}
                  title={t.zoom}
                  onClick={(e) => {
                    e.stopPropagation();
                    soundFX.playSelect();
                    setZoomed(true);
                  }}
                  className="absolute top-2.5 right-2.5 w-8 h-8 flex items-center justify-center bg-[var(--c-surface)]/90 hover:bg-[var(--c-ink)] text-[var(--c-ink)] hover:text-[var(--c-bg)] border border-[var(--c-rule)] transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 下部コントロールバー：前へ / 現在ページ名 / 次へ */}
            <div role="progressbar" aria-label={t.sectionTag} aria-valuemin={1} aria-valuemax={total}
              aria-valuenow={safeIdx + 1} className="h-1 bg-[var(--c-rule)]">
              <div className="h-full bg-[var(--c-accent)] transition-[width]" style={{ width: (safeIdx + 1) / total * 100 + '%' }} />
            </div>
            <div className="px-4 py-3 border-t border-[var(--c-rule)] bg-[var(--c-surface)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeIdx <= 0}
                  onClick={goPrev}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-mono tracking-wider border border-[var(--c-rule)] hover:border-[var(--c-ink)] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default"
                >
                  <ChevronLeft className="w-3.5 h-3.5 text-[var(--c-accent)]" />
                  <span>{t.prev}</span>
                </button>
                <span className="font-mono text-xs tabular-nums">{pad(safeIdx + 1)} / {pad(total)}</span>
                <button
                  type="button"
                  disabled={safeIdx >= total - 1}
                  onClick={goNext}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-mono tracking-wider border border-[var(--c-rule)] hover:border-[var(--c-ink)] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default"
                >
                  <span>{t.next}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--c-accent)]" />
                </button>
              </div>

              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs font-mono text-[var(--c-ink-2)] truncate max-w-[200px] sm:max-w-[280px]">
                  <span className="text-[var(--c-accent)] mr-1.5 tabular-nums">{pad(current.page)}.</span>
                  {current.title[locale]}
                </span>
                <span className="hidden md:inline text-[10px] font-mono text-[var(--c-ink-3)] shrink-0">
                  {t.keyHint}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ProposalZoom reader={reader} title={title} locale={locale} />
    </section>
  );
};
