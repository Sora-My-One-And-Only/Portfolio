import { useEffect, useRef, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { DOCTOR_WORDS } from '../../../content/world-words/doctor';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { HOLDS, WIDE } from '../../../lib/doctor/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Band, Title } from './DoctorBits';

const MANY = PROJECTS_DATA.length;
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, way, onOpen }) => {
  const project = PROJECTS_DATA[i];
  return (
    <article className="hb-note" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="hb-role">{project.roleTag[locale]}</p><WorkTitle title={project.title[locale]} as="h3" /><p className="hb-summary">{project.summary[locale]}</p>
      <dl className="hb-marks">{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={project} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：候診の広間。長いすの 5 羽が、作品 1 つずつ（身なりが、その作品のもの）。呼ばれた 1 羽の脈が、大きな監護仪につながって、作品の絵が映る */
export const DoctorWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLElement>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 700, damping: 56, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } }), { hand } = usePinnedSteps(area, { count: MANY, index, go, on: pinned, held }), { now, before, way } = useSwap(index);
  useEffect(() => { last = index; }, [index]);
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.hb-shot img') ?? null, '.work-stage img', { ms: 820, className: 'hb-carried' }); onOpen(work, play); }, work = PROJECTS_DATA[now];
  return (
    <section id="works" className="hb-chapter hb-works" ref={area}>
      <div className="hb-stage"><Band />
        <div className="hb-in"><div className="hb-win" {...bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>
          <div className="hb-head"><Title>{c.worksTitle}</Title><p className="hb-lead">{c.worksLead}</p></div>
          <button type="button" className="hb-shot" data-sign="shot" tabIndex={-1} aria-hidden="true" onClick={() => open(work)}><img key={work.id} src={work.image} alt="" draggable={false} /></button>
          <ol className="hb-seats" aria-label={DOCTOR_WORDS[locale].bench}>{PROJECTS_DATA.map((one, i) => <li key={one.id}><button type="button" data-sign="seat" aria-current={i === index || undefined} onClick={() => { hand(); go(i); }}><span>{one.title[locale].split(/｜|: /)[0]}</span></button></li>)}</ol>
          <div className="hb-notes">{before !== now && <Note key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={open} />}<Note key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
          <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
        </div></div>
      </div>
    </section>
  );
};
