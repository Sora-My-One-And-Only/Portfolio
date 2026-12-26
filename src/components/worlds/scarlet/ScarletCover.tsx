import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { SCARLET_WORDS } from '../../../content/world-words/scarlet';
import { WorldMark } from '../WorldMark';
import { ScarletSpot } from './ScarletBits';

/** 表紙：白い霧の中に、線をつながれた、フードのうさぎたち。標志は、左の、何もない白い所に置く */
export const ScarletCover: FC<{ locale: Locale }> = ({ locale }) => {
  const words = SCARLET_WORDS[locale];
  return (
    <section id="top" className="sc-cover">
      <h1 className="sr-only">Sora Studio</h1>
      <i className="sc-view" data-view="cover" aria-hidden="true" />
      <div className="sc-cover-words">
        <WorldMark world="scarlet" className="sc-mark" />
        <p className="sc-job">{EDITORIAL_COPY[locale].titleMain}</p>
        <p className="sc-tagline">{words.tagline}</p>
      </div>
      <ScarletSpot egg="cone" label={words.eggs.cone} />
    </section>
  );
};
