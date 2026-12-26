import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ORI_WORDS } from '../../../content/world-words/ori';
import { WorldMark } from '../WorldMark';
import { Band } from './OriBits';

/** 表紙：光の枝が垂れる、大きな木の前。小さな光のうさぎが、これから森へ入っていく */
export const OriCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="or-chapter or-top">
    <div className="or-stage"><Band />
      <div className="or-in">
        <h1 className="sr-only">Sora Studio</h1>
        <div className="or-name"><WorldMark world="ori" className="or-mark" /><p className="or-job">{EDITORIAL_COPY[locale].titleMain}</p><p className="or-tagline">{ORI_WORDS[locale].tagline}</p></div>
      </div>
    </div>
  </section>
);
