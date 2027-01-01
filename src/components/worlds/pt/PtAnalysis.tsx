import { useEffect, useRef, useState, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { PT_WORDS } from '../../../content/world-words/pt';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useMedia } from '../../../hooks/useWide';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import { HOLDS, link, WIDE } from '../../../lib/pt/link';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Lap, Title } from './PtBits';

const ARTICLES = frontArticles('pt'), MANY = ARTICLES.length;
/** 最後に見ていた記事 */
let last = 0;

/** ゲーム分析：明かりの消えた、どこまでも続く廊下。並んだ額を、懐中電灯で照らしながら、1 枚ずつ見ていく */
export const PtAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], w = PT_WORDS[locale], pinned = useMedia(WIDE) && HOLDS, [index, setIndex] = useState(last), strip = useRef<HTMLOListElement>(null), hold = useRef<HTMLElement | null>(null);
  useEffect(() => { hold.current = strip.current?.closest<HTMLElement>('[data-hold]') ?? null; }, []);
  const { hand } = usePinnedSteps(hold, { count: MANY, index, go: setIndex, on: pinned });
  useEffect(() => { link.tale = index; last = index; }, [index]);
  const pick = (i: number) => { const next = Math.max(0, Math.min(MANY - 1, i)); if (next === index) return; hand(); soundFX.playTurn(); setIndex(next); };
  const keys = (event: KeyboardEvent<HTMLOListElement>) => { const by = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); const next = Math.max(0, Math.min(MANY - 1, index + by)); pick(next); event.currentTarget.querySelectorAll<HTMLElement>('button')[next]?.focus({ preventScroll: true }); };
  return (
    <Lap id="analysis" many={MANY} over={<ol className="hw-numbers" aria-label={w.numbers} onKeyDown={keys}>{ARTICLES.map((item, i) => <li key={item.id}><button type="button" aria-current={i === index || undefined} aria-label={`${i + 1} ${item.game[locale]}`} onClick={() => pick(i)}><span>{i + 1}</span></button></li>)}</ol>}>
      <div className="hw-heading" data-damp><Title name="analysis" two="analysis2" locale={locale}>{t.title}</Title><p className="hw-lead">{t.lead}</p></div>
      <i className="hw-tale-seat" data-seat="tale" aria-hidden="true" />
      <ol className="hw-tales" ref={strip}>{ARTICLES.map((item, i) => (
        <li key={item.id} className="hw-tale" data-now={i === index || undefined} style={{ '--i': i } as React.CSSProperties} onFocusCapture={() => { if (pinned) pick(i); }}>
          <button type="button" className="hw-cover" tabIndex={-1} aria-hidden="true" onClick={() => (i === index || !pinned ? onOpen(item.id) : pick(i))}><img src={assetUrl(item.cover)} alt="" width={1920} height={620} loading="lazy" draggable={false} /></button>
          <div className="hw-words"><p className="hw-role">{item.game[locale]}</p><h3>{phrase(item.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="hw-summary">{item.summary[locale]}</p><div className="hw-reads"><button type="button" className="btn-3d-primary" onClick={() => onOpen(item.id)}>{w.read}<ArrowRight className="h-4 w-4 shrink-0" /></button><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></div></div>
        </li>
      ))}</ol>
    </Lap>
  );
};
