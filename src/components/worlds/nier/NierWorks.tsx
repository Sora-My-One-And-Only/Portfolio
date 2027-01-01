import { useRef, type FC } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { NIER_WORDS } from '../../../content/world-words/nier';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useWide } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Plate } from './Plate';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, PICTURES = FRONT_WORKS.map(one => one.image);
/** 最後に見ていた作品。作品のページから戻ったときに、同じ所を見せる */
let last = 0;

/** 作品：左が一覧、右が記録。スクロールすると、カーソルが次の行へ下り、絵は、方形に食べられて次に替わる */
export const NierWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], words = NIER_WORDS[locale], many = FRONT_WORKS.length, pinned = useWide() && !calm, area = useRef<HTMLElement>(null);
  const glide = useGlide({ count: many, start: last, unit: () => Math.min(460, innerWidth * 0.6), spring: { stiffness: 900, damping: 60, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } });
  const { index } = glide, project = FRONT_WORKS[index], { hand } = usePinnedSteps(area, { count: many, index, go: glide.go, on: pinned, held: glide.held });
  const pick = (i: number) => { hand(); glide.go(i); };
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.ni-plate > img') ?? null, '.work-stage img', { ms: 720, className: 'ni-carried' }); onOpen(work, play); };
  return (
    <section id="works" className="ni-works" ref={area} data-pinned={pinned || undefined}>
      <div className="ni-works-view" onPointerDownCapture={hand} onKeyDownCapture={hand}>
        <div className="ni-works-list" data-clear>
          <h2 className="ni-heading">{c.worksTitle}</h2>
          <p className="ni-lead">{c.worksLead}</p>
          <ul>
            {FRONT_WORKS.map((one, i) => (
              <li key={one.id}><button type="button" className="ni-row" aria-current={i === index || undefined} onClick={() => pick(i)}><i aria-hidden="true" /><span>{one.title[locale].split(/｜|: /)[0]}</span></button></li>
            ))}
          </ul>
          <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
        </div>
        <div className="ni-record" data-clear {...glide.bind} role="group" aria-label={c.worksTitle}>
          <button type="button" className="ni-plate" aria-label={project.title[locale]} onClick={() => open(project)}><Plate src={project.image} focus={project.focus} ahead={PICTURES} /></button>
          <button type="button" className="ni-step" data-way="prev" onClick={() => pick(index - 1)} disabled={!index} aria-label={words.prev}><ChevronLeft /></button>
          <button type="button" className="ni-step" data-way="next" onClick={() => pick(index + 1)} disabled={index === many - 1} aria-label={words.next}><ChevronRight /></button>
        </div>
        <article className="ni-info" key={project.id} data-clear>
          <div className="ni-info-name"><p className="ni-kind">{project.roleTag[locale]}</p><WorkTitle title={project.title[locale]} as="h3" /></div>
          <div className="ni-info-text"><p>{project.summary[locale]}</p><WorkActions project={project} locale={locale} onOpen={open} /></div>
          <dl>{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{phrase(item.value[locale], locale)}</dd></div>)}</dl>
        </article>
      </div>
    </section>
  );
};
