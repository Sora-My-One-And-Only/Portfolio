import { useChapterChoice } from '../../../hooks/useChapterChoice';
import { type FC } from 'react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { cardSize } from '../../../content/works';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { RiftTitle } from './RiftTitle';

/** 作品：チャンピオン選び。左の味方の列から 1 つ選ぶと、うしろまで、その作品の色に染まる。下の板で決定する */
export const RiftWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  const [active, setActive] = useChapterChoice('works');
  const project = FRONT_WORKS[active];
  const pick = (i: number) => {
    if (i === active) return;
    soundFX.playTurn();
    setActive(i);
  };
  return (
    <section id="works" className="rf-section rf-works">
      <div className="rf-splash" aria-hidden="true">
        {FRONT_WORKS.map((one, i) => <img key={one.id} src={one.image} alt="" loading="lazy" data-on={i === active || undefined} />)}
      </div>
      <header>
        <RiftTitle>{c.worksTitle}</RiftTitle>
        <p className="rf-lead">{c.worksLead}</p>
      </header>
      <nav className="rf-team" aria-label={c.worksTitle}>
        {FRONT_WORKS.map((one, i) => (
          <button key={one.id} type="button" aria-current={i === active || undefined} onClick={() => pick(i)}>
            <i aria-hidden="true"><img loading="lazy" decoding="async" src={one.image} alt="" style={{ objectPosition: one.focus }} /></i>
            <span>{one.title[locale].split(/｜|: /)[0]}<small>{one.roleTag[locale]}</small></span>
          </button>
        ))}
      </nav>
      <div className="rf-stage">
        <div className="rf-frame" key={project.id}><img loading="lazy" decoding="async" src={project.image} {...cardSize(project)} alt="" /></div>
        <WorkActions project={project} locale={locale} onOpen={onOpen} />
      </div>
      <article key={project.id} aria-live="polite">
        <p className="rf-role">{project.roleTag[locale]}</p>
        <WorkTitle title={project.title[locale]} as="h3" />
        <p>{project.summary[locale]}</p>
        <dl>{project.metrics.map(metric => <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{metric.value[locale]}</dd></div>)}</dl>
        <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
      </article>
    </section>
  );
};
