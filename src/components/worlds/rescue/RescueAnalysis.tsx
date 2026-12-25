import { useState, type FC } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import type { AnalysisProps } from '../props';

/** ゲーム分析：青い火の灯る、武器商人の屋台。左が品書き、右が、いま手に取っている 1 本 */
export const RescueAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  const [at, setAt] = useState(0);
  const article = GAME_ANALYSES[at];
  return (
    <section id="analysis" className="rs-screen">
      <div className="rs-stage rs-stall">
        <div className="rs-wares">
          <h2>{t.title}</h2>
          <p>{t.lead}</p>
          <ol>
            {GAME_ANALYSES.map((one, i) => (
              <li key={one.id}>
                <button type="button" data-on={i === at || undefined} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => onOpen(one.id)}>
                  <img src={assetUrl(one.cover)} alt="" loading="lazy" />
                  <span>{phrase(one.title[locale])}</span><small>{one.game[locale]}</small>
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
        </div>
        <button key={at} type="button" className="rs-ware" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(article.id)}>
          <img src={assetUrl(article.cover)} alt="" />
          <em>{article.game[locale]}</em>
          <strong>{phrase(article.title[locale])}<ArrowUpRight /></strong>
          <span>{article.summary[locale]}</span>
        </button>
      </div>
    </section>
  );
};
