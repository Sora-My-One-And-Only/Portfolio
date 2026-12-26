import { useEffect, useRef, type FC } from 'react';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { RDR2_WORDS } from '../../../content/world-words/rdr2';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { coupling } from '../../../lib/rdr2/coupling';
import { HOLDS, WIDE } from '../../../lib/rdr2/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Pane, Title } from './Rdr2Bits';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, MANY = PROJECTS_DATA.length;
/** 最後に見ていた車両。作品のページから戻ったときに、同じものを見せる */
let last = 0;

/** 作品：貨物列車。1 両に 1 作ずつ載せ、最後の赤い車掌車が、一覧とアイデア帳への入口 */
export const Rdr2Works: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], wide = useMedia(WIDE), pinned = wide && !calm, area = useRef<HTMLElement>(null), track = useRef<HTMLDivElement>(null);
  // 列車は重いので、ゆっくり動き出し、行きすぎずに止まる
  const { at, bind, go, held, index } = useGlide({ count: MANY + 1, start: last, unit: () => Math.min(760, innerWidth * 0.6), spring: { stiffness: 92, damping: 21, mass: 1.25 }, onTurn: i => { last = i; soundFX.playTurn(); } }), { hand } = usePinnedSteps(area, { count: MANY + 1, index, go, on: pinned, held });
  useEffect(() => coupling(track.current!, at, wide && HOLDS), [at, wide]);
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector(`[data-car='${index}'] .rd-shot img`) ?? null, '.work-stage img', { ms: 860, className: 'rd-carried' }); onOpen(work, play); }, pick = (i: number) => { hand(); go(i); };
  return (
    <section id="works" className="rd-chapter rd-works" ref={area}>
      <div className="rd-stage">
        <Pane of="train" />
        <div className="rd-head"><Title>{c.worksTitle}</Title><p className="rd-lead">{c.worksLead}</p></div>
        <div className="rd-manifest" role="group" aria-label={RDR2_WORDS[locale].cars}>
          {PROJECTS_DATA.map((one, i) => <button key={one.id} type="button" aria-current={i === index || undefined} aria-label={one.title[locale]} onClick={() => pick(i)}><i>{i + 1}</i><span>{one.title[locale].split(/｜|: /)[0]}</span></button>)}
          <button type="button" aria-current={index === MANY || undefined} aria-label={c.viewAllWorks} onClick={() => pick(MANY)}><i>★</i></button>
        </div>
        <div className="rd-haul" {...bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>
          <div className="rd-track" ref={track}>
            {PROJECTS_DATA.map((project, i) => (
              <article key={project.id} className="rd-car" data-car={i} data-view={`car-${i}`} inert={i !== index}>
                <button type="button" className="rd-shot" tabIndex={-1} aria-hidden="true" onClick={() => open(project)}><img src={project.image} alt="" draggable={false} /></button>
                <div className="rd-name"><p className="rd-kind">{project.roleTag[locale]}</p><WorkTitle title={project.title[locale]} as="h3" /></div>
                <p className="rd-summary">{project.summary[locale]}</p>
                <dl className="rd-facts">{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
                <WorkActions project={project} locale={locale} onOpen={open} />
              </article>
            ))}
            <div className="rd-car rd-caboose" data-car={MANY} data-view={`car-${MANY}`} inert={index !== MANY}><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
          </div>
        </div>
      </div>
    </section>
  );
};
