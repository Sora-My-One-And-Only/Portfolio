import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { CONTROL_WORDS } from '../../../content/world-words/control';
import { WorldMark } from '../WorldMark';
import { Band } from './ControlBits';

/** 表紙：石の大広間。階段の上の赤い光の前に、局長のうさぎが、宙に浮いている */
export const ControlCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="ct-chapter ct-top">
    <div className="ct-stage"><Band />
      <div className="ct-in">
        <h1 className="sr-only">Sora Studio</h1>
        <div className="ct-name"><WorldMark world="control" className="ct-mark" /><p className="ct-job">{EDITORIAL_COPY[locale].titleMain}</p><p className="ct-tagline">{CONTROL_WORDS[locale].tagline}</p></div>
      </div>
    </div>
  </section>
);
