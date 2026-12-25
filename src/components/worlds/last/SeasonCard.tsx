import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { LAST_COPY } from '../../../content/worlds';

/** 章の始まり。真っ暗な画面に、季節の名前だけが浮かぶ。at は章の順番 */
export const SeasonCard: FC<{ locale: Locale; at: number }> = ({ locale, at }) => (
  <p className="lt-season" aria-hidden="true"><span>{LAST_COPY[locale].seasons[at]}</span></p>
);
