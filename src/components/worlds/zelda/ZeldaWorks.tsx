import { useRef, type FC } from 'react';
import { useMotionValueEvent } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ZELDA_WORDS } from '../../../content/world-words/zelda';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { soundFX } from '../../../lib/sound';
import { deck } from '../../../lib/zelda/deck';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Brushed } from './Brushed';
import { WIDE } from '../../../lib/zelda/wide';
import { ZeldaSpot } from './ZeldaSpot';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 最後に見ていた作品。作品のページから戻ったときに、同じ所を見せる */
let last = 0;

/** 作品：池に沈んだ 5 枚の鉄の板。うさぎが磁力で 1 枚ずつ持ち上げ、つかんで横へ振ると、次の 1 枚に替わる。絵は、板の面にぴったり重ねる */
export const ZeldaWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], words = ZELDA_WORDS[locale], many = FRONT_WORKS.length, wide = useMedia(WIDE), pinned = wide && !calm, area = useRef<HTMLElement>(null);
  const glide = useGlide({ count: many, start: last, unit: () => Math.min(620, innerWidth * 0.62), spring: { stiffness: 46, damping: 10.5, mass: 1.25 }, onTurn: i => { last = i; soundFX.playTurn(); } });
  const { index } = glide, project = FRONT_WORKS[index], { hand } = usePinnedSteps(area, { count: many, index, go: glide.go, on: pinned, held: glide.held });
  deck.at = glide.at.get();
  useMotionValueEvent(glide.at, 'change', value => { deck.at = value; });
  const pick = (i: number) => { hand(); glide.go(i); };
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector(`[data-work="${index}"] img`) ?? null, '.work-stage img', { ms: 760, className: 'ze-carried' }); onOpen(work, play); };
  return (
    <section id="works" className="ze-works" ref={area} data-pinned={pinned || undefined}>
      <div className="ze-works-view" onPointerDownCapture={hand} onKeyDownCapture={hand}>
        <div className="ze-works-head"><Brushed>{c.worksTitle}</Brushed><p data-near="2">{c.worksLead}</p></div>
        {/* 文章は、世界が磁力の色に沈んでから出す（明るい草の上では読めない） */}
        <article className="ze-work" data-near="2" key={project.id}>
          <p className="ze-kind">{project.roleTag[locale]}</p>
          <WorkTitle title={project.title[locale]} as="h3" />
          <p className="ze-summary">{project.summary[locale]}</p>
          <dl>{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
          <WorkActions project={project} locale={locale} onOpen={open} />
        </article>
        <div className="ze-more" data-near="2"><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
        <div className="ze-plates" data-near="2" {...glide.bind} role="group" aria-label={c.worksTitle}>
          {FRONT_WORKS.map((one, i) => (Math.abs(i - index) < 2 && (wide || i === index)) && (
            <button key={one.id} type="button" className="ze-plate" data-work={i} data-sheet={`plate-${i}`} tabIndex={i === index ? 0 : -1} aria-hidden={i !== index || undefined} aria-label={one.title[locale]} onClick={() => (i === index ? open(one) : pick(i))}><img loading="lazy" decoding="async" src={one.image} alt="" draggable={false} style={{ objectPosition: one.focus }} /></button>
          ))}
        </div>
        <div className="ze-steps" data-near="2">
          <button type="button" onClick={() => pick(index - 1)} disabled={!index} aria-label={words.prev}><ChevronLeft /></button>
          <ol>{FRONT_WORKS.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} aria-label={one.title[locale]} onClick={() => pick(i)} /></li>)}</ol>
          <button type="button" onClick={() => pick(index + 1)} disabled={index === many - 1} aria-label={words.next}><ChevronRight /></button>
        </div>
        <ZeldaSpot egg="chest" label={words.eggs.chest} />
      </div>
    </section>
  );
};
