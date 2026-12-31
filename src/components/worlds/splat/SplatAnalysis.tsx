import { useEffect, useRef, useState, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { SPLAT_WORDS } from '../../../content/world-words/splat';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import { flood } from '../../../lib/splat/cover';
import { link, WIDE } from '../../../lib/splat/link';
import type { AnalysisProps } from '../props';
import { Ink, Road, Seat, Title } from './SplatBits';

const MANY = GAME_ANALYSES.length;
/** 名札に書く、短い名前。シリーズをまとめた記事は、番号も外す（全部の名前は、右の文章に出る） */
const short = (game: string) => { const all = game.split(/\s*\/\s*|・/); return all.length > 2 ? all[0].replace(/\s*\d+$/, '') : all[0]; };
/** 最後に見ていた記事 */
let last = 0;

/** ゲーム分析：大きな筆で払った、濃い墨。左に 12 本の名前、右に、横長のシールと、その話 */
export const SplatAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], [index, setIndex] = useState(last), [shown, setShown] = useState(last), [loaded, setLoaded] = useState(() => new Set([last])), plate = useRef<HTMLDivElement>(null), list = useRef<HTMLOListElement>(null);
  useEffect(() => { last = link.tale = index; if (index === shown) return; setLoaded(old => new Set(old).add(index)); const timer = window.setTimeout(() => flood.wash(plate.current, () => setShown(index)), 40); return () => clearTimeout(timer); }, [index, shown]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } }, open = () => { carry(plate.current?.querySelector('img[data-now]') ?? null, '.world-splat > div .card-3d-console > button > img', { ms: 860, className: 'sp-carried' }); onOpen(GAME_ANALYSES[shown].id); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); const next = (index + by + MANY) % MANY; pick(next); (list.current?.children[next]?.firstElementChild as HTMLElement | null)?.focus({ preventScroll: true }); };
  return (
    <section id="analysis" className="sp-chapter sp-analysis">
      <Title>{t.title}</Title>
      <Ink ink="b brush" className="sp-names"><ol ref={list} aria-label={SPLAT_WORDS[locale].names} onKeyDown={keys}>{GAME_ANALYSES.map((one, i) => <li key={one.id}><button type="button" aria-label={one.game[locale]} aria-current={i === index || undefined} onClick={() => (i === shown ? open() : matchMedia(WIDE).matches ? pick(i) : onOpen(one.id))}><span>{short(one.game[locale])}</span></button></li>)}</ol></Ink>
      <div className="sp-banner" data-keep><button type="button" className="sp-plate" tabIndex={-1} aria-hidden="true" onClick={open}><div ref={plate}>{GAME_ANALYSES.map((one, i) => (loaded.has(i) ? <img key={one.id} data-now={i === shown || undefined} src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /> : null))}</div></button></div>
      <Ink ink="b brush" className="sp-tales">{GAME_ANALYSES.map((one, i) => (
        <article key={one.id} className="sp-tale" data-now={i === shown || undefined} inert={i !== shown} aria-hidden={i !== shown || undefined}><p className="sp-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="sp-summary">{one.summary[locale]}</p><button type="button" className="btn-3d-primary" onClick={open}>{SPLAT_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button></article>
      ))}</Ink>
      <p className="sp-lead sp-analysis-lead sp-tape">{t.lead}</p><button type="button" className="btn-3d-secondary sp-all" onClick={() => onOpen()}>{t.readAll}</button>
      <Road name="analysis-in" /><Road name="analysis" rest /><Road name="analysis-mid" /><Road name="analysis-out" />
      <Seat name="mark" />
    </section>
  );
};
