import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ARC_WORDS } from '../../../content/world-words/arc';
import { WorldMark } from '../WorldMark';
import { ArcSpot } from './ArcBits';

/** 表紙：左の角から 4 本の色帯が下り、右の大きな円に、3 羽が立つ */
export const ArcCover: FC<{ locale: Locale }> = ({ locale }) => {
  const words = ARC_WORDS[locale];
  return (
    <section id="top" className="ar-cover">
      <h1 className="sr-only">Sora Studio</h1>
      <i className="ar-sun" data-run="sun" aria-hidden="true" />
      <div className="ar-cover-words">
        <WorldMark world="arc" className="ar-mark" />
        <p className="ar-job">{EDITORIAL_COPY[locale].titleMain}</p>
        <p className="ar-tagline">{words.tagline}</p>
      </div>
      <ArcSpot egg="hands" label={words.eggs.hands} />
    </section>
  );
};
