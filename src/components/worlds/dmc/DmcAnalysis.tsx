import { useEffect, useState, type CSSProperties, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { DMC_WORDS } from '../../../content/world-words/dmc';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { link } from '../../../lib/dmc/link';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Band, CutPicture, Rank, Title } from './DmcBits';

const ARTICLES = frontArticles('dmc');
const MANY = ARTICLES.length;
/** 最後に見ていた記事 */
let last = 0;
/** 剣の向き（度。真上が 0）。左の翼は下から上へ、右の翼は上から下へ */
const ANGLE = Array.from({ length: MANY }, (_, i) => { const side = i < MANY / 2 ? -1 : 1, k = side < 0 ? MANY / 2 - 1 - i : i - MANY / 2; return side * (25 + k * 17.5); });
const spin = (i: number) => { const a = ANGLE[i] * Math.PI / 180; return { '--a': `${ANGLE[i]}deg`, '--sx': Math.sin(a).toFixed(4), '--cy': Math.cos(a).toFixed(4), '--n': i } as CSSProperties; };
const Tale: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: () => void }> = ({ i, locale, old, way, onOpen }) => {
  const one = ARTICLES[i];
  return (
    <article className="dm-note" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="dm-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="dm-summary">{one.summary[locale]}</p>
      <button type="button" className="btn-3d-primary" onClick={onOpen}>{DMC_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    </article>
  );
};

/** ゲーム分析：うさぎのまわりに、記事の数だけの青い剣が、翼のように開いている。1 本が 1 つの記事で、選ぶと、飛んでいって、記事の絵を留める */
export const DmcAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], [index, setIndex] = useState(last), { now, before, way } = useSwap(index, MANY), art = (i: number) => assetUrl(ARTICLES[i].cover);
  useEffect(() => { link.tale = index; last = index; }, [index]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } }, open = () => { carry(document.querySelector('.dm-page .dm-cut > img'), '.world-dmc > div .card-3d-console > button > img', { ms: 820, className: 'dm-carried' }); onOpen(ARTICLES[now].id); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); pick(index + by); };
  return (
    <section id="analysis" className="dm-chapter dm-analysis">
      <div className="dm-stage"><Band />
        <div className="dm-in" onKeyDown={keys}>
          <div className="dm-head"><Rank mark="A" /><Title locale={locale}>{t.title}</Title><p className="dm-lead">{t.lead}</p><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></div>
          <button type="button" className="dm-page" tabIndex={-1} aria-hidden="true" onClick={open}><CutPicture now={art(now)} before={before !== now ? art(before) : null} tilt={ANGLE[now] > 0 ? -26 : 26} wide={1920} high={620} /></button>
          <i key={now} className="dm-pin" style={spin(now)} aria-hidden="true"><img src={art(now)} alt="" style={{ objectPosition: ARTICLES[now].focus }} /></i>
          <ol className="dm-fan" data-window aria-label={DMC_WORDS[locale].blades}>{ARTICLES.map((one, i) => <li key={one.id} style={spin(i)}><button type="button" aria-current={i === index || undefined} aria-label={one.game[locale]} onPointerEnter={() => { link.aim = i; }} onPointerLeave={() => { link.aim = -1; }} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) pick(i); }} onClick={() => (i === index ? open() : pick(i))}><img src={art(i)} alt="" loading="lazy" draggable={false} style={{ objectPosition: one.focus }} /></button></li>)}</ol>
          <div className="dm-notes">{before !== now && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
        </div>
      </div>
    </section>
  );
};
