import { useRef, useState, type FC } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { WORLD_COPY } from '../../../content/worlds';
import { useStartAtTop } from '../../../hooks/useStartAtTop';
import { assetUrl } from '../../../lib/asset-url';
import { beside } from '../../../lib/neighbours';
import { phrase } from '../../../lib/phrase';
import { ArticleBody } from '../../analysis/ArticleBody';
import { ArticleInfo } from '../../analysis/ArticleInfo';
import { ImageCredit } from '../../analysis/ImageCredit';
import { ImageLightbox } from '../../common/ImageLightbox';
import { ReaderTools } from '../../common/ReaderTools';
import type { ArticlePageProps } from '../../layout/PageStage';
import { StrandStops } from './StrandStops';

/**
 * 記事：山を背にした題名と、端まで届く横長の景色。
 * 左の端の道のりが、見出しを結ぶ道になり（StrandStops）、読んだ所まで橙色になる。図版は、本文から右の端へ突き抜ける
 */
export const StrandArticlePage: FC<ArticlePageProps> = ({ article, locale, backLabel, onBack, onSelect }) => {
  const t = ANALYSIS_COPY[locale];
  const w = WORLD_COPY[locale];
  const body = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState<{ src: string; caption: string } | null>(null);
  const { prev, next } = beside(GAME_ANALYSES, article);
  const stops = [w.start, ...article.blocks.flatMap(block => block.type === 'heading' ? [block.text[locale]] : [])];
  useStartAtTop(article.id);

  return (
    <article className="st-page st-article">
      <StrandStops body={body} article={article.id} stops={stops} label={w.contents} />
      <button type="button" data-back className="st-back" onClick={onBack}><ArrowLeft className="h-4 w-4" />{backLabel}</button>
      <header className="st-article-head">
        <p>{article.game[locale]}</p>
        <h1>{phrase(article.title[locale])}</h1>
        <ArticleInfo key={article.id} bodyRef={body} article={article} locale={locale} />
      </header>
      <button type="button" className="st-article-view" onClick={() => setZoomed({ src: assetUrl(article.fullCover ?? article.cover), caption: article.game[locale] })}>
        <img src={assetUrl(article.fullCover ?? article.cover)} alt={article.game[locale]} />
      </button>
      <ImageCredit game={article.coverGame ?? article.game} credit={article.credit} locale={locale} className="st-article-credit" />

      <div className="st-read">
        <div className="st-read-text">
          <ArticleBody bodyRef={body} article={article} locale={locale} onZoom={setZoomed} />
          <div className="st-read-end"><ReaderTools item={`analysis:${article.id}`} locale={locale} /></div>
        </div>
      </div>

      <nav className="st-next" aria-label={t.nextPost}>
        {next && (
          <button type="button" className="st-next-main" onClick={() => onSelect(next.id)}>
            <img src={assetUrl(next.cover)} alt="" style={{ objectPosition: next.focus }} loading="lazy" />
            <span><small>{t.nextPost}</small><strong>{phrase(next.title[locale])}</strong></span>
            <ArrowRight className="h-9 w-9" strokeWidth={1} />
          </button>
        )}
        {prev && (
          <button type="button" className="st-next-back" onClick={() => onSelect(prev.id)}>
            <ArrowLeft className="h-4 w-4" /><span>{t.prevPost}</span>{phrase(prev.title[locale])}
          </button>
        )}
      </nav>
      {zoomed && <ImageLightbox src={zoomed.src} caption={zoomed.caption} closeLabel={t.closeZoom} onClose={() => setZoomed(null)} />}
    </article>
  );
};
