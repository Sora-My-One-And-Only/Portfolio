import type { FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { GITHUB_USERNAME } from '../../content/personal';
import { localPreview } from '../../lib/engagement';

/** 奥付（COLOPHON） */
export const SiteFooter: FC<{ locale: Locale }> = ({ locale }) => {
  const c = EDITORIAL_COPY[locale];

  return (
    <footer className="relative z-10 py-12 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)] text-xs text-[var(--c-ink-3)]">
      <div className="max-w-6xl mx-auto px-6 sm:px-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="font-mono tracking-wider">
          COLOPHON // © {new Date().getFullYear()} {c.name} · OFFICIAL GAME DESIGN WORKS
        </div>
        {localPreview && <a href="?insights" className="underline underline-offset-4">
          {{ ja: '閲覧データ', zh: '本机统计', en: 'Reader insights' }[locale]}
        </a>}
        <a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noreferrer"
          className="font-mono hover:text-[var(--c-accent)] dark:hover:text-[var(--c-accent)] transition-colors"
        >
          GitHub · {GITHUB_USERNAME}
        </a>
      </div>
    </footer>
  );
};
