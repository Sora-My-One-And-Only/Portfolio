import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  List,
  Maximize2,
  X,
} from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import type { ProposalDeck } from '../../content/proposals';
import { soundFX } from '../../lib/sound';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { assetUrl } from '../../lib/asset-url';
import { read, visit, write } from '../../lib/engagement';

interface ProposalViewerProps {
  projectId: string;
  title: string;
  pdfUrl: string;
  fileName: string;
  deck: ProposalDeck;
  locale: Locale;
}

const VIEWER_COPY: Record<
  Locale,
  {
    sectionTag: string;
    tocHeading: string;
    tocToggle: string;
    prev: string;
    next: string;
    zoom: string;
    closeZoom: string;
    openPdf: string;
    downloadPdf: string;
    keyHint: string;
  }
> = {
  ja: {
    sectionTag: '企画書アーカイブ',
    tocHeading: '目次',
    tocToggle: '目次',
    prev: '前のページ',
    next: '次のページ',
    zoom: '拡大表示',
    closeZoom: '閉じる',
    openPdf: 'PDFを開く',
    downloadPdf: 'ダウンロード',
    keyHint: '← → キーでページ送り',
  },
  zh: {
    sectionTag: '企划书翻阅',
    tocHeading: '目录',
    tocToggle: '目录',
    prev: '上一页',
    next: '下一页',
    zoom: '放大查看',
    closeZoom: '关闭',
    openPdf: '打开原 PDF',
    downloadPdf: '下载 PDF',
    keyHint: '支持 ← → 方向键翻页',
  },
  en: {
    sectionTag: 'PROPOSAL FOLIO',
    tocHeading: 'CONTENTS',
    tocToggle: 'Index',
    prev: 'Previous',
    next: 'Next',
    zoom: 'Expand',
    closeZoom: 'Close',
    openPdf: 'Open PDF',
    downloadPdf: 'Download',
    keyHint: 'Use ← → arrow keys to turn pages',
  },
};


