import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WILDS_WORDS } from '../../../content/world-words/wilds';
import { WorldMark } from '../WorldMark';
import { Band } from './WildsBits';

/** 表紙：岩棚の陰に、標志と職種。外の草原を、長毛の群れが通っていく */
export const WildsCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="mw-chapter mw-top"><Band />
    <h1 className="sr-only">Sora Studio</h1>
    <div className="mw-name">
      <WorldMark world="wilds" className="mw-mark" />
      <div className="mw-words"><p className="mw-job">{EDITORIAL_COPY[locale].titleMain}</p><p className="mw-tagline">{WILDS_WORDS[locale].tagline}</p></div>
    </div>
  </section>
);
