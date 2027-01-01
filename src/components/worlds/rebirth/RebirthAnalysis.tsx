import type { FC } from 'react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import type { AnalysisProps } from '../props';

const ARTICLES = frontArticles('rebirth');

/** 札の右上に並べる、三角の印の数 */
const PIPS = [1, 2, 3, 3, 1, 2];

/** ゲーム分析：カードゲームの盤。手前へ傾いた盤のます目に、記事が札になって置いてある。指すと、札が盤から浮き上がる */
export const RebirthAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  return (
    <section id="analysis" className="rb-analysis">
      <header className="rb-window">
        <h2>{t.title}</h2>
        <p>{t.lead}</p>
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
      </header>
      <div className="rb-table">
        <ul className="rb-board">
          {ARTICLES.map((article, i) => (
            <li key={article.id}>
              <button type="button" onClick={() => onOpen(article.id)}>
                <img src={assetUrl(article.cover)} alt="" loading="lazy" decoding="async" />
                <b aria-hidden="true">{i + 1}</b>
                <i aria-hidden="true">{'▲'.repeat(PIPS[i % PIPS.length])}</i>
                <span><small>{article.game[locale]}</small><strong>{phrase(article.title[locale])}</strong></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
