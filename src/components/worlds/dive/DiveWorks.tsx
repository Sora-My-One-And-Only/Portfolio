import { useRef, type FC } from 'react';
import { useMotionValueEvent } from 'motion/react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { codeOf, deck } from '../../../lib/dive/deck';
import { WIDE } from '../../../lib/dive/wide';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Code, DiveTape, DiveTitle } from './DiveBits';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 最後に見ていた作品。作品のページから戻ったときに、同じ着陸地点を見せる */
let last = 0;

/** 作品：地上。選ぶと、青い光の立った所へ次のポッドが落ちてきて、開いた中から、大きな絵が立ち上がる */
export const DiveWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], many = FRONT_WORKS.length, pinned = useMedia(WIDE) && !calm, area = useRef<HTMLElement>(null);
  const glide = useGlide({ count: many, start: last, unit: () => Math.min(620, innerWidth * 0.7), spring: { stiffness: 70, damping: 17, mass: 1.1 }, onTurn: i => { last = i; soundFX.playTurn(); } });
  const { index } = glide, project = FRONT_WORKS[index], { hand } = usePinnedSteps(area, { count: many, index, go: glide.go, on: pinned, held: glide.held });
  deck.at = glide.at.get();
  useMotionValueEvent(glide.at, 'change', value => { deck.at = value; });
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.dv-shot img') ?? null, '.work-stage img', { ms: 760, className: 'dv-carried' }); onOpen(work, play); };
  return (
    <section id="works" className="dv-works" ref={area} data-pinned={pinned || undefined}>
      <DiveTape n={2} />
      <div className="dv-works-view" onPointerDownCapture={hand} onKeyDownCapture={hand}>
        <div className="dv-works-head"><DiveTitle>{c.worksTitle}</DiveTitle><p className="dv-lead">{c.worksLead}</p></div>
        <div className="dv-turn" data-near="2" {...glide.bind} role="group" aria-label={c.worksTitle}>
          <button type="button" className="dv-shot" data-sheet="shot" aria-label={project.title[locale]} onClick={() => open(project)}><img key={project.id} src={project.image} alt="" draggable={false} style={{ objectPosition: project.focus }} /></button>
        </div>
        <article className="dv-work" key={project.id}>
          <p className="dv-kind">{project.roleTag[locale]}</p>
          <WorkTitle title={project.title[locale]} as="h3" />
          <p className="dv-summary">{project.summary[locale]}</p>
          <WorkActions project={project} locale={locale} onOpen={open} />
        </article>
        <dl className="dv-facts" key={`${project.id}-facts`}>{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{phrase(item.value[locale], locale)}</dd></div>)}</dl>
        <ol className="dv-calls">{FRONT_WORKS.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} onClick={() => { hand(); glide.go(i); }}><Code of={codeOf(i)} /><span>{one.title[locale].split(/｜|: /)[0]}</span></button></li>)}</ol>
        <div className="dv-more"><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
      </div>
    </section>
  );
};
