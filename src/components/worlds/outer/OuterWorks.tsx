import { useChapterChoice } from '../../../hooks/useChapterChoice';
import { type CSSProperties, type FC } from 'react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { OuterEggs } from './OuterEggs';

const COUNT = FRONT_WORKS.length;

/** 作品：太陽を回る星。1 つを選ぶと、星の並びが回って、その星が手前へ来る */
export const OuterWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  /** 回した数。近いほうへ回れるよう、周をまたいでも戻さない */
  const [spun, setSpun] = useChapterChoice('works');
  const active = ((spun % COUNT) + COUNT) % COUNT;
  const project = FRONT_WORKS[active];
  const pick = (i: number) => {
    if (i === active) return onOpen(FRONT_WORKS[i]);
    soundFX.playSelect();
    const step = ((i - active) % COUNT + COUNT) % COUNT;
    setSpun(spun + (step > COUNT / 2 ? step - COUNT : step));
  };

  return (
    <section id="works" className="ow-section ow-works">
      <div className="ow-works-text">
        <h2>{c.worksTitle}</h2>
        <p className="ow-lead">{c.worksLead}</p>
        <article key={project.id} aria-live="polite">
          <p className="ow-role">{project.roleTag[locale]}</p>
          <WorkTitle title={project.title[locale]} as="h3" />
          <p>{project.summary[locale]}</p>
          <dl>{project.metrics.map(metric => <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{metric.value[locale]}</dd></div>)}</dl>
          <WorkActions project={project} locale={locale} onOpen={onOpen} />
        </article>
        <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
      </div>
      <div className="ow-orrery" style={{ '--spun': spun } as CSSProperties}>
        <i className="ow-orrery-path" aria-hidden="true" />
        <i className="ow-orrery-sun" aria-hidden="true" />
        {FRONT_WORKS.map((one, i) => (
          <button key={one.id} type="button" className="ow-planet" style={{ '--i': i } as CSSProperties} aria-pressed={i === active} aria-label={one.title[locale]} onClick={() => pick(i)}>
            <img loading="lazy" decoding="async" src={one.image} alt="" style={{ objectPosition: one.focus }} />
          </button>
        ))}
      </div>
      <OuterEggs locale={locale} room={2} names={['drums']} />
    </section>
  );
};
