import { useRef, type FC } from 'react';
import { FRONT_WORKS } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WILDS_WORDS } from '../../../content/world-words/wilds';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import { HOLDS, WIDE } from '../../../lib/wilds/link';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Band, Prop, Title } from './WildsBits';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, MANY = FRONT_WORKS.length, STAMP_MS = 300;
/** 最後に見ていた依頼書。作品のページから戻ったときに、同じものを見せる */
let last = 0;

/** 真ん中に貼ってある、大きな依頼書。old は、風に飛ばされていくほう */
const Sheet: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, way, onOpen }) => {
  const project = FRONT_WORKS[i], t = WILDS_WORDS[locale];
  return (
    <article className="mw-sheet" data-old={old || undefined} inert={old} aria-hidden={old || undefined} style={{ '--way': way } as object}>
      <div className="mw-paper" data-hung>
        <button type="button" className="mw-shot" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(project)}><img loading="lazy" decoding="async" src={project.image} alt="" draggable={false} /></button>
        <div className="mw-order"><div><p className="mw-role"><span>{t.target}</span>{project.roleTag[locale]}</p><WorkTitle title={project.title[locale]} as="h3" /></div><p className="mw-summary">{project.summary[locale]}</p></div>
        <dl className="mw-facts">{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{phrase(item.value[locale], locale)}</dd></div>)}</dl>
        <WorkActions project={project} locale={locale} onOpen={onOpen} />
        <i className="mw-stamp" aria-hidden="true">{t.stamp}</i>
      </div>
      <Prop of="nail" className="mw-nail" />
    </article>
  );
};

/** 作品：クエスト掲示板。スクロールするたびに、風が次の依頼書を運んできて、板に打ちつける。開くと、受注の印が押される */
export const WildsWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLElement>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(420, innerWidth * 0.55), onTurn: i => { last = i; soundFX.playTurn(); } }), { hand } = usePinnedSteps(area, { count: MANY, index, go, on: pinned, held }), { now, before, way } = useSwap(index);
  const open: WorksProps['onOpen'] = (work, play) => {
    const paper = area.current?.querySelector<HTMLElement>('.mw-sheet:not([data-old])'), leave = () => { carry(paper?.querySelector('.mw-shot img') ?? null, '.work-stage img', { ms: 860, className: 'mw-carried' }); onOpen(work, play); };
    if (calm || !paper) return leave(); if (paper.hasAttribute('data-taken')) return; paper.setAttribute('data-taken', ''); window.setTimeout(leave, STAMP_MS);
  };
  return (
    <section id="works" className="mw-chapter mw-works" ref={area}>
      <div className="mw-stage"><Band />
        <div className="mw-board">
          <div className="mw-sign"><Title>{c.worksTitle}</Title><p className="mw-lead">{c.worksLead}</p></div>
          <div className="mw-now" {...bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>{before !== now && <Sheet key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={open} />}<Sheet key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
          <ol className="mw-minis" aria-label={WILDS_WORDS[locale].sheets}>
            {FRONT_WORKS.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} aria-label={one.title[locale]} onClick={() => { hand(); go(i); }}><span className="mw-mini" data-hung><img loading="lazy" decoding="async" src={one.image} alt="" draggable={false} /><b>{one.title[locale].split(/｜|: /)[0]}</b></span><Prop of="nail" className="mw-nail" /></button></li>)}
            <li className="mw-other"><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></li>
          </ol>
        </div>
      </div>
    </section>
  );
};
