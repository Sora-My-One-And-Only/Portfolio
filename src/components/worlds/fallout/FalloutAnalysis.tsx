import { useEffect, useState, type CSSProperties, type FC } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { allArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { FALLOUT_WORDS } from '../../../content/world-words/fallout';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { bring } from '../../../lib/fallout/cover';
import { phrase } from '../../../lib/phrase';
import { shortGame } from '../../../lib/short-game';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { useLeaves } from '../useLeaves';
import { Band, Pane } from './FalloutBits';

const ARTICLES = allArticles('fallout'), MANY = ARTICLES.length, /** 新聞の 1 つの面に載せる見出し（world-fallout-wide.css の .fo-index とそろえる） */ ROWS = 6;
/** 最後に見ていた記事 */
let last = 0;
const Tale: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: () => void }> = ({ i, locale, old, way, onOpen }) => {
  const one = ARTICLES[i];
  return (
    <article className="fo-tale" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="fo-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3>
      <button type="button" className="fo-photo" tabIndex={-1} aria-hidden="true" onClick={onOpen}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
      <p className="fo-summary">{one.summary[locale]}</p>
      <button type="button" className="btn-3d-primary" onClick={onOpen}>{FALLOUT_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    </article>
  );
};

/** ゲーム分析：街角の新聞売り場。記事は、1 部の新聞の見出しになっていて、6 本ずつ、1 面・2 面…に載っている。右の欄の下の「2面へ続く」でめくる */
export const FalloutAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], w = FALLOUT_WORDS[locale], [index, setIndex] = useState(last), { now, before, way } = useSwap(index, MANY);
  useEffect(() => { last = index; }, [index]);
  const pick = (i: number) => { if (i !== index) { soundFX.playTurn(); setIndex(i); } }, open = () => { bring(document.querySelector('.fo-tale:not([data-old]) .fo-photo img'), '.world-fallout > div .card-3d-console > button > img'); onOpen(ARTICLES[now].id); };
  // 最後の面まで来たら、1 面へ戻す
  const { page, pages, from, to, turn, list, keys } = useLeaves<HTMLOListElement>(MANY, ROWS, index, pick), next = (page + 1) % pages;
  return (
    <section id="analysis" className="fo-chapter fo-analysis">
      <div className="fo-stage"><Band />
        <div className="fo-in"><Pane />
          <div className="fo-daily" data-field="white 0 3 2">
            <header><i aria-live="polite">{w.leaf(page + 1)}</i><h2 className="fo-masthead">{t.title}</h2><i aria-hidden="true">{w.price}</i></header>
            <div className="fo-line"><p className="fo-lead">{t.lead}</p><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></div>
            <div className="fo-tales">{before !== now && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
            <div className="fo-column">
              <ol key={page} className="fo-index" ref={list} start={from + 1} aria-label={w.index} onKeyDown={keys}>{ARTICLES.slice(from, to).map((one, row) => { const i = from + row; return <li key={one.id} style={{ '--i': row } as CSSProperties}><button type="button" aria-current={i === index || undefined} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) pick(i); }} onClick={() => (i === index ? open() : pick(i))}><b aria-hidden="true">{i + 1}</b><small>{shortGame(one.game[locale])}</small><span>{phrase(one.title[locale])}</span></button></li>; })}</ol>
              {pages > 1 && <button type="button" className="fo-turn" onClick={() => turn(next)}>{next < page && <ArrowLeft />}{next > page ? w.more(next + 1) : w.back(next + 1)}{next > page && <ArrowRight />}</button>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
