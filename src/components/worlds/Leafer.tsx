import type { FC, ReactNode } from 'react';
import type { Locale } from '../../content/interface-copy';
import { WORLD_COPY } from '../../content/worlds';
import type { Leaves } from './useLeaves';

/**
 * 一覧の組を送る、前後のボタンと、いまの組の番号。見た目は持たない（それぞれの世界の CSS が、.leafer に着せる）。
 * 端まで来たボタンは、disabled にしない：キーで送っている人の焦点が、そこで消えてしまう
 */
export const Leafer: FC<{ leaves: Leaves; locale: Locale; prev: ReactNode; next: ReactNode; className?: string; children?: ReactNode }> = ({ leaves: { page, pages, turn }, locale, prev, next, className = '', children }) => {
  const w = WORLD_COPY[locale];
  if (pages < 2) return null;
  return (
    <div className={`leafer ${className}`} role="group" aria-label={w.leaves}>
      <button type="button" aria-label={w.prevLeaf} aria-disabled={page === 0} onClick={() => turn(page - 1)}>{prev}</button>
      <span aria-live="polite">{children ?? `${page + 1} / ${pages}`}</span>
      <button type="button" aria-label={w.nextLeaf} aria-disabled={page === pages - 1} onClick={() => turn(page + 1)}>{next}</button>
    </div>
  );
};
