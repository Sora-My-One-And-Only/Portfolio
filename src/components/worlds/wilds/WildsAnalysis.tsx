import { useEffect, useRef, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { WILDS_WORDS } from '../../../content/world-words/wilds';
import { useGlide } from '../../../hooks/useGlide';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { shortGame } from '../../../lib/short-game';
import { soundFX } from '../../../lib/sound';
import { strung } from '../../../lib/wilds/cord';
import { link } from '../../../lib/wilds/link';
import type { AnalysisProps } from '../props';
import { Band, Prop, Title } from './WildsBits';

const ARTICLES = frontArticles('wilds');
const MANY = ARTICLES.length;
/** 最後に見ていた記事 */
let last = 0;
const Log: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: () => void }> = ({ i, locale, old, way, onOpen }) => {
  const one = ARTICLES[i];
  return (
    <article className="mw-log" data-old={old || undefined} inert={old} aria-hidden={old || undefined} style={{ '--way': way } as object}>
      <button type="button" className="mw-photo" tabIndex={-1} aria-hidden="true" onClick={onOpen}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
      <div className="mw-note"><p className="mw-game">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="mw-summary">{one.summary[locale]}</p></div>
      <button type="button" className="btn-3d-primary" onClick={onOpen}>{WILDS_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    </article>
  );
};

/** ゲーム分析：嵐の中の調査記録。革ひもに通した骨の札をたぐると、遠くで雷が落ちて、次の記録が照らし出される */
export const WildsAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], rope = useRef<HTMLOListElement>(null);
  const { at, bind, go, index } = useGlide({ count: MANY, start: last, loop: true, unit: () => (rope.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 180, spring: { stiffness: 120, damping: 19, mass: 1 }, onTurn: i => { last = i; link.strikes++; soundFX.playTurn(); } }), { now, before, way } = useSwap(index, MANY);
  useEffect(() => strung(rope.current!.parentElement!, at), [at]);
  const open = (i: number) => { carry(document.querySelector('.mw-log:not([data-old]) .mw-photo img'), '.world-wilds > div .card-3d-console > button > img', { ms: 820, className: 'mw-carried' }); onOpen(ARTICLES[i].id); };
  return (
    <section id="analysis" className="mw-chapter mw-analysis">
      <div className="mw-stage"><Band />
        <div className="mw-field">
          <div className="mw-mast"><Title>{t.title}</Title><p className="mw-lead">{t.lead}</p><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></div>
          <div className="mw-logs">{before !== now && <Log key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={() => {}} />}<Log key={now} i={now} locale={locale} way={way} onOpen={() => open(now)} /></div>
        </div>
        <div className="mw-cord" {...bind}>
          <Prop of="cord" className="mw-cord-line" />
          <ol ref={rope} aria-label={WILDS_WORDS[locale].tags}>{ARTICLES.map((one, i) => <li key={one.id} data-tag><button type="button" data-hung aria-current={i === index || undefined} aria-label={one.game[locale]} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) go(i); }} onClick={() => (i === index ? open(i) : go(i))}><Prop of={`tag-${i % 3}`} /><span>{shortGame(one.game[locale])}</span></button></li>)}</ol>
        </div>
      </div>
    </section>
  );
};
