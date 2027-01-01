import { useState, type CSSProperties, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { ARC_WORDS } from '../../../content/world-words/arc';
import { deck, LANES, lineOf, STATIONS } from '../../../lib/arc/deck';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Slid } from './ArcBits';

const ARTICLES = frontArticles('arc');

/** 最後に見ていた記事。戻ったときに、同じ駅を見せる */
let last = 0;

/** ゲーム分析：4 つの線に分かれた路線図。駅の 1 つずつが記事で、うさぎの車が、選んだ駅まで走る */
export const ArcAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], words = ARC_WORDS[locale], [now, setNow] = useState(last), one = ARTICLES[now];
  deck.stop = now;
  const pick = (i: number) => { if (i === now) return; last = i; setNow(i); soundFX.playTurn(); };
  const open = () => { carry(document.querySelector('.ar-report-shot img'), '.world-arc > div .card-3d-console > button > img', { ms: 820, className: 'ar-carried' }); onOpen(one.id); };
  return (
    <section id="analysis" className="ar-analysis ar-paper">
      <Slid className="ar-analysis-head"><h2 className="ar-title">{t.title}</h2><p className="ar-lead">{t.lead}</p></Slid>
      <div className="ar-report" style={{ '--lane': LANES[lineOf(now)] } as CSSProperties}>
        <button type="button" className="ar-report-shot" key={one.id} tabIndex={-1} aria-hidden="true" onClick={open}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
        <div className="ar-report-words" key={now}><p className="ar-kind">{one.game[locale]}</p><h3>{phrase(one.title[locale])}</h3></div>
        <p className="ar-ways"><button type="button" className="btn-3d-primary" onClick={open}>{words.read}<ArrowRight className="h-4 w-4 shrink-0" /></button><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></p>
      </div>
      <ol className="ar-map" aria-label={words.map}>
        {ARTICLES.map((item, i) => <li key={item.id} data-line={lineOf(i)} style={{ '--lane': LANES[lineOf(i)], '--at': `${STATIONS[i][1]}%` } as CSSProperties}><button type="button" aria-current={i === now || undefined} aria-label={`${item.game[locale]}：${item.title[locale]}`} onClick={() => (i === now ? open() : pick(i))}><i data-run={`stop-${i}`} aria-hidden="true" /><span>{item.game[locale]}</span></button></li>)}
      </ol>
    </section>
  );
};
