import { useEffect, useRef, useState, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import type { Locale } from '../../../content/interface-copy';
import { ORI_WORDS } from '../../../content/world-words/ori';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Band, Title } from './OriBits';

const ARTICLES = frontArticles('ori');
const MANY = ARTICLES.length;
/** 最後に見ていた記事 */
let last = 0;
const Tale: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: () => void }> = ({ i, locale, old, way, onOpen }) => {
  const one = ARTICLES[i];
  return (
    <article className="or-tale" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="or-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="or-summary">{one.summary[locale]}</p>
      <button type="button" className="btn-3d-primary" onClick={onOpen}>{ORI_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    </article>
  );
};

/** ゲーム分析：夜の湖。横に長い絵が、水の上に浮かんで、下に映っている。葉が、記事 1 本ずつ。うさぎが跳び移った葉の記事が、上の絵になる */
export const OriAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], area = useRef<HTMLElement>(null), [index, setIndex] = useState(last), { now, before, way } = useSwap(index, MANY);
  useEffect(() => { last = index; }, [index]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } };
  const open = () => { carry(area.current?.querySelector('.or-view img') ?? null, '.world-ori > div .card-3d-console > button > img', { ms: 820, className: 'or-carried' }); onOpen(ARTICLES[now].id); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); pick(index + by); area.current?.querySelectorAll<HTMLElement>('.or-pads button')[(index + by + MANY) % MANY]?.focus(); };
  return (
    <section id="analysis" className="or-chapter or-analysis" ref={area}>
      <div className="or-stage"><Band />
        <div className="or-in">
          <div className="or-head"><Title>{t.title}</Title><p className="or-lead">{t.lead}</p></div>
          <button type="button" className="or-view" data-sign="pane" tabIndex={-1} aria-hidden="true" onClick={open}><img src={assetUrl(ARTICLES[now].cover)} alt="" width={1920} height={620} draggable={false} /></button>
          <ol className="or-pads" aria-label={ORI_WORDS[locale].pads} onKeyDown={keys}>{ARTICLES.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} aria-label={one.game[locale]} onClick={() => pick(i)}><i data-sign="pad" aria-hidden="true" /><span aria-hidden="true">{one.game[locale]}</span></button></li>)}</ol>
          <div className="or-tales">{before !== now && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
          <button type="button" className="btn-3d-secondary or-all" onClick={() => onOpen()}>{t.readAll}</button>
        </div>
      </div>
    </section>
  );
};
