import { useEffect, useState, type FC, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { SIFU_WORDS } from '../../../content/world-words/sifu';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { board, nearest } from '../../../lib/sifu/board';
import { link } from '../../../lib/sifu/link';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Band, Title } from './SifuBits';

const ARTICLES = frontArticles('sifu');
const MANY = ARTICLES.length, GRIP = 7;
/** 最後に見ていた記事 */
let last = 0;
const Clue: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: () => void }> = ({ i, locale, old, way, onOpen }) => {
  const one = ARTICLES[i];
  return (
    <article className="sf-clue" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="sf-game">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="sf-summary">{one.summary[locale]}</p>
      <button type="button" className="btn-3d-primary" onClick={onOpen}>{SIFU_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    </article>
  );
};

/** ゲーム分析：写真を赤い糸でつないだ、大きな板。板をつかんで動かすか、まわりの写真を押すと、明かりごと、そこへ移る */
export const SifuAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], [index, setIndex] = useState(last), { now, before, way } = useSwap(index, MANY);
  useEffect(() => { link.print = index; last = index; }, [index]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } };
  const open = (i: number) => { carry(document.querySelector('.sf-peg[aria-current] img'), '.world-sifu > div .card-3d-console > button > img', { ms: 820, className: 'sf-carried' }); onOpen(ARTICLES[i].id); };
  function grab(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return; const box = event.currentTarget, { clientX: x, clientY: y, pointerId: id, pointerType } = event; let moving = false;
    const move = (e: globalThis.PointerEvent) => { if (e.pointerId !== id) return; const d: [number, number] = [e.clientX - x, pointerType === 'mouse' ? e.clientY - y : 0]; if (!moving && Math.hypot(...d) < GRIP) return; if (!moving) { moving = true; box.setPointerCapture(id); box.dataset.held = ''; } link.drag = d; };
    const drop = (e: globalThis.PointerEvent) => { if (e.pointerId !== id) return; removeEventListener('pointermove', move); removeEventListener('pointerup', drop); removeEventListener('pointercancel', drop); delete box.dataset.held; if (!moving) return; const to = nearest(index, link.drag, board.unit); link.drag = [0, 0]; pick(to); const swallow = (click: MouseEvent) => { click.stopPropagation(); click.preventDefault(); }; addEventListener('click', swallow, { capture: true, once: true }); window.setTimeout(() => removeEventListener('click', swallow, { capture: true }), 60); };
    addEventListener('pointermove', move); addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  }
  const keys = (event: KeyboardEvent) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); pick(index + by); };
  return (
    <section id="analysis" className="sf-chapter sf-analysis">
      <div className="sf-stage"><Band />
        <div className="sf-in" onKeyDown={keys}>
          <div className="sf-board" onPointerDown={grab} onDragStart={event => event.preventDefault()}>
            <ol aria-label={SIFU_WORDS[locale].prints}>{ARTICLES.map((one, i) => <li key={one.id} data-peg={i}><button type="button" className="sf-peg" aria-current={i === index || undefined} aria-label={one.game[locale]} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) pick(i); }} onClick={() => (i === index ? open(i) : pick(i))}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} loading="lazy" draggable={false} /></button></li>)}</ol>
          </div>
          <div className="sf-head"><Title>{t.title}</Title><p className="sf-lead">{t.lead}</p><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></div>
          <div className="sf-steps"><button type="button" aria-label={SIFU_WORDS[locale].prev} onClick={() => pick(index - 1)}><ArrowLeft className="h-6 w-6" /></button><button type="button" aria-label={SIFU_WORDS[locale].next} onClick={() => pick(index + 1)}><ArrowRight className="h-6 w-6" /></button></div>
          <div className="sf-clues">{before !== now && <Clue key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={() => {}} />}<Clue key={now} i={now} locale={locale} way={way} onOpen={() => open(now)} /></div>
        </div>
      </div>
    </section>
  );
};
