import { useEffect, useState, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { MISIDE_WORDS } from '../../../content/world-words/miside';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { link } from '../../../lib/miside/link';
import { phrase } from '../../../lib/phrase';
import { shortGame } from '../../../lib/short-game';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Band, Title } from './MisideBits';

const ARTICLES = frontArticles('miside');
const MANY = ARTICLES.length, /** 棚の 1 段に並ぶ本数（world-miside-wide.css の .mi-rack とそろえる） */ ACROSS = 2;
/** 最後に見ていた記事 */
let last = 0;
const Tale: FC<{ i: number; locale: Locale; old?: boolean; onOpen: () => void }> = ({ i, locale, old, onOpen }) => {
  const one = ARTICLES[i];
  return (
    <article className="mi-tale" data-tale={i} data-old={old || undefined} inert={old} aria-hidden={old || undefined}>
      <button type="button" className="mi-art" data-art tabIndex={-1} aria-hidden="true" onClick={onOpen}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
      <div className="mi-told"><p className="mi-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="mi-summary">{one.summary[locale]}</p><button type="button" className="btn-3d-primary" onClick={onOpen}>{MISIDE_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button></div>
    </article>
  );
};

/** ゲーム分析：夕方の、左右が逆になった部屋。棚に、2 本ずつ並んだカセット。選ぶと、窓の日よけが巻き上がって、次の記事を刷った布が下りてくる */
export const MisideAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], [index, setIndex] = useState(last), { now, before } = useSwap(index, MANY);
  useEffect(() => { last = link.tale = index; }, [index]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } }, open = () => { carry(document.querySelector('.mi-tale:not([data-old]) .mi-art img'), '.world-miside > div .card-3d-console > button > img', { ms: 860, className: 'mi-carried' }); onOpen(ARTICLES[now].id); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowUp: -ACROSS, ArrowDown: ACROSS, ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); pick(index + by); };
  return (
    <section id="analysis" className="mi-chapter mi-analysis">
      <div className="mi-stage"><Band />
        <div className="mi-in">
          <div className="mi-wall">
            <Title>{t.title}</Title><p className="mi-lead">{t.lead}</p>
            <ol className="mi-rack" aria-label={MISIDE_WORDS[locale].rack} onKeyDown={keys}>{ARTICLES.map((one, i) => <li key={one.id}><button type="button" data-cart aria-label={one.game[locale]} aria-current={i === index || undefined} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) pick(i); }} onClick={() => (i === index ? open() : pick(i))}><span>{shortGame(one.game[locale])}</span></button></li>)}</ol>
            <div className="mi-foot"><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button><i className="mi-blank" data-blank aria-hidden="true" /></div>
          </div>
          <div className="mi-blind" data-sheet>{before !== now && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} onOpen={open} /></div>
        </div>
      </div>
    </section>
  );
};
