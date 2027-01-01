import { useEffect, useState, type CSSProperties, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { allArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { HIFI_WORDS } from '../../../content/world-words/hifi';
import { WORLD_COPY } from '../../../content/worlds';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { link, SIDE, WIDE } from '../../../lib/hifi/link';
import { phrase } from '../../../lib/phrase';
import { shortGame } from '../../../lib/short-game';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { useLeaves } from '../useLeaves';
import { Cap, Cell, Leaf, Title } from './HifiBits';

const ARTICLES = allArticles('hifi'), MANY = ARTICLES.length;
/** 最後に見ていた記事 */
let last = 0;
const Tale: FC<{ i: number; locale: Locale; old?: boolean; onOpen: () => void }> = ({ i, locale, old, onOpen }) => {
  const one = ARTICLES[i];
  return (
    <article className="hf-tale" data-old={old || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="hf-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="hf-summary">{one.summary[locale]}</p>
      <button type="button" className="btn-3d-primary" onClick={onOpen}>{HIFI_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    </article>
  );
};

/** ゲーム分析：記事は、レコードの曲。片面に 6 曲ずつで、札を押すと、盤が裏返る。曲を選ぶと、針が移り、横長の絵が、こするように行き来して止まる */
export const HifiAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], w = HIFI_WORDS[locale], [index, setIndex] = useState(last), { now, before } = useSwap(index, MANY), one = ARTICLES[now], fresh = before !== now;
  useEffect(() => {
    last = index;
    if (link.tale === index) return;
    if (Math.floor(link.tale / SIDE) !== Math.floor(index / SIDE)) link.flip = performance.now();
    link.tale = index; link.scratch = performance.now();
  }, [index]);
  const pick = (i: number) => { if (i !== index) { soundFX.playTurn(); setIndex(i); } }, open = () => { carry(document.querySelector('.hf-sleeve img:last-child'), '.world-hifi > div .card-3d-console > button > img', { ms: 820, className: 'hf-carried' }); onOpen(ARTICLES[now].id); };
  const { page, pages, from, to, turn, list, keys } = useLeaves<HTMLOListElement>(MANY, SIDE, index, pick), name = (side: number) => String.fromCharCode(65 + side);
  return (
    <Leaf id="analysis">
      <Title>{t.title}</Title><Cap className="hf-lead hf-analysis-lead" land={1}><p>{t.lead}</p></Cap>
      <button type="button" className="hf-sleeve" data-land={1} tabIndex={-1} aria-hidden="true" onClick={open}>{fresh && <img key={`old-${before}-${now}`} data-old src={assetUrl(ARTICLES[before].cover)} alt="" width={1920} height={620} draggable={false} />}<img key={now} data-fresh={fresh || undefined} src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
      <Cell name="deck" land={2} quad="0,0.02 1,0 0.93,1 0,0.98" />
      <Cap className="hf-tales" land={3}>{fresh && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} onOpen={open} /></Cap>
      <div className="hf-tracks" data-land={2}>
        {pages > 1 && <div className="hf-sides" role="group" aria-label={WORLD_COPY[locale].leaves}>{Array.from({ length: pages }, (_, side) => <button key={side} type="button" aria-pressed={side === page} onClick={() => turn(side)}><i aria-hidden="true" />{w.side(name(side))}</button>)}</div>}
        <ol key={page} ref={list} start={from + 1} aria-label={w.tracks} onKeyDown={keys}>{ARTICLES.slice(from, to).map((item, k) => { const i = from + k; return <li key={item.id} style={{ '--i': k } as CSSProperties}><button type="button" aria-current={i === index || undefined} onClick={() => (i === index ? open() : matchMedia(WIDE).matches ? pick(i) : onOpen(item.id))}><i aria-hidden="true">{name(page)}{k + 1}</i><span>{phrase(item.title[locale])}</span><small>{shortGame(item.game[locale])}</small></button></li>; })}</ol>
      </div>
      <button type="button" className="btn-3d-secondary hf-all" data-land={4} onClick={() => onOpen()}>{t.readAll}</button>
    </Leaf>
  );
};
