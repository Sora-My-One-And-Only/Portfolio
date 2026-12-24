import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { PROJECTS_DATA, type ProjectSpec } from '../../content/works';
import { getProposalDeck } from '../../content/proposals';
import { WorkProposal } from './WorkProposal';
import { SubPageBar } from '../common/SubPageFrame';
import { ALL_WORKS_COPY, PLAY_COPY } from '../../content/works/copy';
import { ReaderTools } from '../common/ReaderTools';
import { around } from '../../lib/neighbours';
import { soundFX } from '../../lib/sound';
import { WorkPlayStage } from './WorkPlayStage';
import { WorkDesign } from './WorkDesign';

interface WorkDetailSubPageProps {
  project: ProjectSpec;
  locale: Locale;
  githubUsername: string;
  startPlaying?: boolean;
  backLabel?: string;
  onBackToMain: () => void;
  onSelectProject: (proj: ProjectSpec) => void;
}

export const WorkDetailSubPage: React.FC<WorkDetailSubPageProps> = ({
  project,
  locale,
  githubUsername,
  startPlaying = false,
  backLabel,
  onBackToMain,
  onSelectProject,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [project.id]);

  const viewerRef = useRef<HTMLElement>(null);
  const proposalDeck = project.proposalPdf ? getProposalDeck(project.id) : null;

  const { prev: prevProject, next: nextProject } = around(PROJECTS_DATA, project);

  return (
    <motion.div
      key={`work-subpage-${project.id}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen py-16 sm:py-24"
    >
      <div className="max-w-6xl mx-auto px-6 sm:py-0 sm:px-12">
        <SubPageBar backLabel={backLabel ?? ALL_WORKS_COPY[locale].back} onBack={onBackToMain}>
          {project.repoName && (
            <a
              href={`https://github.com/${githubUsername}/${project.repoName}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono text-[var(--c-ink-2)] hover:text-[var(--c-accent)] btn-3d-secondary"
            >
              <span>GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </SubPageBar>

        {/* Asymmetric Editorial Spread Header: Title + Telemetry Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pb-12 mb-12 rule-bottom">
          <div className="lg:col-span-8">
            <div className="text-xs font-mono tracking-[0.22em] text-[var(--c-accent)] mb-3 editorial-callout-line">
              {project.code} · {project.roleTag[locale]} · {project.engineTag}
            </div>
            <h1 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.14]">
              {project.title[locale]}
            </h1>
            <p className="mt-5 text-sm sm:text-base font-mono text-[var(--c-ink-2)] leading-relaxed">
              {project.summary[locale]}
            </p>
            <div className="mt-5 p-4 bg-[var(--c-inset)]/85 dark:bg-[var(--c-surface)]/90 border-l-2 border-l-[var(--c-accent)]">
              <div className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-accent)] mb-1">
                {PLAY_COPY[locale].role}
              </div>
              <p className="text-sm leading-relaxed">{project.role[locale]}</p>
            </div>
            <div className="mt-5">
              <ReaderTools mode="links" item={`work:${project.id}`} locale={locale} />
            </div>
          </div>

          <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[var(--c-rule)] pt-6 lg:pt-0 lg:pl-8 flex flex-col justify-between">
            <div className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-ink-3)] mb-4">
              ── WORK OVERVIEW
            </div>
            <div className="divide-y divide-[var(--c-rule)] font-mono tabular-nums">
              {project.metrics.map((m, i) => (
                <div key={i} className="py-3 first:pt-0 last:pb-0 flex items-baseline justify-between gap-4">
                  <span className="text-xs text-[var(--c-ink-3)]">0{i + 1}. {m.label[locale]}</span>
                  <span className="text-sm sm:text-base font-medium text-[var(--c-accent)] text-right">
                    {m.value[locale]}
                  </span>
                </div>
              ))}
            </div>
          </aside>
        </div>

        {/* イメージ図とブラウザ版 */}
        <WorkPlayStage
          project={project}
          locale={locale}
          startPlaying={startPlaying}
          viewerRef={viewerRef}
          proposalPageCount={proposalDeck?.pages.length}
        />

        <WorkDesign project={project} locale={locale} />

        <WorkProposal project={project} deck={proposalDeck} locale={locale} viewerRef={viewerRef} />

        {/* Prev / Next Plate Navigation */}
        <div className="mt-8">
          <ReaderTools item={`work:${project.id}`} locale={locale} />
        </div>
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <button
            type="button"
            onClick={() => {
              soundFX.playSelect();
              onSelectProject(prevProject);
            }}
            className="text-left p-5 btn-3d-secondary flex items-center gap-4 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[var(--c-accent)] shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-[var(--c-ink-3)]">PREVIOUS // {prevProject.code}</div>
              <div className="font-editorial text-lg font-semibold mt-0.5">{prevProject.title[locale]}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playSelect();
              onSelectProject(nextProject);
            }}
            className="text-right p-5 btn-3d-secondary flex items-center justify-end gap-4 cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-[var(--c-ink-3)]">NEXT // {nextProject.code}</div>
              <div className="font-editorial text-lg font-semibold mt-0.5">{nextProject.title[locale]}</div>
            </div>
            <ArrowRight className="w-4 h-4 text-[var(--c-accent)] shrink-0" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
