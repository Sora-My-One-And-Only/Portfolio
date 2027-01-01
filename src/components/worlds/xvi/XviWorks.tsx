import { useRef, type FC } from 'react';
import { useMotionValueEvent } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { XVI_WORDS } from '../../../content/world-words/xvi';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import { deck, FIRES } from '../../../lib/xvi/deck';
import { WIDE } from '../../../lib/xvi/wide';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { roman, XviTitle } from './XviTitle';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 最後に見ていた作品。作品のページから戻ったときに、同じ面を見せる */
let last = 0;

/** 作品：大きな結晶の 5 つの面に、1 本ずつ沈んでいる。つかんで回すと、正面に来た面だけが澄んで見える。中の火の色も、作品ごとに変わる */
export const XviWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], words = XVI_WORDS[locale], many = FRONT_WORKS.length, pinned = useMedia(WIDE) && !calm, area = useRef<HTMLElement>(null);
  const glide = useGlide({ count: many, start: last, unit: () => Math.min(560, innerWidth * 0.6), spring: { stiffness: 38, damping: 12.5, mass: 1.5 }, onTurn: i => { last = i; soundFX.playTurn(); } });
  const { index } = glide, project = FRONT_WORKS[index], { hand } = usePinnedSteps(area, { count: many, index, go: glide.go, on: pinned, held: glide.held });
  deck.at = glide.at.get();
  useMotionValueEvent(glide.at, 'change', value => { deck.at = value; });
  const pick = (i: number) => { hand(); glide.go(i); };
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.xv-face img') ?? null, '.work-stage img', { ms: 820, className: 'xv-carried' }); onOpen(work, play); };
  return (
    <section id="works" className="xv-works" ref={area} data-pinned={pinned || undefined} style={{ '--xv-fire': FIRES[index] } as React.CSSProperties}>
      <div className="xv-works-view" onPointerDownCapture={hand} onKeyDownCapture={hand}>
        <div className="xv-turn" data-near="2" {...glide.bind} role="group" aria-label={c.worksTitle}>
          <button type="button" className="xv-face" data-sheet="face" aria-label={project.title[locale]} onClick={() => open(project)}><img key={project.id} src={project.image} alt="" draggable={false} style={{ objectPosition: project.focus }} /></button>
        </div>
        <div className="xv-works-head" data-near="2"><XviTitle>{c.worksTitle}</XviTitle><p className="xv-lead">{c.worksLead}</p></div>
        <article className="xv-work" data-near="2" key={project.id}>
          <b className="xv-numeral" aria-hidden="true">{roman(index + 1)}</b>
          <p className="xv-kind">{project.roleTag[locale]}</p>
          <WorkTitle title={project.title[locale]} as="h3" />
          <p className="xv-summary">{project.summary[locale]}</p>
          <dl>{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{phrase(item.value[locale], locale)}</dd></div>)}</dl>
          <WorkActions project={project} locale={locale} onOpen={open} />
        </article>
        <div className="xv-steps" data-near="2">
          <button type="button" onClick={() => pick(index - 1)} disabled={!index} aria-label={words.prev}><ChevronLeft /></button>
          <ol>{FRONT_WORKS.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} aria-label={one.title[locale]} onClick={() => pick(i)}>{roman(i + 1)}</button></li>)}</ol>
          <button type="button" onClick={() => pick(index + 1)} disabled={index === many - 1} aria-label={words.next}><ChevronRight /></button>
        </div>
        <div className="xv-more" data-near="2"><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
      </div>
    </section>
  );
};
