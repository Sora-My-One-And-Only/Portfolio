import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { SIFU_WORDS } from '../../../content/world-words/sifu';
import { WorldMark } from '../WorldMark';
import { Band } from './SifuBits';

/** 表紙：赤いもやの中に、若いうさぎと、年をとっていく自分たちが、同じ構えで並んでいる */
export const SifuCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="sf-chapter sf-top">
    <div className="sf-stage"><Band />
      <div className="sf-in">
        <h1 className="sr-only">Sora Studio</h1>
        <div className="sf-name"><WorldMark world="sifu" className="sf-mark" /><p className="sf-job">{EDITORIAL_COPY[locale].titleMain}</p><p className="sf-tagline">{SIFU_WORDS[locale].tagline}</p></div>
      </div>
    </div>
  </section>
);
