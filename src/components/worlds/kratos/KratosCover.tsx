import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WorldMark } from '../WorldMark';
import { Boss } from './Boss';
import { Raven, Scar } from './KratosEggs';
import { Relief } from './Relief';

/** 表紙：小舟の父と子が、世界を取り巻く大蛇に出会う場面 */
export const KratosCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="kr-section kr-cover">
    <h1 className="sr-only">Sora Studio</h1>
    {/* 小舟の父の斧。彩蛋で飛んでいくので、1 つだけ別に彫って、舟の下に敷く */}
    <Relief piece="axe" className="kr-axe" />
    <Relief piece="sea" className="kr-sea" />
    <Relief piece="serpent" className="kr-head" lit />
    <div className="kr-cover-name">
      <WorldMark world="kratos" className="kr-cover-mark" />
      <p data-soot="0.35">{EDITORIAL_COPY[locale].titleMain}</p>
    </div>
    <Boss rune="rune-m" />
    <Scar at="top" locale={locale} />
    <Raven at="top" locale={locale} />
  </section>
);
