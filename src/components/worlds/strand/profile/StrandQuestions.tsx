import type { FC } from 'react';
import type { Locale } from '../../../../content/interface-copy';
import { PROFILE_QA } from '../../../../content/profile/qa';

/** 自問自答：左の道のりから問いへ枝が伸び、右に答えを置く。1 問ごとに、広く間を空ける */
export const StrandQuestions: FC<{ locale: Locale }> = ({ locale }) => (
  <ol className="st-asks">
    {PROFILE_QA.map((item, i) => (
      <li key={i}><h2>{item.q[locale]}</h2><p>{item.a[locale]}</p></li>
    ))}
  </ol>
);
