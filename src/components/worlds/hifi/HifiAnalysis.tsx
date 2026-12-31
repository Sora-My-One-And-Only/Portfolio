import { useEffect, useRef, useState, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { HIFI_WORDS } from '../../../content/world-words/hifi';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { link, WIDE } from '../../../lib/hifi/link';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Cap, Cell, Leaf, Title } from './HifiBits';

const MANY = GAME_ANALYSES.length, SIDE = MANY / 2;
/** 最後に見ていた記事 */
let last = 0;
/** 曲名の列に出す、短い呼び名 */
const short = (game: string) => { const all = game.split(/\s*\/\s*|・/); return all.length > 2 ? all[0].replace(/\s*\d+$/, '') : all[0]; };
const Tale: FC<{ i: number; locale: Locale; old?: boolean; onOpen: () => void }> = ({ i, locale, old, onOpen }) => {
  const one = GAME_ANALYSES[i];
  return (
    <article className="hf-tale" data-old={old || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="hf-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="hf-summary">{one.summary[locale]}</p>
      <button type="button" className="btn-3d-primary" onClick={onOpen}>{HIFI_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    </article>
  );
};

/** ゲーム分析：12 本の記事は、1 枚のレコードの、A 面と B 面の 12 曲。選ぶと、針が移り、横長の絵が、こするように行き来して止まる */
export const HifiAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], w = HIFI_WORDS[locale], [index, setIndex] = useState(last), { now, before } = useSwap(index, MANY), one = GAME_ANALYSES[now], fresh = before !== now, list = useRef<HTMLDivElement>(null);
  useEffect(() => { if (link.tale !== index) { link.tale = index; link.scratch = performance.now(); } last = index; }, [index]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } }, open = () => { carry(document.querySelector('.hf-sleeve img:last-child'), '.world-hifi > div .card-3d-console > button > img', { ms: 820, className: 'hf-carried' }); onOpen(GAME_ANALYSES[now].id); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -SIDE, ArrowRight: SIDE }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); const next = (index + by + MANY) % MANY; pick(next); list.current?.querySelectorAll<HTMLElement>('button')[next]?.focus({ preventScroll: true }); };
  return (
    <Leaf id="analysis">
      <Title>{t.title}</Title><Cap className="hf-lead hf-analysis-lead" land={1}><p>{t.lead}</p></Cap>
      <button type="button" className="hf-sleeve" data-land={1} tabIndex={-1} aria-hidden="true" onClick={open}>{fresh && <img key={`old-${before}-${now}`} data-old src={assetUrl(GAME_ANALYSES[before].cover)} alt="" width={1920} height={620} draggable={false} />}<img key={now} data-fresh={fresh || undefined} src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
      <Cell name="deck" land={2} quad="0,0.02 1,0 0.93,1 0,0.98" />
      <Cap className="hf-tales" land={3}>{fresh && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} onOpen={open} /></Cap>
      <div className="hf-tracks" data-land={2} ref={list} role="group" aria-label={w.tracks} onKeyDown={keys}>{[0, 1].map(side => (
        <div key={side} className="hf-side"><p aria-hidden="true">{w.sides[side]}</p><ol start={side * SIDE + 1}>{GAME_ANALYSES.slice(side * SIDE, (side + 1) * SIDE).map((item, k) => { const i = side * SIDE + k; return <li key={item.id}><button type="button" aria-current={i === index || undefined} aria-label={item.game[locale]} onClick={() => (i === index ? open() : matchMedia(WIDE).matches ? pick(i) : onOpen(item.id))}><i aria-hidden="true">{i + 1}</i><span>{short(item.game[locale])}</span></button></li>; })}</ol></div>
      ))}</div>
      <button type="button" className="btn-3d-secondary hf-all" data-land={4} onClick={() => onOpen()}>{t.readAll}</button>
    </Leaf>
  );
};
