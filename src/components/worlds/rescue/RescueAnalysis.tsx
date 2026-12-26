import { useState, type FC } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import { RESCUE_WORDS } from '../../../content/world-words/rescue';
import { Egg } from '../Egg';
import type { AnalysisProps } from '../props';
import { useTold } from '../useTold';
import { Caption } from './Caption';

/** ゲーム分析：青い火の灯る、武器商人の屋台。左が品書き、右が、いま手に取っている 1 本 */
export const RescueAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  const [at, setAt] = useState(0);
  const article = GAME_ANALYSES[at];
  // 青い火に触れると、武器商人が出てくる（lib/stage/rescue/merchant.ts）。何回目のひとことかが届く
  const words = RESCUE_WORDS[locale], said = Number(useTold('dealer'));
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
          <img src={assetUrl(article.cover)} alt="" width={1920} height={620} />
          <em>{article.game[locale]}</em>
          <strong>{phrase(article.title[locale])}<ArrowUpRight /></strong>
          <span>{article.summary[locale]}</span>
        </button>
        <Egg name="flame" label={words.flame} room={3} size={110} wide />
        {said > 0 && <Egg name="dealer" label={words.dealer} room={3} size={300} wide />}
        <Caption line={said ? words.deals[(said - 1) % words.deals.length] : ''} turn={said} />
      </div>
    </section>
  );
};
