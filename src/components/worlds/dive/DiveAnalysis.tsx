import { useState, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { DIVE_WORDS } from '../../../content/world-words/dive';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { deck } from '../../../lib/dive/deck';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { DiveTape, DiveTitle, Dropped } from './DiveBits';

const ARTICLES = frontArticles('dive');

/** 最後に見ていた記事。戻ったときに、同じ星を見せる */
let last = 0;

/** ゲーム分析：艦橋の星図。1 つの星が 1 本の記事。選んだ星が左へ回ってきて、黄色に塗り替わる */
export const DiveAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], words = DIVE_WORDS[locale], [now, setNow] = useState(last), one = ARTICLES[now];
  deck.star = now;
  const pick = (i: number) => { if (i === now) return; last = i; setNow(i); soundFX.playTurn(); };
  const open = () => { carry(document.querySelector('.dv-report img'), '.world-dive > div .card-3d-console > button > img', { ms: 760, className: 'dv-carried' }); onOpen(one.id); };
  return (
    <section id="analysis" className="dv-analysis">
      <DiveTape n={3} />
      <Dropped className="dv-analysis-head"><DiveTitle>{t.title}</DiveTitle><p className="dv-lead">{t.lead}</p></Dropped>
      <div className="dv-report">
        <button type="button" className="dv-report-shot" key={one.id} tabIndex={-1} aria-hidden="true" onClick={open}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
        <div className="dv-report-words" key={now}><p className="dv-kind">{one.game[locale]}</p><h3>{phrase(one.title[locale])}</h3></div>
        <p className="dv-report-ways"><button type="button" className="btn-3d-primary" onClick={open}>{words.read}<ArrowRight className="h-4 w-4 shrink-0" /></button><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></p>
      </div>
      <ol className="dv-stars" data-near="3">
        {ARTICLES.map((item, i) => <li key={item.id} data-place={`star-${i}`}><button type="button" aria-current={i === now || undefined} aria-label={`${item.game[locale]}：${item.title[locale]}`} onClick={() => (i === now ? open() : pick(i))}><span>{item.game[locale]}</span></button></li>)}
      </ol>
    </section>
  );
};
