import { useRef, type CSSProperties, type FC } from 'react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WALK_WORDS } from '../../../content/world-words/walk';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import { link } from '../../../lib/walk/link';
import { useStrolling } from '../../../lib/walk/strolling';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Stop, WalkTitle } from './WalkBits';

const MANY = FRONT_WORKS.length;
/** 作品：大きな板を、2 羽が、両端を持って運んでくる。替えると、いまの板は走って出ていき、次の板が、反対から走りこんで、行きすぎて止まる */
export const WalkWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], strolling = useStrolling(), area = useRef<HTMLElement>(null);
  const glide = useGlide({ count: MANY, start: link.work, loop: true, axis: 'x', unit: () => Math.min(420, innerWidth * 0.42), spring: { stiffness: 900, damping: 62, mass: 1 }, onTurn: i => { link.way = (i - link.work + MANY) % MANY <= MANY / 2 ? 1 : -1; link.work = i; soundFX.playTurn(); } });
  const { index } = glide, project = FRONT_WORKS[index], { hand } = usePinnedSteps(area, { count: MANY, index, go: glide.go, on: strolling, held: glide.held });
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.wk-shot[data-now] img') ?? null, '.work-stage img', { ms: 820, className: 'wk-carried' }); onOpen(work, play); };
  return (
    <Stop id="works" n={2} className="wk-works" area={area} long>
      <div className="wk-pull" {...glide.bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>
        <div className="wk-head"><WalkTitle>{c.worksTitle}</WalkTitle><p className="wk-lead">{c.worksLead}</p></div>
        {FRONT_WORKS.map((one, i) => <button key={one.id} type="button" className="wk-shot" data-seat={`shot-${i}`} data-now={i === index || undefined} tabIndex={i === index ? 0 : -1} aria-hidden={i !== index || undefined} aria-label={one.title[locale]} onClick={() => open(one)}><img loading="lazy" decoding="async" src={one.image} alt="" draggable={false} /></button>)}
        <article className="wk-work wk-plate" data-seat="story">
          <p className="wk-kind">{project.roleTag[locale]}</p>
          <WorkTitle title={project.title[locale]} as="h3" />
          <p className="wk-summary">{project.summary[locale]}</p>
          <dl className="wk-facts">{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{phrase(item.value[locale], locale)}</dd></div>)}</dl>
          <WorkActions project={project} locale={locale} onOpen={open} />
        </article>
        <div className="wk-names" role="group" aria-label={WALK_WORDS[locale].boards}>{FRONT_WORKS.map((one, i) => <button key={one.id} type="button" style={{ '--n': i } as CSSProperties} aria-current={i === index || undefined} onClick={() => { hand(); glide.go(i); }}><i aria-hidden="true" /><span>{one.title[locale].split(/｜|: /)[0]}</span></button>)}</div>
        <div className="wk-more"><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
      </div>
    </Stop>
  );
};
