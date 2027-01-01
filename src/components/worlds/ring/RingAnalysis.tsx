import { useState, type FC } from 'react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import type { AnalysisProps } from '../props';
import { Discovered } from './Discovered';
import { RingWall, RingWallSign } from './RingEggs';

const ARTICLES = frontArticles('ring');

/** はじめに霧の中に見えている記事（ELDEN RING の地下墓の記事） */
const FIRST = Math.max(0, ARTICLES.findIndex(article => article.id.startsWith('elden-ring')));

/** ゲーム分析：強敵の間の入口。記事が、強敵の名前と体力の帯で並び、指した 1 本の景色が、入口の霧の中に浮かぶ */
export const RingAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  const [facing, setFacing] = useState(FIRST);
  return (
    <section id="analysis" className="rg-analysis">
      <div className="rg-vision" aria-hidden="true">
        {ARTICLES.map((article, i) => <img key={article.id} src={assetUrl(article.cover)} alt="" loading="lazy" width={1920} height={620} data-on={i === facing || undefined} />)}
      </div>
      <header>
        <Discovered>{t.title}</Discovered>
        <p className="rg-lead">{t.lead}</p>
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
      </header>
      <RingWall locale={locale} />
      <RingWallSign locale={locale} />
      <ul className="rg-foes">
        {ARTICLES.map((article, i) => (
          <li key={article.id}>
            <button type="button" data-on={i === facing || undefined} onPointerEnter={() => setFacing(i)} onFocus={() => setFacing(i)} onClick={() => onOpen(article.id)}>
              <small>{article.game[locale]}</small><strong>{phrase(article.title[locale])}</strong><i aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};
