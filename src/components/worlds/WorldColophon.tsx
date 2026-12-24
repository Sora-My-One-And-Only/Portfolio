import type { FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { worldNotice } from '../../content/disclaimer';
import { GITHUB_USERNAME } from '../../content/personal';
import type { WorldId } from '../../lib/worlds';

/** 世界のページの、いちばん下の 1 行と、非公式だという断り書き */
export const WorldColophon: FC<{ world: WorldId; locale: Locale }> = ({ world, locale }) => (
  <footer className="world-colophon">
    <span>© {new Date().getFullYear()} Sora</span>
    <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noreferrer">GitHub</a>
    <p className="world-notice">{worldNotice(world, locale)}</p>
  </footer>
);
