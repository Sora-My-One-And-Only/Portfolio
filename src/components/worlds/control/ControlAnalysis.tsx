import { useEffect, useState, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { CONTROL_WORDS } from '../../../content/world-words/control';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { link } from '../../../lib/control/link';
import { phrase } from '../../../lib/phrase';
import { shortGame } from '../../../lib/short-game';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Band, Title } from './ControlBits';

const ARTICLES = frontArticles('control');
const MANY = ARTICLES.length;
/** 最後に見ていた記事 */
let last = 0;
const Tale: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: () => void }> = ({ i, locale, old, way, onOpen }) => {
  const one = ARTICLES[i];
  return (
    <article className="ct-note" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="ct-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="ct-summary">{one.summary[locale]}</p>
      <button type="button" className="btn-3d-primary" onClick={onOpen}>{CONTROL_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    </article>
  );
};

/** ゲーム分析：暗い映写室。光る台に並んだスライドから 1 枚を選ぶと、石の壁に、大きく映る */
export const ControlAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], [index, setIndex] = useState(last), { now, before, way } = useSwap(index, MANY), art = (i: number) => assetUrl(ARTICLES[i].cover);
  useEffect(() => { link.tale = index; last = index; }, [index]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } }, open = () => { carry(document.querySelector('.ct-screen img:last-child'), '.world-control > div .card-3d-console > button > img', { ms: 840, className: 'ct-carried' }); onOpen(ARTICLES[now].id); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); pick(index + by); };
  return (
    <section id="analysis" className="ct-chapter ct-analysis">
      <div className="ct-stage"><Band />
        <div className="ct-in" onKeyDown={keys}>
          <Title locale={locale}>{t.title}</Title>
          <button type="button" className="ct-screen" data-slab="screen" data-back={way < 0 || undefined} tabIndex={-1} aria-hidden="true" onClick={open}>{before !== now && <img key={`old-${before}-${now}`} data-old src={art(before)} alt="" draggable={false} />}<img key={now} data-fresh={before !== now || undefined} src={art(now)} alt="" draggable={false} /></button>
          <div className="ct-notes" data-slab="text">{before !== now && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
          <ol className="ct-slides" data-slab="table" aria-label={CONTROL_WORDS[locale].slides}>{ARTICLES.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} aria-label={one.game[locale]} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) pick(i); }} onClick={() => (i === index ? open() : pick(i))}><img src={art(i)} alt="" width={1920} height={620} loading="lazy" draggable={false} /><span aria-hidden="true">{shortGame(one.game[locale])}</span></button></li>)}</ol>
          <div className="ct-foot"><p className="ct-lead">{t.lead}</p><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></div>
        </div>
      </div>
    </section>
  );
};
