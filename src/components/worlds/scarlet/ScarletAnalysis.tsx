import { useState, type CSSProperties, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { SCARLET_WORDS } from '../../../content/world-words/scarlet';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { link, SIDE } from '../../../lib/scarlet/link';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { CutTitle, ScarletSpot, Socket, Torn } from './ScarletBits';

const ARTICLES = frontArticles('scarlet');

/** 最後に見ていた記事。戻ったときに、同じ所を光らせる */
let last = 0;

/** ゲーム分析：三角の網で組んだうさぎの頭が、記事の地図。名前を押すと、てっぺんの差し込みから、その記事まで光が通る */
export const ScarletAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], words = SCARLET_WORDS[locale], [now, setNow] = useState(last), one = ARTICLES[now];
  link.node = now;
  const pick = (i: number) => { if (i === now) return; last = i; setNow(i); soundFX.playTurn(); };
  const open = () => { carry(document.querySelector('.sc-report-shot img'), '.world-scarlet > div .card-3d-console > button > img', { ms: 820, className: 'sc-carried' }); onOpen(one.id); };
  return (
    <section id="analysis" className="sc-analysis">
      <Torn className="sc-analysis-head"><CutTitle>{t.title}</CutTitle><p className="sc-lead">{t.lead}</p></Torn>
      <i className="sc-mind" data-view="mind" aria-hidden="true" /><Socket rope="mind" live className="sc-crown" />
      <div className="sc-report">
        <button type="button" className="sc-report-shot" key={one.id} tabIndex={-1} aria-hidden="true" onClick={open}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
        <div className="sc-report-words" key={now}><p className="sc-kind">{one.game[locale]}</p><h3>{phrase(one.title[locale])}</h3></div>
        <p className="sc-ways"><button type="button" className="btn-3d-primary" onClick={open}>{words.read}<ArrowRight className="h-4 w-4 shrink-0" /></button><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></p>
      </div>
      <ol className="sc-nodes" aria-label={words.map}>
        {ARTICLES.map((item, i) => <li key={item.id} data-side={i < SIDE ? 'left' : 'right'} style={{ '--y': i % SIDE } as CSSProperties}><button type="button" data-node={i} aria-current={i === now || undefined} aria-label={`${item.game[locale]}：${item.title[locale]}`} onClick={() => (i === now ? open() : pick(i))}><span>{item.game[locale]}</span></button></li>)}
      </ol>
      <i className="sc-path" data-view="path" aria-hidden="true" />
      <ScarletSpot egg="pot" label={words.eggs.pot} />
    </section>
  );
};
