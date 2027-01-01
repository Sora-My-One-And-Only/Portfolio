import { useRef, type CSSProperties, type FC, type FocusEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { cardSize } from '../../../content/works';
import { pasted, skipped, TRACK } from '../../../lib/stage/last/year';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { SeasonCard } from './SeasonCard';

/** 作品：秋の通り。スクロールすると、紅葉したつたの這う壁に沿って、横へ歩く。写真は、その壁に貼ってある（背景のカメラも、同じだけ動く） */
export const LastWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  const section = useRef<HTMLElement>(null);
  /** キーボードで次の作品のボタンへ移ったら、その写真の前まで歩く */
  const walkTo = (event: FocusEvent, i: number) => {
    const box = section.current!;
    const walk = box.offsetHeight - innerHeight;
    if (walk < innerHeight || !event.target.matches(':focus-visible')) return;
    const [wide, start] = [TRACK * innerHeight, skipped(innerWidth / innerHeight) * innerHeight];
    const go = Math.min(1, Math.max(0, (pasted(i) * innerHeight - innerWidth / 2 - start) / (wide - innerWidth - start)));
    scrollTo({ top: box.getBoundingClientRect().top + scrollY + walk * go });
  };
  return (
    <section id="works" ref={section} className="lt-screen lt-walk">
      <div className="lt-stage">
        <SeasonCard locale={locale} at={1} />
        <div className="lt-bench" data-scroll-strip>
          <div className="lt-track">
            <header>
              <h2>{c.worksTitle}</h2>
              <p>{c.worksLead}</p>
              <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
              <ArrowRight className="lt-onward" aria-hidden="true" />
            </header>
            {FRONT_WORKS.map((project, i) => (
              <article key={project.id} style={{ '--i': i } as CSSProperties} onFocus={event => walkTo(event, i)}>
                <button type="button" className="lt-print" onClick={() => onOpen(project)} tabIndex={-1} aria-hidden="true"><img src={project.image} {...cardSize(project)} alt="" loading="lazy" /></button>
                <div>
                  <p>{project.roleTag[locale]}</p>
                  <WorkTitle title={project.title[locale]} as="h3" />
                  <p>{project.summary[locale]}</p>
                </div>
                <dl>{project.metrics.map(metric => <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{metric.value[locale]}</dd></div>)}</dl>
                <WorkActions project={project} locale={locale} onOpen={onOpen} />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
