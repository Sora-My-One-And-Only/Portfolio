import type { FC, ReactNode } from 'react';

/**
 * 設定資料集の見開き 1 つ分。真ん中に綴じ目が通り、下の両端に、柱（章や作品の名前）とページ番号が入る。
 * 狭い画面では、綴じ目をやめて、左右のページを縦に並べる。見た目は styles/book.css
 */
export const Spread: FC<{
  /** 左のページの番号（右は、その次） */
  page: number;
  /** 左のページの柱 */
  left: string;
  /** 右のページの柱 */
  right: string;
  /** 紙の色。作品ごとに、企画書と同じ紙に刷ってあるように見せる */
  paper?: 'plain' | 'black' | 'sand';
  /** 絵を紙の端まで刷ったページ。番号は入れない */
  bleed?: boolean;
  className?: string;
  children: ReactNode;
}> = ({ page, left, right, paper = 'plain', bleed = false, className = '', children }) => (
  <div className={`bk-spread ${className}`} data-paper={paper} data-bleed={bleed || undefined}>
    <div className="bk-leaves">{children}</div>
    {!bleed && (
      <div className="bk-folio" aria-hidden="true">
        <span><b>{page}</b>{left}</span>
        <span>{right}<b>{page + 1}</b></span>
      </div>
    )}
  </div>
);
