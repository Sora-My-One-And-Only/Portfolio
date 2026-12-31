import { useEffect, useState, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { FALLOUT_WORDS } from '../../../content/world-words/fallout';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { bring } from '../../../lib/fallout/cover';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Band, Pane } from './FalloutBits';

const MANY = GAME_ANALYSES.length;
/** 最後に見ていた記事 */
let last = 0;
const Tale: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: () => void }> = ({ i, locale, old, way, onOpen }) => {
  const one = GAME_ANALYSES[i];
  return (
    <article className="fo-tale" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="fo-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3>
      <button type="button" className="fo-photo" tabIndex={-1} aria-hidden="true" onClick={onOpen}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
      <p className="fo-summary">{one.summary[locale]}</p>
      <button type="button" className="btn-3d-primary" onClick={onOpen}>{FALLOUT_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    </article>
  );
};

/** ゲーム分析：街角の新聞売り場。12 本の記事は、1 部の新聞の、1 面の見出しになっている */
export const FalloutAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], [index, setIndex] = useState(last), { now, before, way } = useSwap(index, MANY);
  useEffect(() => { last = index; }, [index]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } }, open = () => { bring(document.querySelector('.fo-tale:not([data-old]) .fo-photo img'), '.world-fallout > div .card-3d-console > button > img'); onOpen(GAME_ANALYSES[now].id); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); pick(index + by); };
  return (
    <section id="analysis" className="fo-chapter fo-analysis">
      <div className="fo-stage"><Band />
        <div className="fo-in"><Pane />
          <div className="fo-daily" data-field="white 0 3 2">
            <header><i aria-hidden="true">No.{MANY}</i><h2 className="fo-masthead">{t.title}</h2><i aria-hidden="true">{FALLOUT_WORDS[locale].price}</i></header>
            <div className="fo-line"><p className="fo-lead">{t.lead}</p><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></div>
            <div className="fo-tales">{before !== now && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
            <ol className="fo-index" aria-label={FALLOUT_WORDS[locale].index} onKeyDown={keys}>{GAME_ANALYSES.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) pick(i); }} onClick={() => (i === index ? open() : pick(i))}><b aria-hidden="true">{i + 1}</b><span>{one.game[locale]}</span></button></li>)}</ol>
          </div>
        </div>
      </div>
    </section>
  );
};
