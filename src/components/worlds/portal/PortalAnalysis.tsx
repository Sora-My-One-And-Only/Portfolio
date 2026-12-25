import { useState, type FC } from 'react';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import type { AnalysisProps } from '../props';
import { Ascii } from './Ascii';

/** ゲーム分析：明かりの落ちた部屋の、琥珀色の文字の端末。左に題名の一覧、右上に選んだ記事、右下に、文字で描いたその絵 */
export const PortalAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  const [active, setActive] = useState(0);
  const article = GAME_ANALYSES[active];
  return (
    <section id="analysis" className="pt-room-section">
      <div className="pt-stage pt-analysis">
        <div className="pt-terminal" data-sheet="terminal">
          <div className="pt-list">
            <h2>{t.title}</h2>
            <p>{t.lead}</p>
            <ol>
              {GAME_ANALYSES.map((one, i) => (
                <li key={one.id}>
                  <button type="button" data-on={i === active || undefined} onClick={() => onOpen(one.id)} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                    <i aria-hidden="true">{String(i + 1).padStart(2, '0')}</i>{phrase(one.title[locale])}
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" className="pt-all" onClick={() => onOpen()}>&gt; {t.readAll}<b aria-hidden="true" /></button>
          </div>
          <div className="pt-record" key={article.id} aria-hidden="true">
            <p>{article.game[locale]}</p>
            <strong>{phrase(article.title[locale])}</strong>
            <p>{article.summary[locale]}</p>
          </div>
          <Ascii src={assetUrl(article.cover)} />
        </div>
      </div>
    </section>
  );
};
