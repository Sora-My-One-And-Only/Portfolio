import type { FC } from 'react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import type { AnalysisProps } from '../props';
import { HiddenEgg } from './eggs';
import { PixelImage } from './PixelImage';
import { PixelText } from './PixelText';
import { Candles } from './WellSecrets';

const ARTICLES = frontArticles('well');

/** ゲーム分析：孔雀の部屋の棚。記事が、棚の上の品物のように並ぶ */
export const WellAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  return (
    <section id="analysis" className="wl-section wl-analysis">
      <header>
        <h2><PixelText text={t.title} /></h2>
        <p className="wl-lead">{t.lead}</p>
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll} ▶</button>
      </header>
      <ul className="wl-shelves">
        {ARTICLES.map(article => (
          <li key={article.id}>
            <button type="button" onClick={() => onOpen(article.id)}>
              <span className="wl-thing"><PixelImage src={assetUrl(article.cover)} focus={article.focus} coarse={64} /><img src={assetUrl(article.cover)} alt="" style={{ objectPosition: article.focus }} loading="lazy" /></span>
              <span className="wl-label"><small>{article.game[locale]}</small><strong>{article.title[locale]}</strong></span>
            </button>
          </li>
        ))}
      </ul>
      <Candles room={3} locale={locale} />
      <HiddenEgg n={3} locale={locale} />
    </section>
  );
};
