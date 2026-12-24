import type { FC } from 'react';
import { GITHUB_USERNAME } from '../../content/personal';

/** 世界のページの、いちばん下の 1 行 */
export const WorldColophon: FC = () => (
  <footer className="world-colophon">
    <span>© {new Date().getFullYear()} Sora</span>
    <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noreferrer">GitHub</a>
  </footer>
);
