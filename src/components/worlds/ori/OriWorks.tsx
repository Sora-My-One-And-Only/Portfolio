import { useEffect, useRef, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ORI_WORDS } from '../../../content/world-words/ori';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { HOLDS, WIDE } from '../../../lib/ori/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Band, Title } from './OriBits';

const MANY = PROJECTS_DATA.length;
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, way, onOpen }) => {
  const project = PROJECTS_DATA[i];
  return (
    <article className="or-note" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="or-role">{project.roleTag[locale]}</p><WorkTitle title={project.title[locale]} as="h3" /><p className="or-summary">{project.summary[locale]}</p>
      <dl className="or-marks">{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={project} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：高い枝のあいだの、光の窓。枝に実った 5 つの果灯が、作品 1 つずつ。うさぎが跳び移ると、その実が灯って、窓の絵が、光の筆で塗り替わる（絵を描くのは lib/stage/ori/pane） */
export const OriWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLElement>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 700, damping: 56, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } }), { hand } = usePinnedSteps(area, { count: MANY, index, go, on: pinned, held }), { now, before, way } = useSwap(index);
  useEffect(() => { last = index; }, [index]);
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.or-shot img') ?? null, '.work-stage img', { ms: 820, className: 'or-carried' }); onOpen(work, play); }, work = PROJECTS_DATA[now];
  return (
    <section id="works" className="or-chapter or-works" ref={area}>
      <div className="or-stage"><Band />
        <div className="or-in" {...bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>
          <div className="or-head"><Title>{c.worksTitle}</Title><p className="or-lead">{c.worksLead}</p></div>
          <button type="button" className="or-shot" data-sign="pane" tabIndex={-1} aria-hidden="true" onClick={() => open(work)}><img src={work.image} alt="" draggable={false} /></button>
          <ol className="or-lanterns" aria-label={ORI_WORDS[locale].lanterns}>{PROJECTS_DATA.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} onClick={() => { hand(); go(i); }}><i data-sign="lantern" aria-hidden="true" /><span>{one.title[locale].split(/｜|: /)[0]}</span></button></li>)}</ol>
          <div className="or-notes">{before !== now && <Note key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={open} />}<Note key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
          <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
        </div>
      </div>
    </section>
  );
};
