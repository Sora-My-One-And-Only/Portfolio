import { useRef, type CSSProperties, type FC } from 'react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { RYZA_WORDS } from '../../../content/world-words/ryza';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { link, WIDE } from '../../../lib/ryza/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Brushed, InkTitle } from './RyzaBits';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, MANY = FRONT_WORKS.length;

/** 作品：調合の画面。輪の上の材料をひとつ選ぶと、釜へ跳びこみ、いまの絵が吸いこまれて、新しい絵が、ねじれながら出てくる */
export const RyzaWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], pinned = useMedia(WIDE) && !calm, area = useRef<HTMLElement>(null);
  const glide = useGlide({ count: MANY, start: link.work, loop: true, axis: 'x', unit: () => Math.min(520, innerWidth * 0.5), spring: { stiffness: 130, damping: 24, mass: 1 }, onTurn: i => { link.work = i; soundFX.playTurn(); } });
  const { index } = glide, project = FRONT_WORKS[index], { hand } = usePinnedSteps(area, { count: MANY, index, go: glide.go, on: pinned, held: glide.held });
  link.work = index;
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.rz-shot img') ?? null, '.work-stage img', { ms: 860, className: 'rz-carried' }); onOpen(work, play); }, aim = (i: number) => ({ onPointerEnter: () => { link.orb = i; }, onPointerLeave: () => { link.orb = -1; } });
  return (
    <section id="works" className="rz-works" ref={area} data-pinned={pinned || undefined}>
      <div className="rz-works-view" {...glide.bind} data-held={glide.held || undefined} onPointerDownCapture={hand} onKeyDownCapture={hand}>
        <i className="rz-view" data-view="deep" aria-hidden="true" />
        <Brushed className="rz-works-head"><InkTitle>{c.worksTitle}</InkTitle><p className="rz-lead">{c.worksLead}</p></Brushed>
        <button type="button" className="rz-shot" data-view="shot" data-shot aria-label={project.title[locale]} onClick={() => open(project)}><img key={project.id} src={project.image} alt="" draggable={false} /></button>
        <div className="rz-orbs" role="group" aria-label={RYZA_WORDS[locale].orbs}>
          {FRONT_WORKS.map((one, i) => <button key={one.id} type="button" {...aim(i)} aria-current={i === index || undefined} aria-label={one.title[locale]} style={{ '--n': i } as CSSProperties} onClick={() => { hand(); glide.go(i); }}><i data-view={`orb-${i}`} aria-hidden="true" /><b>{one.title[locale].split(/｜|: /)[0]}</b></button>)}
        </div>
        <i className="rz-kettle" data-view="kettle" aria-hidden="true" />
        <article className="rz-work" key={project.id}>
          <p className="rz-kind">{project.roleTag[locale]}</p>
          <WorkTitle title={project.title[locale]} as="h3" />
          <p className="rz-summary">{project.summary[locale]}</p>
          <dl className="rz-facts">{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{phrase(item.value[locale], locale)}</dd></div>)}</dl>
          <WorkActions project={project} locale={locale} onOpen={open} />
        </article>
        <div className="rz-more"><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
      </div>
    </section>
  );
};
