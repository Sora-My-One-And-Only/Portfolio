import { createContext, useContext, type FC } from 'react';

/** 場所（id）ごとの「もうひとつの文章」。表版の 2 階層目だけが渡し、里版では何も入らない */
export const OtherWordsContext = createContext<Record<string, string | undefined> | null>(null);

/**
 * 里版と表版の両方で使う画面の文章。ふだんは文字をそのまま出す。
 * 表版の 2 階層目では、もうひとつの文章を同じ場所に重ねておき、どちらを見せるかは外側の data-side で決める（styles/omote-sides.css）。
 * 大きいほうに合わせて場所を取るので、入れ替わっても読んでいた行が動かない。
 */
export const Say: FC<{ id: string; children: string }> = ({ id, children }) => {
  const other = useContext(OtherWordsContext)?.[id];
  if (!other) return children;
  return (
    <span className="omote-say">
      <span>{children}</span>
      {/* 読み上げでは、いつもの文章だけを読ませる */}
      <span aria-hidden="true">{other}</span>
    </span>
  );
};
