import { useRef, useState, type FC } from 'react';
import { useMotionValueEvent } from 'motion/react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ARC_WORDS } from '../../../content/world-words/arc';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useMedia } from '../../../hooks/useWide';
import { deck } from '../../../lib/arc/deck';
import { WIDE } from '../../../lib/arc/wide';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { ArcSpot, Slid } from './ArcBits';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 最後に手に取っていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;

/** 作品：背包の升目。大きさの違うものが、1 つずつ作品。手に取ると浮き上がり、右の大きな絵が、4 本の帯で塗り替わる */
export const ArcWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], words = ARC_WORDS[locale], many = FRONT_WORKS.length, pinned = useMedia(WIDE) && !calm, area = useRef<HTMLElement>(null), [under, setUnder] = useState(last);
  const glide = useGlide({ count: many, start: last, unit: () => Math.min(620, innerWidth * 0.7), spring: { stiffness: 120, damping: 20, mass: 0.9 }, onTurn: i => { setUnder(last); last = i; soundFX.playTurn(); } });
  const { index } = glide, project = FRONT_WORKS[index], { hand } = usePinnedSteps(area, { count: many, index, go: glide.go, on: pinned, held: glide.held });
  deck.at = glide.at.get();
  useMotionValueEvent(glide.at, 'change', value => { deck.at = value; });
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.ar-shot img:last-child') ?? null, '.work-stage img', { ms: 820, className: 'ar-carried' }); onOpen(work, play); };
  return (
    <section id="works" className="ar-works" ref={area} data-pinned={pinned || undefined}>
      <div className="ar-works-view" {...glide.bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>
        <Slid className="ar-works-head"><h2 className="ar-title">{c.worksTitle}</h2><p className="ar-lead">{c.worksLead}</p></Slid>
        <div className="ar-pack" data-run="pack" role="group" aria-label={words.pack}>
          {FRONT_WORKS.map((one, i) => <button key={one.id} type="button" className="ar-find" data-n={i} data-run={`find-${i}`} aria-current={i === index || undefined} aria-label={one.title[locale]} onClick={() => { hand(); glide.go(i); }}><span>{one.title[locale].split(/｜|: /)[0]}</span></button>)}
          {[0, 1, 2, 3].map(i => <i key={i} className="ar-bit" data-n={i} data-run={`bit-${i}`} aria-hidden="true" />)}
          <i className="ar-bit" data-n="duck" data-run="duck" aria-hidden="true" />
        </div>
        <button type="button" className="ar-shot" data-run="frame" aria-label={project.title[locale]} onClick={() => open(project)}>
          {under !== index && <img src={FRONT_WORKS[under].image} alt="" draggable={false} style={{ objectPosition: FRONT_WORKS[under].focus }} />}
          <img key={project.id} src={project.image} alt="" draggable={false} data-fresh={under !== index || undefined} style={{ objectPosition: project.focus }} />
        </button>
        <article className="ar-work" key={project.id}>
          <p className="ar-kind">{project.roleTag[locale]}</p>
          <WorkTitle title={project.title[locale]} as="h3" />
          <p className="ar-summary">{project.summary[locale]}</p>
          <dl className="ar-facts">{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{phrase(item.value[locale], locale)}</dd></div>)}</dl>
          <WorkActions project={project} locale={locale} onOpen={open} />
        </article>
        <div className="ar-more"><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
        <ArcSpot egg="duck" label={words.eggs.duck} />
      </div>
    </section>
  );
};
