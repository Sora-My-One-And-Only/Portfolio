import { useState, type CSSProperties, type FC } from 'react';
import mill from '../../../assets/textures/sky/isle-mill.webp';
import rock from '../../../assets/textures/sky/isle-rock.webp';
import ruin from '../../../assets/textures/sky/isle-ruin.webp';
import town from '../../../assets/textures/sky/isle-town.webp';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import { shortGame } from '../../../lib/short-game';
import type { AnalysisProps } from '../props';
import { SkyDoodle } from './SkyDoodle';
import { SkyTitle } from './SkyTitle';
import { SkySheet } from './SkyVoyage';

const ARTICLES = frontArticles('sky');

/** 地図の上の、島の場所（横・縦の割合）。map.webp に刷ってある航路と同じ並び */
const PORTS = [
  [205, 556], [884, 528], [1560, 566],
  [1548, 936], [876, 908], [200, 940],
].map(([x, y]) => ({ '--x': `${x / 22}%`, '--y': `${y / 13}%` }) as CSSProperties);
const ISLES = [town, mill, ruin, rock, town, mill];

/** ゲーム分析：空図。航路でつながった 6 つの島が記事で、指すと島に色が付き、上の欄に絵とあらすじが出る */
export const SkyAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  const [open, setOpen] = useState(0);
  const article = ARTICLES[open];
  return (
    <SkySheet id="analysis" className="sk-analysis">
      <div className="sk-map">
        <header>
          <SkyTitle>{t.title}</SkyTitle>
          <p className="sk-lead">{t.lead}</p>
          <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
        </header>
        <figure key={article.id} aria-hidden="true">
          <img src={assetUrl(article.cover)} alt="" />
          <figcaption>{article.summary[locale]}</figcaption>
        </figure>
        <ol>
          {ARTICLES.map((one, i) => (
            <li key={one.id} style={PORTS[i]}>
              <button type="button" data-on={i === open || undefined} onPointerEnter={() => setOpen(i)} onFocus={() => setOpen(i)} onClick={() => onOpen(one.id)}>
                <img src={ISLES[i % ISLES.length]} alt="" />
                <span><small>{shortGame(one.game[locale])}</small><strong>{phrase(one.title[locale])}</strong></span>
              </button>
            </li>
          ))}
        </ol>
        <SkyDoodle locale={locale} />
      </div>
    </SkySheet>
  );
};
