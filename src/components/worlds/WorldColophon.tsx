import type { FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { WORLD_NOTICE } from '../../content/disclaimer';
import { GITHUB_USERNAME } from '../../content/personal';
import type { WorldId } from '../../lib/worlds';

/** 世界のページの、いちばん下の 1 行。権利者の決まりがある世界だけ、断り書きも添える */
export const WorldColophon: FC<{ world: WorldId; locale: Locale }> = ({ world, locale }) => {
  const notice = WORLD_NOTICE[world]?.[locale];
  return (
    <footer className="world-colophon">
      <span>© {new Date().getFullYear()} Sora</span>
      <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noreferrer">GitHub</a>
      {notice && <p className="world-notice">{notice}</p>}
    </footer>
  );
};
