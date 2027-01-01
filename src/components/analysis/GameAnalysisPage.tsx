import { useEffect, useRef, useState, type FC } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../content/game-analysis';
import { ReaderTools, useShelf } from '../common/ReaderTools';
import { assetUrl } from '../../lib/asset-url';
import { beside } from '../../lib/neighbours';
import { phrase } from '../../lib/phrase';
import { SubPageFrame } from '../common/SubPageFrame';
import { ImageLightbox } from '../common/ImageLightbox';
import { AnalysisListRow } from './AnalysisListRow';
import { ArticleBody } from './ArticleBody';
import { ArticleInfo } from './ArticleInfo';
import { ImageCredit } from './ImageCredit';

/**
 * 「ゲーム分析・研究」の専用ブログページ
 */
export const GameAnalysisPage: FC<{
  locale: Locale;
  focusId?: string;
  onSelect: (id?: string) => void;
  backLabel: string;
  onBack: () => void;
}> = ({ locale, focusId, onSelect, backLabel, onBack }) => {
  const t = ANALYSIS_COPY[locale];
  const bodyRef = useRef<HTMLDivElement>(null);
  const shelf = useShelf(locale, GAME_ANALYSES, a => `analysis:${a.id}`);
  const [lightbox, setLightbox] = useState<{ src: string; caption: string } | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [focusId]);

  const currentIndex = focusId
    ? GAME_ANALYSES.findIndex((g) => g.id === focusId)
    : -1;
  const article = currentIndex >= 0 ? GAME_ANALYSES[currentIndex] : null;
  const { prev: prevArticle, next: nextArticle } = beside(GAME_ANALYSES, article);

  return (
    <SubPageFrame
      backLabel={backLabel}
      onBack={onBack}
      tag={t.pageTag}
      title={t.pageTitle}
      lead={t.pageLead}
    >
      {!article ? (
        /* 全記事の目次リスト（主視覚付き） */
        <div>
          {shelf.controls}
          <div className="divide-y divide-[var(--c-rule)] border-y border-[var(--c-rule)]">
            {shelf.entries.map(g => (
              <AnalysisListRow key={g.id} article={g} index={GAME_ANALYSES.indexOf(g)} locale={locale} onSelect={onSelect} />
            ))}
          </div>
        </div>
      ) : (
        /* 単一記事のブログ本文 */
        <article key={article.id} className="overflow-hidden card-3d-console">
          {/* 記事トップのゲーム主視覚バナー */}
          <button
            type="button"
            onClick={() =>
              setLightbox({
                src: assetUrl(article.fullCover ?? article.cover),
                caption: article.game[locale],
              })
            }
            className="group relative block w-full overflow-hidden border-b border-[var(--c-rule)] bg-black/20 cursor-zoom-in text-left"
          >
            <img
              src={assetUrl(article.fullCover ?? article.cover)}
              alt={article.game[locale]}
              className="w-full aspect-[1920/620] object-cover group-hover:scale-[1.015] transition-transform duration-700"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" />
          </button>

          <ImageCredit game={article.coverGame ?? article.game} credit={article.credit} locale={locale} className="px-6 pt-3 sm:px-10 lg:px-14" />

          <div className="p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl mx-auto">
              <header className="pb-8 mb-8 border-b border-[var(--c-rule)]">
                <div className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-accent)]">
                  ARTICLE {String(currentIndex + 1).padStart(2, '0')} // {article.game[locale]}
                </div>
                <h2 className="mt-2.5 font-editorial text-2xl sm:text-4xl font-semibold tracking-tight leading-[1.22]">
                  {phrase(article.title[locale])}
                </h2>
                <ArticleInfo bodyRef={bodyRef} article={article} locale={locale} />
              </header>

              <ArticleBody bodyRef={bodyRef} article={article} locale={locale} onZoom={setLightbox} />

              {/* 前後記事ナビ */}
              <div className="mt-10 pt-6 border-t border-[var(--c-rule)]">
                <ReaderTools item={`analysis:${article.id}`} locale={locale} />
              </div>
              <footer className="mt-14 pt-8 border-t border-[var(--c-rule)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                {prevArticle ? (
                  <button
                    type="button"
                    onClick={() => onSelect(prevArticle.id)}
                    className="group p-4 border border-[var(--c-rule)] hover:border-[var(--c-accent)] text-left transition-colors cursor-pointer"
                  >
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-[var(--c-ink-3)]">
                      <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                      <span>{t.prevPost}</span>
                    </div>
                    <div className="mt-1.5 text-sm font-medium leading-snug group-hover:text-[var(--c-accent)] transition-colors">
                      {phrase(prevArticle.title[locale])}
                    </div>
                  </button>
                ) : (
                  <div />
                )}

                {nextArticle ? (
                  <button
                    type="button"
                    onClick={() => onSelect(nextArticle.id)}
                    className="group p-4 border border-[var(--c-rule)] hover:border-[var(--c-accent)] text-left sm:text-right transition-colors cursor-pointer"
                  >
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-[var(--c-ink-3)]">
                      <span>{t.nextPost}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <div className="mt-1.5 text-sm font-medium leading-snug group-hover:text-[var(--c-accent)] transition-colors">
                      {phrase(nextArticle.title[locale])}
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
