import { useChapterChoice } from '../../../hooks/useChapterChoice';
import { type FC } from 'react';
import pennant from '../../../assets/textures/sky/pennant.webp';
import sail from '../../../assets/textures/sky/sail.webp';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { SkyCrab } from './SkyEggs';
import { SkyTitle } from './SkyTitle';
import { SkySheet } from './SkyVoyage';

/** 作品：帆に大きく掲げた絵と、その横の依頼書。下の小旗を選ぶと、帆が張りかえられる */
export const SkyWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  const [active, setActive] = useChapterChoice('works');
  const project = FRONT_WORKS[active];
  const go = (i: number) => {
    if (i === active) return;
    soundFX.playTurn();
    setActive(i);
  };
  return (
    <SkySheet id="works" className="sk-works" eggs={<SkyCrab id="fields" room={2} locale={locale} />}>
      <header>
        <SkyTitle>{c.worksTitle}</SkyTitle>
        <p className="sk-lead">{c.worksLead}</p>
      </header>
      <button key={project.id} type="button" className="sk-sail" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(project)}>
        <img src={sail} alt="" />
        <span><img src={project.image} alt="" /></span>
      </button>
      <article className="sk-quest" aria-live="polite">
        <p className="sk-role">{project.roleTag[locale]}</p>
        <WorkTitle title={project.title[locale]} as="h3" />
        <p>{project.summary[locale]}</p>
        <dl>{project.metrics.map(metric => <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{phrase(metric.value[locale], locale)}</dd></div>)}</dl>
        <WorkActions project={project} locale={locale} onOpen={onOpen} />
        <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
      </article>
      <nav className="sk-pennants" aria-label={c.worksTitle}>
        {FRONT_WORKS.map((one, i) => (
          <button key={one.id} type="button" aria-current={i === active || undefined} onClick={() => go(i)}><img src={pennant} alt="" /><span>{one.title[locale].split(/｜|: /)[0]}</span></button>
        ))}
      </nav>
    </SkySheet>
  );
};
