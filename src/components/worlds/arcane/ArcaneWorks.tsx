import { useEffect, useRef, type CSSProperties, type FC } from 'react';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { PROJECTS_DATA } from '../../../content/works';
import { ARCANE_WORDS } from '../../../content/world-words/arcane';
import { carry } from '../../../lib/carry';
import { hang } from '../../../lib/scene/arcane-plates';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Heading } from './Heading';
import { useStay } from './useStay';
import { useWheel } from './useWheel';
import { withEnd } from './withEnd';

const MANY = PROJECTS_DATA.length, order = (n: number) => ({ '--n': n }) as CSSProperties;
/** 最後に見ていた作品と、もう見た作品。作品のページから戻ったときに、同じ所を見せる */
let last = 0;
const known = new Set([0]);

/** 作品（水の区画）：5 つの名前を書いた輪を回すと、真上に来た作品の絵が、まずペンの下書きになり、7 回の筆で色が付く */
export const ArcaneWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], words = ARCANE_WORDS[locale], area = useRef<HTMLElement>(null), touched = useRef(() => {});
  const { index, go, pick, bind } = useWheel(last, () => touched.current(), i => { last = i; known.add(i); soundFX.playTurn(); });
  const { hand } = useStay(area, { count: MANY, index, go });
  touched.current = hand;
  const project = PROJECTS_DATA[index];
  useEffect(() => { const near = (by: number) => PROJECTS_DATA[(index + by + MANY) % MANY].image; hang(2, project.image, [near(1), near(-1)]); }, [index, project]);
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.ac-plate img') ?? null, '.work-stage img', { ms: 760, className: 'ac-carried' }); onOpen(work, play); };
  return (
    <section id="works" className="ac-chapter ac-works" ref={area}>
      <div className="ac-stage">
        <i className="ac-bay" aria-hidden="true" />
        <Heading>{c.worksTitle}</Heading>
        <div className="ac-dial" role="group" aria-label={c.worksTitle} {...bind}>
          <i className="ac-round" data-ink="dial" data-wash="0.5" aria-hidden="true" />
          <i className="ac-top" data-wash="0.9" aria-hidden="true" />
          <button type="button" className="ac-plate" data-slot="1" aria-label={project.title[locale]} onClick={() => open(project)}>
            <img key={project.id} src={project.image} alt="" draggable={false} data-ink="plate" data-slot="1" />
          </button>
          <div className="ac-steps">
            <button type="button" className="ac-arrow" data-ink="arrow" data-slot="2" aria-label={words.prev} onClick={() => pick(index - 1)} />
            <ol>{PROJECTS_DATA.map((one, i) => <li key={one.id}><button type="button" data-ink="pip" data-wash="0" data-slot={i + 4} data-kept={known.has(i) || undefined} aria-current={i === index || undefined} aria-label={one.title[locale]} onClick={() => pick(i)}>{i + 1}</button></li>)}</ol>
            <button type="button" className="ac-arrow" data-ink="arrow" data-slot="3" aria-label={words.next} onClick={() => pick(index + 1)} />
          </div>
        </div>
        <article className="ac-work" key={project.id}>
          <p className="ac-kind ac-ink">{project.roleTag[locale]}</p>
          <div className="ac-ink" style={order(0.4)}><WorkTitle title={project.title[locale]} as="h3" /></div>
          <p className="ac-summary ac-ink" style={order(1.2)}>{withEnd(project.summary[locale], locale)}</p>
          <dl className="ac-metrics">{project.metrics.map((item, i) => <div key={item.label.en} className="ac-ink" style={order(2 + i * 0.5)}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
          <WorkActions project={project} locale={locale} onOpen={open} />
        </article>
        <WorksMore locale={locale} className="ac-more" onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
      </div>
    </section>
  );
};
