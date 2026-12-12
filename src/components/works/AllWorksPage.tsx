import type { FC } from 'react';
import { ArrowRight, ArrowUpRight, FileText, Play } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { PROJECTS_DATA, type ProjectSpec } from '../../content/works';
import { soundFX } from '../../lib/sound';
import { SubPageFrame } from '../common/SubPageFrame';
import { IdeaBookEntry } from '../ideas/IdeaBookEntry';
import { ReaderTools, useShelf } from '../common/ReaderTools';

const ALL_WORKS_COPY: Record<
  Locale,
  {
    tag: string;
    title: string;
    lead: string;
    back: string;
    openSpec: string;
    playNow: string;
    proposal: string;
    count: (n: number) => string;
  }
> = {
  ja: {
    tag: 'WORKS ARCHIVE',
    title: '作品一覧',
    lead: '企画書・チーム制作・個人ツールの全作品です。',
    back: 'トップへ戻る',
    openSpec: '作品詳細を見る',
    playNow: 'ブラウザで遊ぶ',
    proposal: '企画書 PDF',
    count: (n) => `全 ${n} 作品`,
  },
  zh: {
    tag: 'WORKS ARCHIVE',
    title: '全部作品',
    lead: '企划书、团队作品与个人工具，全部在这里。',
    back: '返回首页',
    openSpec: '查看作品详情',
    playNow: '网页版试玩',
    proposal: '企划书 PDF',
    count: (n) => `共 ${n} 件作品`,
  },
  en: {
    tag: 'WORKS ARCHIVE',
    title: 'All Works',
    lead: 'Every proposal, team project and personal tool.',
    back: 'Back to portfolio',
    openSpec: 'View work details',
    playNow: 'Play in browser',
    proposal: 'Proposal PDF',
    count: (n) => `${n} works total`,
  },
};

export const AllWorksPage: FC<{
  locale: Locale;
  onBackToMain: () => void;
  onOpenSpec: (proj: ProjectSpec, play?: boolean) => void;
  onOpenIdeaBook: () => void;
}> = ({ locale, onBackToMain, onOpenSpec, onOpenIdeaBook }) => {
  const t = ALL_WORKS_COPY[locale];
  const shelf = useShelf(locale, PROJECTS_DATA, p => `work:${p.id}`);

  return (
    <SubPageFrame
      backLabel={t.back}
      onBack={onBackToMain}
      tag={`${t.tag} // ${t.count(PROJECTS_DATA.length)}`}
      title={t.title}
      lead={t.lead}
    >
      {shelf.controls}
      <div className="divide-y divide-[var(--c-rule)] dark:divide-[var(--c-rule)] border-t border-b border-[var(--c-rule)] dark:border-[var(--c-rule)]">
        {shelf.entries.map((project, idx) => (
          <div
            key={project.id}
            className="group py-7 flex flex-col md:flex-row md:items-center gap-5 md:gap-8 hover:bg-white/50 dark:hover:bg-[var(--c-surface)] px-4 -mx-4 transition-colors"
          >
            <div className="hidden md:block w-7 shrink-0 text-xs font-mono text-[var(--c-accent)] dark:text-[var(--c-accent)]">
              {String(idx + 1).padStart(2, '0')}
            </div>

            <button
              type="button"
              onMouseEnter={() => soundFX.playBlip(560)}
              onClick={() => onOpenSpec(project, false)}
              className="w-full md:w-[300px] lg:w-[360px] shrink-0 overflow-hidden border border-[var(--c-rule)] dark:border-[var(--c-rule)] bg-black/15 cursor-pointer text-left"
            >
              <img
                src={project.image}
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
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight leading-snug group-hover:text-[var(--c-accent)] dark:group-hover:text-[var(--c-accent)] transition-colors">
                  {project.title[locale]}
                </h2>
              </button>

              <p className="mt-2 text-sm text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed line-clamp-2">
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
