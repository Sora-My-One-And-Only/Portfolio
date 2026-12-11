import type { FC } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { PROJECTS_DATA, type ProjectSpec } from '../../content/works';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { soundFX } from '../../lib/sound';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { EditorialWorkSpread } from './EditorialWorkSpread';
import { IdeaBookEntry } from '../ideas/IdeaBookEntry';

/** トップページに大きく載せる作品の数（残りは「すべての作品」ページで） */
const FEATURED_COUNT = 3;

/**
 * CHAPTER 02. 作品設定資料集 (`#works`)
 * 左右交互の見開きレイアウトに、大きな図版と注釈を並べる
 */
export const WorksSection: FC<{
  locale: Locale;
  onOpenWorksList: () => void;
  onOpenIdeaBook: () => void;
  onOpenSpec: (proj: ProjectSpec, play?: boolean) => void;
}> = ({ locale, onOpenWorksList, onOpenIdeaBook, onOpenSpec }) => {
  const c = EDITORIAL_COPY[locale];

  return (
    <section
      id="works"
      className="section-lazy py-28 lg:py-40 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)]"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-12">
        {/* 章の見出し */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-24 pb-10 rule-bottom"
        >
          <div className="max-w-3xl min-w-0">
            <div className="text-xs font-mono tracking-[0.24em] text-[var(--c-accent)] dark:text-[var(--c-accent)] mb-4 editorial-callout-line">
              {c.worksChapter}
            </div>
            <h2 className="font-editorial text-3xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight leading-[1.12] min-h-[1.15em]">
              {c.worksTitle}
            </h2>
            <p className="mt-5 text-base sm:text-lg text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed min-h-[3.5rem]">
              {c.worksLead}
            </p>
          </div>

          <div className="flex flex-col gap-3 self-start lg:self-auto shrink-0">
            <button
              type="button"
              onMouseEnter={() => soundFX.playBlip(580)}
              onClick={onOpenWorksList}
              className="inline-flex items-center justify-between gap-2.5 h-11 min-w-[220px] px-5 text-xs font-mono tracking-wider btn-3d-secondary cursor-pointer shrink-0 whitespace-nowrap"
            >
              <span>{c.viewAllWorks}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
            <IdeaBookEntry locale={locale} compact onOpen={onOpenIdeaBook} />
          </div>
        </motion.div>

        {/* 作品の見開き（視差スクロール付き） */}
        <div className="space-y-28 lg:space-y-36">
          {PROJECTS_DATA.slice(0, FEATURED_COUNT).map((project, idx) => (
            <EditorialWorkSpread
              key={project.id}
              project={project}
              idx={idx}
              locale={locale}
              platePrefix={c.platePrefix}
              annotationHeader={c.annotationHeader}
              openSpecLabel={c.openSpec}
              playNowLabel={c.playNowBtn}
              onOpenSpec={onOpenSpec}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
