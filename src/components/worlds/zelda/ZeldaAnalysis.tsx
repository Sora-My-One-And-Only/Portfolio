import { useState, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { ZELDA_WORDS } from '../../../content/world-words/zelda';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { ZeldaSpot } from './ZeldaSpot';

const ARTICLES = frontArticles('zelda');

/** 最後に見ていた記事。戻ったときに、同じ所を見せる */
let last = 0;

/** ゲーム分析：丘の上に立つ石の壁。壁には、記事の数だけ絵がはまっていて、選んだ 1 枚が、上の大きな窓に映る */
export const ZeldaAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], words = ZELDA_WORDS[locale], [now, setNow] = useState(last), one = ARTICLES[now];
  const pick = (i: number) => { if (i === now) return; last = i; setNow(i); soundFX.playTurn(); };
  const open = () => { carry(document.querySelector('.ze-window img'), '.world-zelda > div .card-3d-console > button > img', { ms: 760, className: 'ze-carried' }); onOpen(one.id); };
  return (
    <section id="analysis" className="ze-analysis">
      <div className="ze-wall-layer" data-near="3">
        <div className="ze-wall" data-sheet="wall">
          <header><h2 className="ze-carved">{t.title}</h2><p>{t.lead}</p><button type="button" className="ze-all" onClick={() => onOpen()}>{t.readAll}<ArrowRight aria-hidden="true" /></button></header>
          <button type="button" className="ze-window" tabIndex={-1} aria-hidden="true" onClick={open}><img key={now} src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
          <div className="ze-now" key={now}><div><p className="ze-kind">{one.game[locale]}</p><h3>{phrase(one.title[locale])}</h3></div><button type="button" className="btn-3d-primary" onClick={open}>{words.read}<ArrowRight className="h-4 w-4 shrink-0" /></button></div>
          <ul>
            {ARTICLES.map((item, i) => <li key={item.id}><button type="button" aria-current={i === now || undefined} aria-label={`${item.game[locale]}：${item.title[locale]}`} onPointerEnter={event => { if (event.pointerType === 'mouse') pick(i); }} onFocus={() => pick(i)} onClick={() => (i === now ? open() : pick(i))}><img src={assetUrl(item.cover)} alt="" loading="lazy" draggable={false} style={{ objectPosition: item.focus }} /></button></li>)}
          </ul>
        </div>
      </div>
      <ZeldaSpot egg="boulder" label={words.eggs.boulder} />
    </section>
  );
};
