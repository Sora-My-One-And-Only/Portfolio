import { useRef, useState, type CSSProperties, type FC } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { WORLD_COPY } from '../../../content/worlds';
import { useReadingPlace } from '../../../hooks/useReadingPlace';
import { useStartAtTop } from '../../../hooks/useStartAtTop';
import { assetUrl } from '../../../lib/asset-url';
import { beside } from '../../../lib/neighbours';
import { ArticleBody } from '../../analysis/ArticleBody';
import { ArticleInfo } from '../../analysis/ArticleInfo';
import { ImageCredit } from '../../analysis/ImageCredit';
import { ImageLightbox } from '../../common/ImageLightbox';
import { ReaderTools } from '../../common/ReaderTools';
import type { ArticlePageProps } from '../../layout/PageStage';

/**
 * 記事：山を背にした題名と、端まで届く横長の景色。
 * 本文の左には見出しを結ぶ道のりが留まり、読んだ所まで橙色になる。図版は、本文から右の端へ突き抜ける
 */
export const StrandArticlePage: FC<ArticlePageProps> = ({ article, locale, backLabel, onBack, onSelect }) => {
  const t = ANALYSIS_COPY[locale];
  const w = WORLD_COPY[locale];
  const root = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState<{ src: string; caption: string } | null>(null);
  const { place, jump } = useReadingPlace(root, body, article.id);
  const { prev, next } = beside(GAME_ANALYSES, article);
  const stops = [w.start, ...article.blocks.flatMap(block => block.type === 'heading' ? [block.text[locale]] : [])];
  useStartAtTop(article.id);

  return (
    <article ref={root} className="st-page st-article" style={{ '--stops': stops.length } as CSSProperties}>
      <button type="button" data-back className="st-back" onClick={onBack}><ArrowLeft className="h-4 w-4" />{backLabel}</button>
      <header className="st-article-head">
        <p>{article.game[locale]}</p>
        <h1>{article.title[locale]}</h1>
        <ArticleInfo key={article.id} bodyRef={body} article={article} locale={locale} />
      </header>
      <button type="button" className="st-article-view" onClick={() => setZoomed({ src: assetUrl(article.cover), caption: article.game[locale] })}>
        <img src={assetUrl(article.cover)} alt={article.game[locale]} />
      </button>
      <ImageCredit game={article.coverGame ?? article.game} credit={article.credit} locale={locale} className="st-article-credit" />

      <div className="st-read">
        <nav className="st-trail" aria-label={w.contents}>
          <ol>
            {stops.map((stop, i) => (
              <li key={i} data-state={i === place ? 'here' : i < place ? 'passed' : 'ahead'}>
                <button type="button" onClick={() => jump(i)} aria-current={i === place ? 'true' : undefined}>{stop}</button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="st-read-text">
          <ArticleBody bodyRef={body} article={article} locale={locale} onZoom={setZoomed} />
          <div className="st-read-end"><ReaderTools item={`analysis:${article.id}`} locale={locale} /></div>
        </div>
      </div>

      <nav className="st-next" aria-label={t.nextPost}>
        {next && (
          <button type="button" className="st-next-main" onClick={() => onSelect(next.id)}>
            <img src={assetUrl(next.cover)} alt="" loading="lazy" />
            <span><small>{t.nextPost}</small><strong>{next.title[locale]}</strong></span>
            <ArrowRight className="h-9 w-9" strokeWidth={1} />
          </button>
        )}
        {prev && (
          <button type="button" className="st-next-back" onClick={() => onSelect(prev.id)}>
            <ArrowLeft className="h-4 w-4" /><span>{t.prevPost}</span>{prev.title[locale]}
          </button>
        )}
      </nav>
      {zoomed && <ImageLightbox src={zoomed.src} caption={zoomed.caption} closeLabel={t.closeZoom} onClose={() => setZoomed(null)} />}
    </article>
  );
};
