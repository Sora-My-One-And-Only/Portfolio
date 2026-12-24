import type { FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { SITE_NOTICE } from '../../content/disclaimer';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { GITHUB_USERNAME } from '../../content/personal';
import { localPreview } from '../../lib/reader-config';

/** 奥付（COLOPHON） */
export const SiteFooter: FC<{
  locale: Locale;
  /** 表版の最初の姿に戻す */
  onReseal?: () => void;
}> = ({ locale, onReseal }) => {
  const c = EDITORIAL_COPY[locale];

  // 下の余白は、右下に浮かぶ「トップへ戻る」が、いちばん下の断り書きに重ならない分だけ広く取る
  return (
    <footer className="relative z-10 pt-12 pb-24 border-t border-[var(--c-rule)] text-xs text-[var(--c-ink-3)]">
      <div className="max-w-6xl mx-auto px-6 sm:px-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="font-mono tracking-wider">
          COLOPHON // © {new Date().getFullYear()} {c.name} · GAME DESIGN PORTFOLIO
        </div>
        {localPreview && <a href="?insights" className="underline underline-offset-4">
          {{ ja: '閲覧データ', zh: '本机统计', en: 'Reader insights' }[locale]}
        </a>}
        {onReseal && (
          <button type="button" onClick={onReseal} className="font-mono hover:text-[var(--c-accent)] transition-colors cursor-pointer">
            {{ ja: '最初の画面に戻る', zh: '回到最初的页面', en: 'Back to the first page' }[locale]}
          </button>
        )}
        <a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noreferrer"
          className="font-mono hover:text-[var(--c-accent)] transition-colors"
        >
          GitHub · {GITHUB_USERNAME}
        </a>
      </div>
      <p className="max-w-6xl mx-auto mt-6 px-6 sm:px-12 leading-relaxed">{SITE_NOTICE[locale]}</p>
    </footer>
  );
};
