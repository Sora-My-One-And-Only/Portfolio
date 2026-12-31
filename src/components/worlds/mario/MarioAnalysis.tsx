import { useEffect, useRef, useState, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import hats from '../../../assets/scenes/mario/hats.webp';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { MARIO_WORDS } from '../../../content/world-words/mario';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { link, WIDE } from '../../../lib/mario/link';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Photo, Seat, Side, Title } from './MarioBits';

const MANY = GAME_ANALYSES.length, /** 棚の 1 面に挿してある枚数 */ TIERS = 4;
/** 最後に見ていた記事 */
let last = 0;
/** 名前の列に出す、短い呼び名 */
const short = (game: string) => { const all = game.split(/\s*\/\s*|・/); return all.length > 2 ? all[0].replace(/\s*\d+$/, '') : all[0]; };
const Tale: FC<{ i: number; locale: Locale; old?: boolean; fresh?: boolean; onOpen: () => void; onAll?: () => void }> = ({ i, locale, old, fresh, onOpen, onAll }) => {
  const one = GAME_ANALYSES[i];
  return (
    <article className="mo-tale" data-old={old || undefined} data-fresh={fresh || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="mo-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="mo-summary">{one.summary[locale]}</p>
      <div className="mo-reads"><button type="button" className="btn-3d-primary" onClick={onOpen}>{MARIO_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button><button type="button" className="btn-3d-secondary" onClick={onAll}>{ANALYSIS_COPY[locale].readAll}</button></div>
    </article>
  );
};

/** ゲーム分析：帽子屋の前の、くるくる回る絵はがきの棚。12 枚は、12 本の記事。選ぶと、棚がその面を向けて、1 枚を抜き出す */
export const MarioAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], w = MARIO_WORDS[locale], [index, setIndex] = useState(last), { now, before, way } = useSwap(index, MANY), one = GAME_ANALYSES[now], fresh = before !== now, list = useRef<HTMLOListElement>(null);
  useEffect(() => { link.tale = index; last = index; }, [index]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } }, open = () => { carry(document.querySelector('.mo-card > span:last-child img'), '.world-mario > div .card-3d-console > button > img', { ms: 840, className: 'mo-carried' }); onOpen(GAME_ANALYSES[now].id); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -TIERS, ArrowRight: TIERS }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); const next = (index + by + MANY) % MANY; pick(next); list.current?.querySelectorAll<HTMLElement>('button')[next]?.focus({ preventScroll: true }); };
  return (
    <Side id="analysis">
      <Photo name="hats" src={hats} size={[1500, 1200]} />
      <Title>{t.title}</Title><p className="mo-lead mo-analysis-lead">{t.lead}</p>
      <Seat name="rack" />
      <button type="button" className="mo-card" tabIndex={-1} aria-hidden="true" onClick={open}>{fresh && <span key={`old-${before}-${now}`} data-old data-way={way}><img src={assetUrl(GAME_ANALYSES[before].cover)} alt="" width={1920} height={620} draggable={false} /></span>}<span key={now} data-fresh={fresh || undefined} data-way={way}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></span></button>
      <div className="mo-tales">{fresh && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} fresh={fresh} onOpen={open} onAll={() => onOpen()} /></div>
      <ol className="mo-list" ref={list} aria-label={w.cards} onKeyDown={keys}>{GAME_ANALYSES.map((item, i) => <li key={item.id}><button type="button" aria-current={i === index || undefined} aria-label={item.game[locale]} onClick={() => (i === index ? open() : matchMedia(WIDE).matches ? pick(i) : onOpen(item.id))}><span>{short(item.game[locale])}</span></button></li>)}</ol>
    </Side>
  );
};
