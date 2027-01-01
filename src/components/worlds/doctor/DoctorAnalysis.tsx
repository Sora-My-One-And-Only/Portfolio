import { useEffect, useRef, useState, type FC, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import type { Locale } from '../../../content/interface-copy';
import { DOCTOR_WORDS } from '../../../content/world-words/doctor';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Band, Title } from './DoctorBits';

const ARTICLES = frontArticles('doctor');
const MANY = ARTICLES.length;
/** 最後に見ていた記事 */
let last = 0;
const Tale: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: () => void }> = ({ i, locale, old, way, onOpen }) => {
  const one = ARTICLES[i];
  return (
    <article className="hb-tale" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="hb-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="hb-summary">{one.summary[locale]}</p>
      <button type="button" className="btn-3d-primary" onClick={onOpen}>{DOCTOR_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    </article>
  );
};

/** ゲーム分析：放射線の部屋。2 段に掛けた写真が、記事 1 本ずつ（絵の明暗を裏返したもの）。選ぶと、上の大きな灯箱に、もとの色で掛かる */
export const DoctorAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], area = useRef<HTMLElement>(null), [index, setIndex] = useState(last), { now, before, way } = useSwap(index, MANY);
  useEffect(() => { last = index; }, [index]);
  const pick = (i: number) => { const next = (i + MANY) % MANY; if (next !== index) { soundFX.playTurn(); setIndex(next); } };
  const open = () => { carry(area.current?.querySelector('.hb-view img') ?? null, '.world-doctor > div .card-3d-console > button > img', { ms: 820, className: 'hb-carried' }); onOpen(ARTICLES[now].id); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); pick(index + by); area.current?.querySelectorAll<HTMLElement>('.hb-films button')[(index + by + MANY) % MANY]?.focus(); };
  return (
    <section id="analysis" className="hb-chapter hb-analysis" ref={area}>
      <div className="hb-stage"><Band />
        <div className="hb-in"><div className="hb-win">
          <div className="hb-head"><Title>{t.title}</Title><p className="hb-lead">{t.lead}</p></div>
          <button type="button" className="hb-view" data-sign="view" tabIndex={-1} aria-hidden="true" onClick={open}><img key={now} src={assetUrl(ARTICLES[now].cover)} alt="" width={1920} height={620} draggable={false} /></button>
          <ol className="hb-films" data-sign="rack" aria-label={DOCTOR_WORDS[locale].rack} onKeyDown={keys}>{ARTICLES.map((one, i) => <li key={one.id}><button type="button" data-sign="film" aria-current={i === index || undefined} aria-label={one.game[locale]} onClick={() => pick(i)}><span aria-hidden="true">{one.game[locale]}</span></button></li>)}</ol>
          <div className="hb-tales">{before !== now && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
          <button type="button" className="btn-3d-secondary hb-all" onClick={() => onOpen()}>{t.readAll}</button>
        </div></div>
      </div>
    </section>
  );
};
