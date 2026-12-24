import type { FC } from 'react';
import { ArrowUpRight, FileText, Play } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import type { ProjectSpec } from '../../content/works';
import { EDITORIAL_COPY } from '../../content/site-copy';

/** 作品を開く・企画書を読む・遊ぶ、のボタン。形は世界ごとの CSS が決める */
export const WorkActions: FC<{ project: ProjectSpec; locale: Locale; onOpen: (project: ProjectSpec, play?: boolean) => void }> = ({ project, locale, onOpen }) => {
  const c = EDITORIAL_COPY[locale];
  return (
    <div className="world-actions">
      <button type="button" className="btn-3d-primary" onClick={() => onOpen(project)}>
        <span>{c.openSpec}</span><ArrowUpRight className="h-4 w-4 shrink-0" />
      </button>
      {project.playUrl && (
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen(project, true)}>
          <Play className="h-4 w-4 shrink-0" /><span>{c.playNowBtn}</span>
        </button>
      )}
      {project.proposalPdf && (
        <a className="btn-3d-secondary" href={project.proposalPdf.url} target="_blank" rel="noreferrer">
          <FileText className="h-4 w-4 shrink-0" /><span>{project.proposalPdf.title}</span>
        </a>
      )}
    </div>
  );
};
