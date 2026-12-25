import type { FC } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import { CyberHead } from './CyberHead';

/** トップページに載せる記事の数。タイルの割り付け（styles/world-cyber-sections.css の cy-tiles）と合わせる */
const SHOWN = 9;

/** ゲーム分析：大きさの違うタイル。絵は横長のまま切らずに見せ、題名は、絵に重ねずに下へ置く。ふだんは 1 色に沈み、指すと本来の色に戻る。最後の 1 枚が記事一覧の入口 */
export const CyberAnalysis: FC<{ locale: Locale; onOpen: (id?: string) => void }> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  return (
    <section id="analysis" className="cy-section">
      <CyberHead title={t.title} lead={t.lead} />
      <div className="cy-tiles">
        {GAME_ANALYSES.slice(0, SHOWN).map(article => (
          <button key={article.id} type="button" className="cy-tile" onClick={() => onOpen(article.id)}>
            <i><img src={assetUrl(article.cover)} alt="" loading="lazy" /></i>
            <span><small>{article.game[locale]}</small><strong>{phrase(article.title[locale])}</strong><em>{article.summary[locale]}</em></span>
          </button>
        ))}
        <button type="button" className="cy-tile cy-tile-all" onClick={() => onOpen()}>
          <strong>{t.readAll}</strong><ArrowRight className="h-8 w-8" />
        </button>
      </div>
    </section>
  );
};
