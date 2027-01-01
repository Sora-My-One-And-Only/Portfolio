import { useChapterChoice } from '../../../hooks/useChapterChoice';
import { useEffect, type FC } from 'react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { cardSize } from '../../../content/works';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import { cue } from '../../../lib/stage/cue';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { PortalSign } from './PortalSign';

/** 作品：番号を押すと、壁の小さなパネルが 1 枚ずつ裏返って、次の作品の絵になる（lib/stage/portal/flip.ts） */
export const PortalWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  const [active, setActive] = useChapterChoice('works');
  const project = FRONT_WORKS[active];
  // 10 からが、作品の番号
  useEffect(() => { cue(10 + active)(); }, [active]);

  return (
    <section id="works" className="pt-room-section">
      <div className="pt-stage pt-works">
        <button type="button" className="pt-screen" data-sheet="screen" aria-label={project.title[locale]} onClick={() => onOpen(project)}><img loading="lazy" decoding="async" src={project.image} {...cardSize(project)} alt="" /></button>
        <div className="pt-plate pt-plate-works" data-sheet="info">
          <PortalSign index={2} title={c.worksTitle} lead={c.worksLead} />
          <div className="pt-tests" role="group" aria-label={c.worksTitle}>
            {FRONT_WORKS.map((one, i) => (
              <button key={one.id} type="button" aria-pressed={i === active} aria-label={one.title[locale]} title={one.title[locale]}
                onClick={() => { soundFX.playTurn(); setActive(i); }}>{String(i + 1).padStart(2, '0')}</button>
            ))}
          </div>
          <article key={project.id} className="pt-work" aria-live="polite">
            <p>{project.roleTag[locale]}</p>
            <WorkTitle title={project.title[locale]} as="h3" />
            <p>{project.summary[locale]}</p>
            <dl>{project.metrics.map(metric => <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{phrase(metric.value[locale], locale)}</dd></div>)}</dl>
            <WorkActions project={project} locale={locale} onOpen={onOpen} />
          </article>
          <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
        </div>
      </div>
    </section>
  );
};
