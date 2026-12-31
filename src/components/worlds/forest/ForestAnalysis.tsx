import { useEffect, useRef, useState, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { FOREST_WORDS } from '../../../content/world-words/forest';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { link, WIDE } from '../../../lib/forest/link';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Isle, Ply, Talk, Title } from './ForestBits';

const MANY = GAME_ANALYSES.length, /** 展示の壁の、横の額の数 */ ACROSS = 3;
/** 最後に見ていた記事 */
let last = 0;
/** 額の下の札に書く、短い呼び名 */
const short = (game: string) => { const all = game.split(/\s*\/\s*|・/), name = all.length > 2 ? all[0].replace(/\s*\d+$/, '') : all[0]; return name.replace(/^ゼルダの伝説 |^The Legend of Zelda: /, ''); };
const Tale: FC<{ i: number; locale: Locale; old?: boolean; fresh?: boolean; onOpen: () => void; onAll?: () => void }> = ({ i, locale, old, fresh, onOpen, onAll }) => {
  const one = GAME_ANALYSES[i];
  return (
    <article className="fr-tale" data-old={old || undefined} data-fresh={fresh || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="fr-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="fr-summary">{one.summary[locale]}</p>
      <div className="fr-reads"><button type="button" className="btn-3d-primary" onClick={onOpen}>{FOREST_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button><button type="button" className="btn-3d-secondary" onClick={onAll}>{ANALYSIS_COPY[locale].readAll}</button></div>
    </article>
  );
};

/** ゲーム分析：島の博物館の前に出した、展示の壁。12 の額が、12 本の記事。学芸員のくるみは、昼のうちは、うたた寝をしている */
export const ForestAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], w = FOREST_WORDS[locale], [index, setIndex] = useState(last), { now, before } = useSwap(index, MANY), fresh = before !== now, list = useRef<HTMLOListElement>(null);
  useEffect(() => { link.tale = index; last = index; }, [index]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } }, open = () => { onOpen(GAME_ANALYSES[now].id); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowUp: -ACROSS, ArrowDown: ACROSS, ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); const next = (index + by + MANY) % MANY; pick(next); list.current?.querySelectorAll<HTMLElement>('button')[next]?.focus({ preventScroll: true }); };
  const near = (i: number) => { const point = () => { link.near = i; }, leave = () => { if (link.near === i) link.near = -1; }; return { onPointerEnter: point, onPointerLeave: leave, onFocus: point, onBlur: leave }; };
  return (
    <Isle id="analysis">
      <Ply>
        <ol className="fr-frames" data-seat="board" ref={list} aria-label={w.frames} onKeyDown={keys}>{GAME_ANALYSES.map((item, i) => <li key={item.id}><button type="button" aria-current={i === index || undefined} {...near(i)} onClick={() => (i === index ? open() : matchMedia(WIDE).matches ? pick(i) : onOpen(item.id))}><img src={assetUrl(item.cover)} alt="" width={1920} height={620} loading="lazy" draggable={false} data-seat={`frame${i}`} /><span>{short(item.game[locale])}</span></button></li>)}</ol>
        <Talk who="walnut" locale={locale} className="fr-guide"><Title>{t.title}</Title><p className="fr-lead">{t.lead}</p><div className="fr-tales">{fresh && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} fresh={fresh} onOpen={open} onAll={() => onOpen()} /></div></Talk>
      </Ply>
    </Isle>
  );
};
