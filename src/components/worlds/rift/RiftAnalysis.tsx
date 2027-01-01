import type { FC } from 'react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import type { AnalysisProps } from '../props';
import { RiftTitle } from './RiftTitle';

const ARTICLES = frontArticles('rift');

/** ゲーム分析：試合の読みこみ画面。記事の札が、金と青緑の 2 つの陣営に分かれて向かい合い、指した札の輪が 100% まで満ちる */
export const RiftAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  return (
    <section id="analysis" className="rf-section rf-analysis">
      <header>
        <RiftTitle>{t.title}</RiftTitle>
        <p className="rf-lead">{t.lead}</p>
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
      </header>
      <ul className="rf-loading">
        {ARTICLES.map(article => (
          <li key={article.id}>
            <button type="button" onClick={() => onOpen(article.id)}>
              <img src={assetUrl(article.cover)} alt="" loading="lazy" />
              <span><small>{article.game[locale]}</small><strong>{phrase(article.title[locale])}</strong></span>
              <i aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};
