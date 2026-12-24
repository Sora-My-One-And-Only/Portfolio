import type { FC } from 'react';
import { ExternalLink } from 'lucide-react';
import { GITHUB_USERNAME } from '../../content/personal';
import type { ProjectSpec } from '../../content/works/types';

/** ソースコードを公開している作品だけに出す、GitHub へのリンク */
export const RepoLink: FC<{ project: ProjectSpec }> = ({ project }) => project.repoName ? (
  <a className="btn-3d-secondary world-repo" href={`https://github.com/${GITHUB_USERNAME}/${project.repoName}`} target="_blank" rel="noreferrer">
    <span>GitHub</span><ExternalLink className="h-4 w-4 shrink-0" />
  </a>
) : null;
