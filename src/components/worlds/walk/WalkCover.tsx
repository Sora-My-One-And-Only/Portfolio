import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WALK_WORDS } from '../../../content/world-words/walk';
import { WorldMark } from '../WorldMark';
import { Stop } from './WalkBits';

/** 表紙：海辺の岩場で、5 羽が待っている。標志は、岩の上の、明るい空に置く */
export const WalkCover: FC<{ locale: Locale }> = ({ locale }) => (
  <Stop id="top" n={0} className="wk-top">
    <h1 className="sr-only">Sora Studio</h1>
    <div className="wk-cover-words">
      <WorldMark world="walk" className="wk-mark" />
      <p className="wk-job">{EDITORIAL_COPY[locale].titleMain}</p>
      <p className="wk-tagline"><span>{WALK_WORDS[locale].tagline[0]}</span>{locale === 'en' && ' '}<span>{WALK_WORDS[locale].tagline[1]}</span></p>
    </div>
  </Stop>
);
