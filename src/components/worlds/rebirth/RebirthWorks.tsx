import { useChapterChoice } from '../../../hooks/useChapterChoice';
import { useSwap } from '../../../hooks/useSwap';
import { type CSSProperties, type FC } from 'react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';

/** 作品：武器の穴にはめたマテリア。選んだ玉から光が広がって、絵が替わる */
export const RebirthWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  const [active, setActive] = useChapterChoice('works');
  const { before } = useSwap(active);
  const project = FRONT_WORKS[active];
  const go = (i: number) => {
    if (i === active) return;
    soundFX.playTurn();
    setActive(i);
  };
  return (
    <section id="works" className="rb-works">
      <header className="rb-window">
        <h2>{c.worksTitle}</h2>
        <p>{c.worksLead}</p>
      </header>
      <nav className="rb-window rb-slots" aria-label={c.worksTitle}>
        {FRONT_WORKS.map((one, i) => (
          <button key={one.id} type="button" aria-current={i === active || undefined} onClick={() => go(i)}>
            <i aria-hidden="true"><b className="rb-orb" data-kind={i} /></i><span>{one.title[locale].split(/｜|: /)[0]}</span>
          </button>
        ))}
      </nav>
      <button type="button" className="rb-view" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(project)}>
        <img src={FRONT_WORKS[before].image} alt="" style={{ objectPosition: FRONT_WORKS[before].focus }} />
        <span key={active} data-kind={active} style={{ '--from': `${(active + 0.5) / FRONT_WORKS.length * 100}%` } as CSSProperties}><img src={project.image} alt="" style={{ objectPosition: project.focus }} /></span>
      </button>
      <article className="rb-window" aria-live="polite">
        <p className="rb-role">{project.roleTag[locale]}</p>
        <WorkTitle title={project.title[locale]} as="h3" />
        <p>{project.summary[locale]}</p>
        <dl>{project.metrics.map(metric => <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{metric.value[locale]}</dd></div>)}</dl>
        <WorkActions project={project} locale={locale} onOpen={onOpen} />
        <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
      </article>
    </section>
  );
};
