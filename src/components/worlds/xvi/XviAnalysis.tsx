import { useState, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { XVI_WORDS } from '../../../content/world-words/xvi';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import { deck } from '../../../lib/xvi/deck';
import type { AnalysisProps } from '../props';
import { roman, XviTitle } from './XviTitle';

const ARTICLES = frontArticles('xvi');

/** 最後に見ていた記事。戻ったときに、同じ所を見せる */
let last = 0;

/** ゲーム分析：結晶は、もう割れている。ローマ数字を選ぶと、宙のかけらが集まって、その記事の絵に組み上がる */
export const XviAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], words = XVI_WORDS[locale], [now, setNow] = useState(last), one = ARTICLES[now];
  deck.cover = assetUrl(one.cover);
  const pick = (i: number) => { if (i === now) return; last = i; setNow(i); soundFX.playTurn(); };
  const open = () => { carry(document.querySelector('.xv-mirror img'), '.world-xvi > div .card-3d-console > button > img', { ms: 820, className: 'xv-carried' }); onOpen(one.id); };
  return (
    <section id="analysis" className="xv-analysis">
      <div className="xv-analysis-head"><XviTitle>{t.title}</XviTitle><p className="xv-lead">{t.lead}</p><button type="button" className="xv-all" onClick={() => onOpen()}>{t.readAll}<ArrowRight aria-hidden="true" /></button></div>
      <button type="button" className="xv-mirror" data-near="3" data-sheet="mirror" tabIndex={-1} aria-hidden="true" onClick={open}><img key={now} src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
      <div className="xv-now" key={now}><p className="xv-kind">{one.game[locale]}</p><h3>{phrase(one.title[locale])}</h3><button type="button" className="btn-3d-primary" onClick={open}>{words.read}<ArrowRight className="h-4 w-4 shrink-0" /></button></div>
      <ol className="xv-count">
        {ARTICLES.map((item, i) => (
          <li key={item.id}><button type="button" aria-current={i === now || undefined} aria-label={`${item.game[locale]}：${item.title[locale]}`} onPointerEnter={event => { if (event.pointerType === 'mouse') pick(i); }} onFocus={() => pick(i)} onClick={() => (i === now ? open() : pick(i))}><b>{roman(i + 1)}</b><span>{item.game[locale]}</span></button></li>
        ))}
      </ol>
    </section>
  );
};
