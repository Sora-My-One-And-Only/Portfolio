import { useChapterChoice } from '../../../hooks/useChapterChoice';
import { type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { FRONT_WORKS } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { IDEA_BOOK_COPY } from '../../../content/idea-book';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import type { ProjectSpec } from '../../../content/works';
import { soundFX } from '../../../lib/sound';
import { WorkActions } from '../WorkActions';
import { CyberHead } from './CyberHead';

/** 作品：ゲームの依頼画面のように、左の一覧で選ぶと、右の詳細が入れ替わる */
export const CyberWorks: FC<{
  locale: Locale;
  onOpen: (project: ProjectSpec, play?: boolean) => void;
  onOpenList: () => void;
  onOpenIdeas: () => void;
}> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  const [index, setIndex] = useChapterChoice('works');
  const active = FRONT_WORKS[index];

  return (
    <section id="works" className="cy-section">
      <CyberHead title={c.worksTitle} lead={c.worksLead} />
      <div className="cy-jobs">
        <div className="cy-jobs-list">
          {FRONT_WORKS.map((project, i) => (
            <button
              key={project.id}
              type="button"
              aria-pressed={project === active}
              onClick={() => { soundFX.playTurn(); setIndex(i); }}
            >
              <strong>{project.title[locale]}</strong>
              <small>{project.roleTag[locale]}</small>
            </button>
          ))}
          <button type="button" className="cy-jobs-more" onClick={onOpenList}>{c.viewAllWorks}<ArrowRight className="h-4 w-4" /></button>
          <button type="button" className="cy-jobs-more" onClick={onOpenIdeas}>{IDEA_BOOK_COPY[locale].entry}<ArrowRight className="h-4 w-4" /></button>
        </div>

        {/* 選び直すたびに作り直して、絵の乱れと文字の現れ方を、はじめから見せる */}
        <article key={active.id} className="cy-job" aria-live="polite">
          <button type="button" className="cy-job-plate" onClick={() => onOpen(active)} tabIndex={-1} aria-hidden="true">
            <img src={active.image} alt="" style={{ objectPosition: active.focus }} />
            <img src={active.image} alt="" style={{ objectPosition: active.focus }} />
          </button>
          <div className="cy-job-text">
            <h3>{active.title[locale]}</h3>
            <p>{active.summary[locale]}</p>
            <WorkActions project={active} locale={locale} onOpen={onOpen} />
          </div>
          <dl>
            {active.metrics.map(metric => (
              <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{metric.value[locale]}</dd></div>
            ))}
          </dl>
        </article>
      </div>
    </section>
  );
};
