import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WorldMark } from '../WorldMark';
import { Boss } from './Boss';
import { Relief } from './Relief';

/** 表紙：小舟の父と子が、世界を取り巻く大蛇に出会う場面 */
export const KratosCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="kr-section kr-cover">
    <h1 className="sr-only">Sora Studio</h1>
    <Relief piece="sea" className="kr-sea" />
    <Relief piece="serpent" className="kr-head" lit />
    <div className="kr-cover-name">
      <WorldMark world="kratos" className="kr-cover-mark" />
      <p data-soot="0.35">{EDITORIAL_COPY[locale].titleMain}</p>
    </div>
    <Boss rune="rune-m" />
  </section>
);
