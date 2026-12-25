import type { FC } from 'react';
import { ArrowRight, ArrowUpRight, FileText, Play } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { useStartAtTop } from '../../hooks/useStartAtTop';
import { PROJECTS_DATA, type ProjectSpec } from '../../content/works';
import { soundFX } from '../../lib/sound';
import { SubPageFrame } from '../common/SubPageFrame';
import { IdeaBookEntry } from '../ideas/IdeaBookEntry';
import { ReaderTools, useShelf } from '../common/ReaderTools';
import { ALL_WORKS_COPY } from '../../content/works/copy';

export const AllWorksPage: FC<{
  locale: Locale;
  backLabel: string;
  onBack: () => void;
  onOpenSpec: (proj: ProjectSpec, play?: boolean) => void;
  onOpenIdeaBook: () => void;
}> = ({ locale, backLabel, onBack, onOpenSpec, onOpenIdeaBook }) => {
  const t = ALL_WORKS_COPY[locale];
  // 前のページが消えきってから先頭へ戻す（先に戻すと、消えていく途中のページが、表紙まで飛んで見える）
  useStartAtTop('works-list');
  const shelf = useShelf(locale, PROJECTS_DATA, p => `work:${p.id}`);

  return (
    <SubPageFrame
      backLabel={backLabel}
      onBack={onBack}
      tag={`${t.tag} // ${t.count(PROJECTS_DATA.length)}`}
      title={t.title}
      lead={t.lead}
    >
      {shelf.controls}
      <div className="divide-y divide-[var(--c-rule)] border-t border-b border-[var(--c-rule)]">
        {shelf.entries.map((project, idx) => (
          <div
            key={project.id}
            className="group py-7 flex flex-col md:flex-row md:items-center gap-5 md:gap-8 hover:bg-white/50 dark:hover:bg-[var(--c-surface)] px-4 -mx-4 transition-colors"
          >
            <div className="hidden md:block w-7 shrink-0 text-xs font-mono text-[var(--c-accent)]">
              {String(idx + 1).padStart(2, '0')}
            </div>

            <button
              type="button"
              onMouseEnter={() => soundFX.playBlip(560)}
              onClick={() => onOpenSpec(project, false)}
              className="w-full md:w-[300px] lg:w-[360px] shrink-0 overflow-hidden border border-[var(--c-rule)] bg-black/15 cursor-pointer text-left"
            >
              <img
                src={project.image}
                style={{ objectPosition: project.focus }}
                alt={project.title[locale]}
                loading="lazy"
                className="w-full aspect-video object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            </button>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono tracking-[0.14em] text-[var(--c-ink-3)]">
                <span className="md:hidden text-[var(--c-accent)]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{project.roleTag[locale]}</span>
                <span>·</span>
                <span>{project.engineTag}</span>
                <span>·</span>
                <span>{project.year}</span>
              </div>

              <button
                type="button"
                onMouseEnter={() => soundFX.playBlip(560)}
                onClick={() => onOpenSpec(project, false)}
                className="block mt-1.5 text-left cursor-pointer"
              >
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight leading-snug group-hover:text-[var(--c-accent)] transition-colors">
                  {project.title[locale]}
                </h2>
              </button>

              <p className="mt-2 text-sm text-[var(--c-ink-2)] leading-relaxed line-clamp-2">
                {project.summary[locale]}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <ReaderTools mode="links" item={`work:${project.id}`} locale={locale} />
                <button
                  type="button"
                  onMouseEnter={() => soundFX.playBlip(600)}
                  onClick={() => onOpenSpec(project, false)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono tracking-wider btn-3d-secondary cursor-pointer"
                >
                  <span>{t.openSpec}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {project.proposalPdf && (
                  <a
                    href={project.proposalPdf.url}
                    target="_blank"
                    rel="noreferrer"
                    onMouseEnter={() => soundFX.playBlip(620)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono tracking-wider btn-3d-secondary cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[var(--c-accent)] shrink-0" />
                    <span>{t.proposal}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </a>
                )}

                {project.playUrl && (
                  <button
                    type="button"
                    onMouseEnter={() => soundFX.playBlip(660)}
                    onClick={() => onOpenSpec(project, true)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono tracking-wider btn-3d-primary cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{t.playNow}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <IdeaBookEntry locale={locale} onOpen={onOpenIdeaBook} />
    </SubPageFrame>
  );
};
