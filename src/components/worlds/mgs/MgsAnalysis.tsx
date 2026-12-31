import { useEffect, useState, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { MGS_WORDS } from '../../../content/world-words/mgs';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { link } from '../../../lib/mgs/link';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Band, Title } from './MgsBits';

const MANY = GAME_ANALYSES.length;
/** 最後に見ていた記事 */
let last = 0;
/** 名前の列に出す、短い呼び名 */
const short = (game: string) => { const all = game.split(/\s*\/\s*|・/); return all.length > 2 ? all[0].replace(/\s*\d+$/, '') : all[0]; };
const Tale: FC<{ i: number; locale: Locale; old?: boolean; onOpen: () => void }> = ({ i, locale, old, onOpen }) => {
  const one = GAME_ANALYSES[i];
  return (
    <article className="mg-tale" data-old={old || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="mg-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="mg-summary">{one.summary[locale]}</p>
      <button type="button" className="btn-3d-primary" onClick={onOpen}>{MGS_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    </article>
  );
};

/** ゲーム分析：幌の中の、小さな映画館。12 本の記事は、終わりに流れる出演者の名前のように並び、題名と要約は、字幕として出る */
export const MgsAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], [index, setIndex] = useState(last), { now, before } = useSwap(index, MANY), one = GAME_ANALYSES[now], fresh = before !== now;
  useEffect(() => { last = index; link.tale = index; }, [index]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } }, open = () => { carry(document.querySelector('.mg-film img:last-child'), '.world-mgs > div .card-3d-console > button > img', { ms: 860, className: 'mg-carried' }); onOpen(GAME_ANALYSES[now].id); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); pick(index + by); };
  return (
    <section id="analysis" className="mg-chapter mg-analysis">
      <div className="mg-stage"><Band />
        <div className="mg-in">
          <button type="button" className="mg-film" data-hold tabIndex={-1} aria-hidden="true" onClick={open}>{fresh && <img key={`old-${before}-${now}`} data-old src={assetUrl(GAME_ANALYSES[before].cover)} alt="" width={1920} height={620} draggable={false} />}<img key={now} data-fresh={fresh || undefined} src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
          <header className="mg-head"><Title no={3}>{t.title}</Title><p className="mg-lead">{t.lead}</p></header>
          <div className="mg-cast"><ol aria-label={MGS_WORDS[locale].cast} onKeyDown={keys}>{GAME_ANALYSES.map((item, i) => <li key={item.id}><button type="button" aria-current={i === index || undefined} aria-label={item.game[locale]} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) pick(i); }} onClick={() => (i === index ? open() : pick(i))}><span>{short(item.game[locale])}</span></button></li>)}</ol><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></div>
          <div className="mg-tales">{fresh && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} onOpen={open} /></div>
        </div>
      </div>
    </section>
  );
};
