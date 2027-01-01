import { useMemo, useRef, useState, type FC } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { WORLD_COPY } from '../../../content/worlds';
import { useStartAtTop } from '../../../hooks/useStartAtTop';
import { assetUrl } from '../../../lib/asset-url';
import { beside } from '../../../lib/neighbours';
import { ArticleBody } from '../../analysis/ArticleBody';
import { ArticleInfo } from '../../analysis/ArticleInfo';
import { ImageCredit } from '../../analysis/ImageCredit';
import { ImageLightbox } from '../../common/ImageLightbox';
import { ReaderTools } from '../../common/ReaderTools';
import type { ArticlePageProps } from '../../layout/PageStage';
import { GhostContents } from './GhostContents';
import { GhostNext } from './GhostNext';
import { GhostWords } from './GhostWords';

/** 記事：画面の端から端まで広げた絵巻の 1 場面と、その下の文章。となりに、見出しの名前を並べた札。読み終えた所から、筆で消えていく */
export const GhostArticlePage: FC<ArticlePageProps> = ({ article, locale, backLabel, onBack, onSelect }) => {
  const t = ANALYSIS_COPY[locale], w = WORLD_COPY[locale];
  const body = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState<{ src: string; caption: string } | null>(null);
  const { prev, next } = beside(GAME_ANALYSES, article);
  const stops = useMemo(() => article.blocks.flatMap(block => block.type === 'heading' ? [block.text[locale]] : []), [article, locale]);
  useStartAtTop(article.id);

  return (
    <article className="gh-page gh-article" key={article.id}>
      <button type="button" data-back className="gh-back" onClick={onBack}><ArrowLeft />{backLabel}</button>
      <header className="gh-article-head">
        <p className="gh-kind">{article.game[locale]}</p>
        <h1><GhostWords text={article.title[locale]} /></h1>
        <ArticleInfo bodyRef={body} article={article} locale={locale} />
      </header>
      <div className="gh-article-view">
        <i className="gh-spool" aria-hidden="true" />
        <button type="button" onClick={() => setZoomed({ src: assetUrl(article.fullCover ?? article.cover), caption: article.game[locale] })}><img src={assetUrl(article.fullCover ?? article.cover)} alt={article.game[locale]} width={1920} height={620} /></button>
        <i className="gh-spool" aria-hidden="true" />
      </div>
      <ImageCredit game={article.coverGame ?? article.game} credit={article.credit} locale={locale} className="gh-article-credit" />

      <div className="gh-read">
        <GhostContents body={body} stops={stops} label={w.contents} />
        <div className="gh-read-text">
          <ArticleBody bodyRef={body} article={article} locale={locale} onZoom={setZoomed} />
          <div className="gh-read-end"><ReaderTools item={`analysis:${article.id}`} locale={locale} /></div>
        </div>
      </div>

      {next ? <GhostNext wide label={t.nextPost} title={next.title[locale]} image={assetUrl(next.cover)} focus={next.focus} onOpen={() => onSelect(next.id)} back={!prev ? undefined : { label: t.prevPost, title: prev.title[locale], onOpen: () => onSelect(prev.id) }} />
        : prev && <GhostNext wide label={t.prevPost} title={prev.title[locale]} image={assetUrl(prev.cover)} focus={prev.focus} onOpen={() => onSelect(prev.id)} />}
      {zoomed && <ImageLightbox src={zoomed.src} caption={zoomed.caption} closeLabel={t.closeZoom} onClose={() => setZoomed(null)} />}
    </article>
  );
};
