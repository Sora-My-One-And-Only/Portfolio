import { useContext, useEffect, useEffectEvent, type FC, type ReactNode } from 'react';
import type { OtherWords } from '../../../content/omote/otherside';
import { useOtherSide, type Stay } from '../../../hooks/useOtherSide';
import { LampContext, type LampMood } from '../../../lib/lamp';
import { OtherWordsContext } from '../../common/Say';

/** 明かりの具合ごとの、文章の見せ方。null なら、いつもの文章だけ */
export type Stays = Record<LampMood, Stay | null>;
/** 落ち着いて読むページ（作品・記事）。明かりがある間は入れ替えず、割れたあとも、もうひとつの文章は短い間だけ見せる */
const READING: Stays = { lit: null, uneasy: null, out: { own: [20, 32], other: [6, 9] } };

/**
 * 2 階層目の中身を包み、いつもの文章と、もうひとつの文章（content/omote/otherside/）をときどき入れ替える。
 * 中の部品は common/Say で文章を出しておく。見た目と裂ける動きは styles/omote-sides.css。
 */
export const TwoSides: FC<{ words: OtherWords; page: string; startOther?: boolean; stays?: Stays; /** もうひとつの文章が見えた */ onOther?: () => void; children: ReactNode }> = ({
  words, page, startOther = false, stays = READING, onOther, children,
}) => {
  const { other, tearing } = useOtherSide(page, startOther, stays[useContext(LampContext)]);
  const shown = useEffectEvent(() => onOther?.());
  useEffect(() => { if (other) shown(); }, [other, page]);
  return (
    <OtherWordsContext value={words}>
      <div className="omote-sides" data-side={other ? 'other' : 'own'} data-tearing={tearing || undefined}>
        {children}
        <div className="omote-sides-tear" aria-hidden="true"><i /><i /><i /><i /></div>
      </div>
    </OtherWordsContext>
  );
};
