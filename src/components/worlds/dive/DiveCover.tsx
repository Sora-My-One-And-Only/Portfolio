import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { DIVE_WORDS } from '../../../content/world-words/dive';
import { WorldMark } from '../WorldMark';
import { DiveSpot } from './DiveBits';

/** 表紙：軌道の上。右の降下ポッドは、もう船からぶら下がっている */
export const DiveCover: FC<{ locale: Locale }> = ({ locale }) => {
  const words = DIVE_WORDS[locale];
  return (
    <section id="top" className="dv-cover">
      <h1 className="sr-only">Sora Studio</h1>
      <div className="dv-cover-words">
        <WorldMark world="dive" className="dv-mark" />
        <p className="dv-job">{EDITORIAL_COPY[locale].titleMain}</p>
        <p className="dv-tagline">{words.tagline}</p>
      </div>
      {(['ship', 'pilot'] as const).map(egg => <DiveSpot key={egg} egg={egg} label={words.eggs[egg]} />)}
    </section>
  );
};