export const ProposalViewer: React.FC<ProposalViewerProps> = ({
  projectId,
  title,
  pdfUrl,
  fileName,
  deck,
  locale,
}) => {
  const t = VIEWER_COPY[locale];
  const [pageIdx, setPageIdx] = useState(() => {
    const stored = Number(read('page:' + projectId));
    return Number.isInteger(stored) && stored >= 0 && stored < deck.pages.length ? stored : 0;
  });
  const slideRef = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [zoomed, setZoomed] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const tocActiveRef = useRef<HTMLButtonElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const total = deck.pages.length;
  const safeIdx = Math.min(pageIdx, Math.max(0, total - 1));
  const current = deck.pages[safeIdx];

  // スライドが実際に画面に入ったときだけ閲覧と最終ページ到達を記録する。
  useEffect(() => {
    const slide = slideRef.current;
    if (!slide || !('IntersectionObserver' in window)) return;
    let visible = false;
    let timer: number;
    const observe = () => {
      clearTimeout(timer);
      if ((visible || zoomed) && !document.hidden) {
        timer = window.setTimeout(() => {
          visit(`deck:${projectId}`);
          if (safeIdx === total - 1) visit(`deck:${projectId}`, true);
        }, 700);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.4;
      observe();
    }, { threshold: 0.4 });
    observer.observe(slide);
    document.addEventListener('visibilitychange', observe);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', observe);
    };
  }, [projectId, safeIdx, total, zoomed]);

  const goTo = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(total - 1, nextIndex));
      if (clamped === safeIdx) return;
      setDirection(clamped > safeIdx ? 1 : -1);
      setPageIdx(clamped);
      write('page:' + projectId, String(clamped));
      soundFX.playPageTurn();
    },
    [projectId, safeIdx, total]
  );

  const goPrev = useCallback(() => goTo(safeIdx - 1), [goTo, safeIdx]);
  const goNext = useCallback(() => goTo(safeIdx + 1), [goTo, safeIdx]);

  // 前後のページを先読みしてページ送りを瞬時にする
  useEffect(() => {
    const preloadIndices = [safeIdx - 1, safeIdx + 1, safeIdx + 2].filter(
      (i) => i >= 0 && i < total
    );
    preloadIndices.forEach((i) => {
      const img = new Image();
      img.src = assetUrl(deck.pages[i].src);
    });
  }, [deck.pages, safeIdx, total]);

  // 目次リスト内の現在ページが常に見える位置にスクロール
  useEffect(() => {
    const row = tocActiveRef.current;
    const nav = row?.closest('nav');
    if (!row || !nav) return;
    const top = row.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    if (top < 0) nav.scrollTop += top;
    else if (top + row.offsetHeight > nav.clientHeight) nav.scrollTop += top + row.offsetHeight - nav.clientHeight;
  }, [safeIdx]);

  // キーボード操作（拡大時はどこからでも ← / → / Esc が効く）
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape' && zoomed) {
        e.preventDefault();
        setZoomed(false);
      } else if (e.key === 'ArrowRight') {
        if (zoomed || document.activeElement?.closest('#proposal-viewer')) {
          e.preventDefault();
          goNext();
        }
      } else if (e.key === 'ArrowLeft') {
        if (zoomed || document.activeElement?.closest('#proposal-viewer')) {
          e.preventDefault();
          goPrev();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, zoomed]);

  // 拡大モーダル中は背景スクロールを止める
  useEffect(() => {
    if (!zoomed) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [zoomed]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const dx = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) < 42) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  if (!current) return null;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      id="proposal-viewer"
      tabIndex={-1}
      className="mt-14 pb-12 rule-bottom focus:outline-none"
    >
      {/* セクション見出し＋PDF操作 */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-[var(--c-accent)] dark:text-[var(--c-accent)] mb-2 editorial-callout-line">
            {t.sectionTag} // {pad(safeIdx + 1)} / {pad(total)}
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[var(--c-accent)] dark:text-[var(--c-accent)] shrink-0" />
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
      <div className="border border-[var(--c-rule)] dark:border-[var(--c-rule)] bg-[var(--c-surface)] dark:bg-[var(--c-surface)]">
        {/* 上部の細いフォリオ進捗バー（クリックで任意ページへ移動） */}
        <div className="px-4 py-2.5 bg-[var(--c-inset)]/70 dark:bg-[var(--c-inset)]/70 border-b border-[var(--c-rule)] dark:border-[var(--c-rule)] flex items-center gap-3">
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
                      ? 'bg-[var(--c-accent)] dark:bg-[var(--c-accent)]'
                      : isRead
                      ? 'bg-[var(--c-accent)]/40 dark:bg-[var(--c-accent)]/40 hover:bg-[var(--c-accent)]/75'
                      : 'bg-[var(--c-rule)] dark:bg-[var(--c-rule)] hover:bg-[var(--c-accent)]/50'
                  }`}
                />
              );
            })}
          </div>
          <span className="hidden sm:inline text-[10px] font-mono text-[var(--c-ink-3)] truncate max-w-[220px]">
            {current.title[locale]}
          </span>
        </div>

        {/* モバイル・タブレット用 折りたたみ目次 */}
        <AnimatePresence initial={false}>
          {mobileTocOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden overflow-hidden border-b border-[var(--c-rule)] dark:border-[var(--c-rule)] bg-[var(--c-bg)]/60 dark:bg-[var(--c-bg)]/40"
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

        {/* 2カラム本体 */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* 左：目次カラム（デスクトップ常設） */}
          <aside
            aria-label={t.tocHeading}
            className="hidden lg:flex lg:col-span-3 flex-col border-r border-[var(--c-rule)] dark:border-[var(--c-rule)] bg-[var(--c-bg)]/45 dark:bg-[var(--c-bg)]/35 min-h-0"
          >
            <div className="px-4 py-3 border-b border-[var(--c-rule)] dark:border-[var(--c-rule)] flex items-center justify-between">
              <span className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-accent)] dark:text-[var(--c-accent)]">
                ── {t.tocHeading}
              </span>
              <span className="text-[10px] font-mono tabular-nums text-[var(--c-ink-3)]">
                {total}P
              </span>
            </div>
            <div className="relative flex-1 min-h-0">
              <nav className="lg:absolute lg:inset-0 overflow-y-auto editorial-scroll divide-y divide-[var(--c-rule)]/60 dark:divide-[var(--c-rule)]/60">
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
                          ? 'bg-[var(--c-inset)]/85 dark:bg-[var(--c-inset)]/85 text-[var(--c-ink)] font-medium border-l-2 border-l-[var(--c-accent)]'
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
                className="relative w-full overflow-hidden border border-[var(--c-rule)] dark:border-[var(--c-rule)] bg-[var(--c-surface)] shadow-[0_8px_28px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.42)]"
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
            <div className="px-4 py-3 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)] bg-[var(--c-surface)] dark:bg-[var(--c-surface)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeIdx <= 0}
                  onClick={goPrev}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-mono tracking-wider border border-[var(--c-rule)] dark:border-[var(--c-rule)] hover:border-[var(--c-ink)] dark:hover:border-[var(--c-ink)] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default"
                >
                  <ChevronLeft className="w-3.5 h-3.5 text-[var(--c-accent)]" />
                  <span>{t.prev}</span>
                </button>
                <span className="font-mono text-xs tabular-nums">{pad(safeIdx + 1)} / {pad(total)}</span>
                <button
                  type="button"
                  disabled={safeIdx >= total - 1}
                  onClick={goNext}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-mono tracking-wider border border-[var(--c-rule)] dark:border-[var(--c-rule)] hover:border-[var(--c-ink)] dark:hover:border-[var(--c-ink)] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default"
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

      {/* フルスクリーン拡大ライトボックス */}
      <AnimatePresence>
        {zoomed && (
          <motion.div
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
    </section>
  );
};
