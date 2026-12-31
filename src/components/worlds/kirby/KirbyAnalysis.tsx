import { useEffect, useLayoutEffect, useRef, useState, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { KIRBY_WORDS } from '../../../content/world-words/kirby';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { link, WIDE } from '../../../lib/kirby/link';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Side, Title } from './KirbyBits';

const MANY = GAME_ANALYSES.length, /** 荷物入れの、横の扉の数 */ ACROSS = 3;
/** 最後に見ていた記事 */
let last = 0;
/** 扉の札に出す、短い呼び名 */
const short = (game: string) => { const all = game.split(/\s*\/\s*|・/); return all.length > 2 ? all[0].replace(/\s*\d+$/, '') : all[0]; };
const Tale: FC<{ i: number; locale: Locale; old?: boolean; fresh?: boolean; onOpen: () => void; onAll?: () => void }> = ({ i, locale, old, fresh, onOpen, onAll }) => {
  const one = GAME_ANALYSES[i];
  return (
    <article className="kb-tale" data-old={old || undefined} data-fresh={fresh || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="kb-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="kb-summary">{one.summary[locale]}</p>
      <div className="kb-reads"><button type="button" className="btn-3d-primary" onClick={onOpen}>{KIRBY_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button><button type="button" className="btn-3d-secondary" onClick={onAll}>{ANALYSIS_COPY[locale].readAll}</button></div>
    </article>
  );
};

/** ゲーム分析：硬貨で開ける荷物入れ。12 の扉が、12 本の記事。選ぶと、扉が開いて、絵が、ぷるんと飛び出してくる */
export const KirbyAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], w = KIRBY_WORDS[locale], [index, setIndex] = useState(last), { now, before } = useSwap(index, MANY), one = GAME_ANALYSES[now], fresh = before !== now, list = useRef<HTMLOListElement>(null), card = useRef<HTMLButtonElement>(null);
  useEffect(() => { link.tale = index; last = index; }, [index]);
  // 選んだ扉の所から、右の額まで、つぶれて、のびて、飛んでいく
  useLayoutEffect(() => {
    const [to, from] = [card.current, list.current?.querySelectorAll('button')[now]]; if (!fresh || !to || !from || !matchMedia(WIDE).matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const [a, b] = [from.getBoundingClientRect(), to.getBoundingClientRect()], [x, y, sx, sy] = [a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2, a.width / b.width, a.height / b.height];
    const run = to.animate([{ transform: `translate(${x}px, ${y}px) scale(${sx}, ${sy})`, opacity: 0.2 }, { transform: `translate(${x * 0.42}px, ${y * 0.42 - 40}px) scale(${sx + (1 - sx) * 0.72}, ${sy + (1 - sy) * 0.44})`, opacity: 1, offset: 0.36 }, { transform: 'scale(1.045, 0.90)', offset: 0.66 }, { transform: 'scale(0.985, 1.035)', offset: 0.84 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: 'ease-out' }); return () => run.cancel();
  }, [now]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } }, open = () => { onOpen(GAME_ANALYSES[now].id); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowUp: -ACROSS, ArrowDown: ACROSS, ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); const next = (index + by + MANY) % MANY; pick(next); list.current?.querySelectorAll<HTMLElement>('button')[next]?.focus({ preventScroll: true }); };
  const near = (i: number) => { const point = () => { link.near = i; }, leave = () => { if (link.near === i) link.near = -1; }; return { onPointerEnter: point, onPointerLeave: leave, onFocus: point, onBlur: leave }; };
  return (
    <Side id="analysis" seat={<ol className="kb-doors" ref={list} aria-label={w.doors} onKeyDown={keys}>{GAME_ANALYSES.map((item, i) => <li key={item.id}><button type="button" aria-current={i === index || undefined} aria-label={item.game[locale]} {...near(i)} onClick={() => (i === index ? open() : matchMedia(WIDE).matches ? pick(i) : onOpen(item.id))}><img src={assetUrl(item.cover)} alt="" width={1920} height={620} loading="lazy" draggable={false} /><span>{short(item.game[locale])}</span></button></li>)}</ol>}>
      <div className="kb-page">
        <Title>{t.title}</Title><p className="kb-lead kb-analysis-lead">{t.lead}</p>
        <button type="button" ref={card} className="kb-cover-card" tabIndex={-1} aria-hidden="true" onClick={open}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
        <div className="kb-tales">{fresh && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} fresh={fresh} onOpen={open} onAll={() => onOpen()} /></div>
      </div>
    </Side>
  );
};
