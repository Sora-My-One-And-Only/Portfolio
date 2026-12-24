import { useContext, type CSSProperties, type FC } from 'react';
import before from '../../../assets/photos/missing-before.webp';
import notice from '../../../assets/photos/missing-notice.webp';
import { useGlitchBursts } from '../../../hooks/useGlitchBursts';
import { LampContext } from '../../../lib/lamp';

/** 写真の故障の種類と長さ（ミリ秒）。動きは styles/omote-photo.css */
const GLITCHES = { tear: 800, split: 900, roll: 900, dropout: 800, peek: 700 } as const;
const QUIET = [3_500, 8_000] as const;

/**
 * 「尋ね人」の写真。いなくなる前の 1 枚と、最後に残っていた 1 枚を同じ場所に重ねてある。
 * どちらを見せるかは文章と一緒に入れ替わり（TwoSides の data-side）、明かりが割れたあとは、その合間にも故障して、隠れているほうが一瞬のぞく。
 * 明かりがある間は、横線も付けず、ふつうの写真として見せる。
 */
export const NoticePhoto: FC<{ alt: string }> = ({ alt }) => {
  const dark = useContext(LampContext) === 'out';
  const glitch = useGlitchBursts(GLITCHES, dark ? QUIET : null);
  return (
    <div className="omote-photo" data-glitch={glitch || undefined}
      style={{ '--photo-own': `url("${before}")`, '--photo-other': `url("${notice}")` } as CSSProperties}>
      <div className="omote-photo-frame">
        <img src={before} alt={alt} width={864} height={1152} className="is-own" />
        <img src={notice} alt="" width={864} height={1152} className="is-other" />
      </div>
      <i className="omote-photo-ghost is-red" />
      <i className="omote-photo-ghost is-cyan" />
      {dark && <i className="omote-photo-lines" />}
    </div>
  );
};
