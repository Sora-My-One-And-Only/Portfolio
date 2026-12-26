import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { DMC_WORDS } from '../../../content/world-words/dmc';
import { WorldMark } from '../WorldMark';
import { Band } from './DmcBits';

/** 表紙：夜の通り。道に突き立てた大剣のつばに、赤い上着のうさぎが腰掛けて、ぴざを食べている */
export const DmcCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="dm-chapter dm-top">
    <div className="dm-stage"><Band />
      <div className="dm-in">
        <h1 className="sr-only">Sora Studio</h1>
        <div className="dm-name"><WorldMark world="dmc" className="dm-mark" /><p className="dm-job">{EDITORIAL_COPY[locale].titleMain}</p><p className="dm-tagline">{DMC_WORDS[locale].tagline}</p></div>
      </div>
    </div>
  </section>
);
