import { useChapterChoice } from '../../../hooks/useChapterChoice';
import { type CSSProperties, type FC } from 'react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { PairTitle } from './PairTitle';

/** 右半分は、並びを逆にしておく。左右が反対へ流れて、同じ作品で出会う */
const LEFT = FRONT_WORKS;
const RIGHT = [...FRONT_WORKS].reverse();

/** 作品：2 つに切れた絵。選ぶと、左半分は上へ、右半分は下へ回り、真ん中でぴたりと合って、縫い目が締まる */
export const PairWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  const [active, setActive] = useChapterChoice('works');
  const project = FRONT_WORKS[active];
  const go = (i: number) => {
    if (i === active) return;
    soundFX.playTurn();
    setActive(i);
  };
  return (
    <section id="works" className="pr-works">
      <header>
        <PairTitle>{c.worksTitle}</PairTitle>
        <p className="pr-lead">{c.worksLead}</p>
      </header>
      <button type="button" className="pr-frame" tabIndex={-1} aria-hidden="true" style={{ '--i': active, '--last': LEFT.length - 1 } as CSSProperties} onClick={() => onOpen(project)}>
        <span className="pr-half"><span>{LEFT.map(one => <img loading="lazy" decoding="async" key={one.id} src={one.image} alt="" style={{ objectPosition: one.focus }} />)}</span></span>
        <span className="pr-half"><span>{RIGHT.map(one => <img loading="lazy" decoding="async" key={one.id} src={one.image} alt="" style={{ objectPosition: one.focus }} />)}</span></span>
        <i key={active} className="pr-sewn" />
      </button>
      <nav aria-label={c.worksTitle}>
        {FRONT_WORKS.map((one, i) => (
          <button key={one.id} type="button" aria-current={i === active || undefined} onClick={() => go(i)}><i className="pr-button" aria-hidden="true" /><span>{one.title[locale].split(/｜|: /)[0]}<small>{one.roleTag[locale]}</small></span></button>
        ))}
      </nav>
      <article aria-live="polite">
        <div>
          <p className="pr-role">{project.roleTag[locale]}</p>
          <WorkTitle title={project.title[locale]} as="h3" />
          <p>{project.summary[locale]}</p>
        </div>
        <div>
          <dl>{project.metrics.map(metric => <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{metric.value[locale]}</dd></div>)}</dl>
          <WorkActions project={project} locale={locale} onOpen={onOpen} />
          <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
        </div>
      </article>
    </section>
  );
};
