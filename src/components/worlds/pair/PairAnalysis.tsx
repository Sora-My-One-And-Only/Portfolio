import type { FC } from 'react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import type { AnalysisProps } from '../props';
import { PairTitle } from './PairTitle';

const ARTICLES = frontArticles('pair');

/** ゲーム分析：記事を 1 組ずつ縫い合わせた、1 枚のキルト。絵の布と題名の布が、市松に並ぶ */
export const PairAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  return (
    <section id="analysis" className="pr-analysis">
      <header>
        <PairTitle>{t.title}</PairTitle>
        <p className="pr-lead">{t.lead}</p>
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
      </header>
      <ul className="pr-quilt">
        {ARTICLES.map(article => (
          <li key={article.id}>
            <button type="button" onClick={() => onOpen(article.id)}>
              <span className="pr-patch"><img src={assetUrl(article.cover)} alt="" style={{ objectPosition: article.focus }} loading="lazy" /></span>
              <span className="pr-patch pr-cloth"><small>{phrase(article.game[locale], locale)}</small><strong>{phrase(article.title[locale], locale)}</strong></span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};
