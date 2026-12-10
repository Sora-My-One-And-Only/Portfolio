import { useEffect, useState, type FC } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../content/game-analysis';
import { soundFX } from '../../lib/sound';
import { assetUrl } from '../../lib/asset-url';
import { SubPageFrame } from '../common/SubPageFrame';
import { ImageLightbox } from '../common/ImageLightbox';
import { AnalysisListRow } from './AnalysisListRow';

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
            <AnalysisListRow key={g.id} article={g} index={idx} locale={locale} onSelect={selectArticle} />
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
                src: assetUrl(article.cover),
                caption: article.game[locale],
              })
            }
            className="group relative block w-full overflow-hidden border-b border-[var(--c-rule)] dark:border-[var(--c-rule)] bg-black/20 cursor-zoom-in text-left"
          >
            <img
              src={assetUrl(article.cover)}
              alt={article.game[locale]}
              className="w-full aspect-[16/7] sm:aspect-[1920/620] object-cover group-hover:scale-[1.015] transition-transform duration-700"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" />
          </button>

          <div className="p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl mx-auto">
              <header className="pb-8 mb-8 border-b border-[var(--c-rule)] dark:border-[var(--c-rule)]">
                <div className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-accent)] dark:text-[var(--c-accent)]">
                  ARTICLE {String(currentIndex + 1).padStart(2, '0')} // {article.game[locale]}
                </div>
                <h2 className="mt-2.5 font-editorial text-2xl sm:text-4xl font-semibold tracking-tight leading-[1.22]">
                  {article.title[locale]}
                </h2>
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
                    const src = assetUrl(block.src);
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

      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          caption={lightbox.caption}
          closeLabel={t.closeZoom}
          onClose={() => setLightbox(null)}
        />
      )}
    </SubPageFrame>
  );
};
