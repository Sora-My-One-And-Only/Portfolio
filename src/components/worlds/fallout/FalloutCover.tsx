import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { FALLOUT_WORDS } from '../../../content/world-words/fallout';
import { WorldMark } from '../WorldMark';
import { Band, Pane } from './FalloutBits';

/** 表紙：未来を約束する、大きな広告。兔は、破れ目のちょうど境に立って、手を振っている */
export const FalloutCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="fo-chapter fo-top">
    <div className="fo-stage"><Band />
      <div className="fo-in"><Pane />
        <h1 className="sr-only">Sora Studio</h1>
        <div className="fo-name"><div className="fo-badge"><i className="fo-sun" data-field="navy 0 999" data-rays aria-hidden="true" /><WorldMark world="fallout" className="fo-mark" /></div><p className="fo-job" data-field="mustard 20">{EDITORIAL_COPY[locale].titleMain}</p><p className="fo-tagline" data-field="cream 12">{FALLOUT_WORDS[locale].tagline}</p></div>
      </div>
    </div>
  </section>
);
