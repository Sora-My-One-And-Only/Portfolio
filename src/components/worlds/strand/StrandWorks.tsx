import type { FC } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { FRONT_WORKS } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { IDEA_BOOK_COPY } from '../../../content/idea-book';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import type { ProjectSpec } from '../../../content/works';
import { EASE_OUT_EXPO } from '../../../lib/motion';
import { WorkActions } from '../WorkActions';
import { WorkTitle } from '../WorkTitle';
import { StrandHead } from './StrandHead';
import { StrandPlate } from './StrandPlate';

/** 大きく載せる作品の数（残りは「すべての作品」ページで） */
const FEATURED = 3;

/** 作品：画面の端まで届く図版が、走査で現れる。文章は、枠に入れず、霧の上に直に置く */
export const StrandWorks: FC<{
  locale: Locale;
  onOpen: (project: ProjectSpec, play?: boolean) => void;
  onOpenList: () => void;
  onOpenIdeas: () => void;
}> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  return (
    <section id="works" className="st-section st-works">
      <StrandHead num="02" title={c.worksTitle} lead={c.worksLead} />
      {FRONT_WORKS.slice(0, FEATURED).map(project => (
        <article key={project.id} className="st-order">
          <StrandPlate image={project.image} focus={project.focus} onOpen={() => onOpen(project)} />
          <motion.div
            className="st-order-text st-fog"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
          >
            <p className="st-order-kind">{project.roleTag[locale]}</p>
            <WorkTitle title={project.title[locale]} as="h3" />
            <p className="st-order-lead">{project.summary[locale]}</p>
            <dl>
              {project.metrics.map(metric => (
                <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{metric.value[locale]}</dd></div>
              ))}
            </dl>
            <WorkActions project={project} locale={locale} onOpen={onOpen} />
          </motion.div>
        </article>
      ))}
      <div className="st-more st-fog">
        <button type="button" onClick={onOpenList}>{c.viewAllWorks}<ArrowRight className="h-5 w-5" strokeWidth={1.3} /></button>
        <button type="button" onClick={onOpenIdeas}>{IDEA_BOOK_COPY[locale].entry}<ArrowRight className="h-5 w-5" strokeWidth={1.3} /></button>
      </div>
    </section>
  );
};
