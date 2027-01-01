import { useState, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { NIER_WORDS } from '../../../content/world-words/nier';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Skyline } from './Skyline';

const ARTICLES = frontArticles('nier');

/** 最後に見ていた記事。戻ったときに、同じ所を見せる */
let last = 0;

/** ゲーム分析：下に、記事の数だけ建物が並ぶ。上に、いま指している 1 本の記録 */
export const NierAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], [now, setNow] = useState(last), one = ARTICLES[now];
  const pick = (i: number) => { if (i === now) return; last = i; setNow(i); soundFX.playTurn(); };
  const open = () => { carry(document.querySelector('.ni-cover-strip img'), '.world-nier > div .card-3d-console > button > img', { ms: 720, className: 'ni-carried' }); onOpen(one.id); };
  return (
    <section id="analysis" className="ni-analysis">
      <div className="ni-analysis-head" data-clear>
        <h2 className="ni-heading">{t.title}</h2>
        <p className="ni-lead">{t.lead}</p>
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
      </div>
      <article className="ni-article" data-clear>
        <button type="button" className="ni-cover-strip" tabIndex={-1} aria-hidden="true" onClick={open}><img key={now} src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
        <div key={now}><p className="ni-kind">{one.game[locale]}</p><h3>{phrase(one.title[locale])}</h3></div>
        <button type="button" className="btn-3d-primary" onClick={open}>{NIER_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
      </article>
      <Skyline locale={locale} now={now} onPick={pick} onOpen={open} />
    </section>
  );
};
