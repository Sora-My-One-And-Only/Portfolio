import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { MISIDE_WORDS } from '../../../content/world-words/miside';
import { WorldMark } from '../WorldMark';
import { Band } from './MisideBits';

/** 表紙：部屋の外の、組み立てたままの壁。開いた戸口から、彼女が身を乗り出して、手招きしている。スクロールすると、戸をくぐって、中へ入る */
export const MisideCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="mi-chapter mi-top">
    <div className="mi-stage"><Band />
      <div className="mi-in">
        <h1 className="sr-only">Sora Studio</h1>
        <div className="mi-name"><WorldMark world="miside" className="mi-mark" /><p className="mi-job">{EDITORIAL_COPY[locale].titleMain}</p></div>
        <p className="mi-tagline"><span>{MISIDE_WORDS[locale].tagline}</span></p>
      </div>
    </div>
  </section>
);
