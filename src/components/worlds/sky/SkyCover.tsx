import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WorldMark } from '../WorldMark';
import { SkySheet } from './SkyVoyage';

/** 表紙：朝の雲の海。標志の横に、これから乗る騎空艇が浮かんでいる（船は背景に描く） */
export const SkyCover: FC<{ locale: Locale }> = ({ locale }) => (
  <SkySheet id="top" className="sk-cover">
    <h1 className="sr-only">Sora Studio</h1>
    <WorldMark world="sky" day className="sk-cover-mark" />
    <p><i className="sk-star" aria-hidden="true" />{EDITORIAL_COPY[locale].titleMain}<i className="sk-star" aria-hidden="true" /></p>
  </SkySheet>
);
