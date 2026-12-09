import { useEffect, useState, type FC } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { Locale } from '../content/interface-copy';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../content/game-analysis';
import { soundFX } from '../utils/sound';
import { SubPageFrame } from './ProfileSection';

const EASE_OUT_EXPO: [number, number, number, number] = [0.19, 1, 0.22, 1];

const assetSrc = (path: string) =>
  /^https?:\/\//.test(path) ? path : `${import.meta.env.BASE_URL}${path}`;

/**
 * トップページの「ゲーム分析・研究」章 (`#analysis`)
 */
export const GameAnalysisSection: FC<{
  locale: Locale;
  onOpen: (analysisId?: string) => void;
}> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];

  return (
    <section
      id="analysis"
      className="py-28 lg:py-40 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)]"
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

          <button
            type="button"
            onClick={() => onOpen()}
            className="inline-flex items-center justify-between gap-2.5 h-11 min-w-[220px] px-5 text-xs font-mono tracking-wider btn-3d-secondary self-start lg:self-auto cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span>{t.readAll}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </motion.div>

        <div className="divide-y divide-[var(--c-rule)] dark:divide-[var(--c-rule)] border-b border-[var(--c-rule)] dark:border-[var(--c-rule)]">
          {GAME_ANALYSES.map((g, idx) => (
            <motion.button
              key={g.id}
              type="button"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, delay: idx * 0.04, ease: EASE_OUT_EXPO }}
              onMouseEnter={() => soundFX.playBlip(560)}
              onClick={() => onOpen(g.id)}
              className="group w-full text-left py-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-6 hover:bg-white/60 dark:hover:bg-[var(--c-surface)] px-4 -mx-4 transition-colors cursor-pointer"
            >
              <div className="hidden md:block w-7 shrink-0 text-xs font-mono text-[var(--c-accent)] dark:text-[var(--c-accent)]">
                {String(idx + 1).padStart(2, '0')}
              </div>

              <div className="w-full md:w-[320px] lg:w-[380px] shrink-0 overflow-hidden border border-[var(--c-rule)] dark:border-[var(--c-rule)] bg-black/15">
                <img
                  src={assetSrc(g.cover)}
                  alt={g.game[locale]}
                  loading="lazy"
                  className="w-full aspect-[1920/620] object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-mono tracking-[0.14em] text-[var(--c-ink-3)]">
                  <span className="md:hidden text-[var(--c-accent)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="truncate">
                    {g.category[locale]} · {g.game[locale]}
                  </span>
                </div>
                <h3 className="mt-1.5 font-editorial text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight leading-snug group-hover:text-[var(--c-accent)] dark:group-hover:text-[var(--c-accent)] transition-colors">
                  {g.title[locale]}
                </h3>
                <p className="mt-2 text-sm text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed line-clamp-2">
                  {g.summary[locale]}
                </p>
              </div>

              <div className="hidden lg:flex shrink-0 pl-2">
                <ArrowRight className="w-4 h-4 text-[var(--c-ink-3)] group-hover:text-[var(--c-accent)] group-hover:translate-x-1 transition-all" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * 「ゲーム分析・研究」の専用ブログページ
 */
export const GameAnalysisPage: FC<{
  locale: Locale;
  focusId?: string;
  onBackToMain: () => void;
}> = ({ locale, focusId, onBackToMain }) => {
  const t = ANALYSIS_COPY[locale];
  const [activeId, setActiveId] = useState<string | null>(() => focusId ?? null);
  const [lightbox, setLightbox] = useState<{ src: string; caption: string } | null>(null);

  useEffect(() => {
    setActiveId(focusId ?? null);
    window.scrollTo({ top: 0 });
  }, [focusId]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const currentIndex = activeId
    ? GAME_ANALYSES.findIndex((g) => g.id === activeId)
    : -1;
  const article = currentIndex >= 0 ? GAME_ANALYSES[currentIndex] : null;
  const prevArticle = currentIndex > 0 ? GAME_ANALYSES[currentIndex - 1] : null;
  const nextArticle =
    currentIndex >= 0 && currentIndex < GAME_ANALYSES.length - 1
      ? GAME_ANALYSES[currentIndex + 1]
      : null;

  const selectArticle = (id: string | null) => {
    soundFX.playPageTurn();
    setActiveId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <SubPageFrame
      backLabel={article ? t.allPosts : t.back}
      onBack={article ? () => selectArticle(null) : onBackToMain}
      tag={t.pageTag}
      title={t.pageTitle}
      lead={t.pageLead}
    >
      {!article ? (
        /* 全記事の目次リスト（主視覚付き） */
        <div className="divide-y divide-[var(--c-rule)] dark:divide-[var(--c-rule)] border-t border-b border-[var(--c-rule)] dark:border-[var(--c-rule)]">
          {GAME_ANALYSES.map((g, idx) => (
            <button
              key={g.id}
              type="button"
              onMouseEnter={() => soundFX.playBlip(560)}
              onClick={() => selectArticle(g.id)}
              className="group w-full text-left py-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-6 hover:bg-white/60 dark:hover:bg-[var(--c-surface)] px-4 -mx-4 transition-colors cursor-pointer"
            >
              <div className="hidden md:block w-7 shrink-0 text-xs font-mono text-[var(--c-accent)] dark:text-[var(--c-accent)]">
                {String(idx + 1).padStart(2, '0')}
              </div>

              <div className="w-full md:w-[320px] lg:w-[380px] shrink-0 overflow-hidden border border-[var(--c-rule)] dark:border-[var(--c-rule)] bg-black/15">
                <img
                  src={assetSrc(g.cover)}
                  alt={g.game[locale]}
                  loading="lazy"
                  className="w-full aspect-[1920/620] object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-mono tracking-[0.14em] text-[var(--c-ink-3)]">
                  <span className="md:hidden text-[var(--c-accent)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="truncate">
                    {g.category[locale]} · {g.game[locale]}
                  </span>
                </div>
                <h2 className="mt-1.5 font-editorial text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight leading-snug group-hover:text-[var(--c-accent)] dark:group-hover:text-[var(--c-accent)] transition-colors">
                  {g.title[locale]}
                </h2>
                <p className="mt-2 text-sm text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed line-clamp-2">
                  {g.summary[locale]}
                </p>
              </div>

              <div className="hidden lg:flex shrink-0 pl-2">
                <ArrowRight className="w-4 h-4 text-[var(--c-ink-3)] group-hover:text-[var(--c-accent)] group-hover:translate-x-1 transition-all" />
              </div>
            </button>
          ))}
        </div>
      ) : (
        /* 単一記事のブログ本文 */
        <article className="overflow-hidden card-3d-console">
          {/* 記事トップのゲーム主視覚バナー */}
          <button
            type="button"
            onClick={() =>
              setLightbox({
                src: assetSrc(article.cover),
                caption: article.game[locale],
              })
            }
            className="group relative block w-full overflow-hidden border-b border-[var(--c-rule)] dark:border-[var(--c-rule)] bg-black/20 cursor-zoom-in text-left"
          >
            <img
              src={assetSrc(article.cover)}
              alt={article.game[locale]}
              className="w-full aspect-[16/7] sm:aspect-[1920/620] object-cover group-hover:scale-[1.015] transition-transform duration-700"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" />
          </button>

          <div className="p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl mx-auto">
              <header className="pb-8 mb-8 border-b border-[var(--c-rule)] dark:border-[var(--c-rule)]">
                <div className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-accent)] dark:text-[var(--c-accent)]">
                  ARTICLE {String(currentIndex + 1).padStart(2, '0')} // {article.category[locale]}
                </div>
                <h2 className="mt-2.5 font-editorial text-2xl sm:text-4xl font-semibold tracking-tight leading-[1.22]">
                  {article.title[locale]}
                </h2>
                <div className="mt-3 text-xs font-mono tracking-wider text-[var(--c-ink-3)]">
                  {article.game[locale]}
                </div>
              </header>

              <div className="space-y-6">
                {article.blocks.map((block, bIdx) => {
                  if (block.type === 'heading') {
                    return (
                      <h3
                        key={bIdx}
                        className="pt-4 font-editorial text-xl sm:text-2xl font-semibold tracking-tight leading-snug text-[var(--c-ink)]"
                      >
                        {block.text[locale]}
                      </h3>
                    );
                  }
                  if (block.type === 'image') {
                    const src = assetSrc(block.src);
                    const cap = block.caption[locale];
                    return (
                      <figure key={bIdx} className="my-8 space-y-2.5">
                        <button
                          type="button"
                          onClick={() => setLightbox({ src, caption: cap })}
                          className="group block w-full overflow-hidden border border-[var(--c-rule)] bg-black/10 cursor-zoom-in text-left"
                        >
                          <img
                            src={src}
                            alt={cap}
                            loading="lazy"
                            className="w-full aspect-video object-cover group-hover:scale-[1.015] transition-transform duration-500"
                          />
                        </button>
                        <figcaption className="text-xs sm:text-sm text-[var(--c-ink-3)] leading-relaxed">
                          {cap}
                        </figcaption>
                      </figure>
                    );
                  }
                  return (
                    <p
                      key={bIdx}
                      className="text-[15px] sm:text-base leading-[1.9] text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)]"
                    >
                      {block.text[locale]}
                    </p>
                  );
                })}
              </div>

              {/* 前後記事ナビ */}
              <footer className="mt-14 pt-8 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                {prevArticle ? (
                  <button
                    type="button"
                    onClick={() => selectArticle(prevArticle.id)}
                    className="group p-4 border border-[var(--c-rule)] hover:border-[var(--c-accent)] text-left transition-colors cursor-pointer"
                  >
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-[var(--c-ink-3)]">
                      <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                      <span>{t.prevPost}</span>
                    </div>
                    <div className="mt-1.5 text-sm font-medium leading-snug group-hover:text-[var(--c-accent)] transition-colors">
                      {prevArticle.title[locale]}
                    </div>
                  </button>
                ) : (
                  <div />
                )}

                {nextArticle ? (
                  <button
                    type="button"
                    onClick={() => selectArticle(nextArticle.id)}
                    className="group p-4 border border-[var(--c-rule)] hover:border-[var(--c-accent)] text-left sm:text-right transition-colors cursor-pointer"
                  >
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-[var(--c-ink-3)]">
                      <span>{t.nextPost}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <div className="mt-1.5 text-sm font-medium leading-snug group-hover:text-[var(--c-accent)] transition-colors">
                      {nextArticle.title[locale]}
                    </div>
                  </button>
                ) : (
                  <div />
                )}
              </footer>
            </div>
          </div>
        </article>
      )}

      {/* 画像拡大モーダル（祖先 transform の影響を受けないよう body に Portal 描画） */}
      {lightbox &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4 sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full space-y-3"
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-white/90 border border-white/25 hover:border-white/60 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t.closeZoom}</span>
                </button>
              </div>
              <img
                src={lightbox.src}
                alt={lightbox.caption}
                className="w-full max-h-[78vh] object-contain border border-white/15 bg-black"
              />
              <p className="text-xs sm:text-sm text-white/80 text-center leading-relaxed">
                {lightbox.caption}
              </p>
            </div>
          </div>,
          document.body
        )}
    </SubPageFrame>
  );
};
