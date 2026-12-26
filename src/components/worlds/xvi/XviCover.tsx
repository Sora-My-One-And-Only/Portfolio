import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { XVI_WORDS } from '../../../content/world-words/xvi';
import { WorldMark } from '../WorldMark';
import { XviSpot } from './XviSpot';

/** 表紙：夜の海の向こうに、街ぜんたいを照らす大きな結晶。手前の崖で、うさぎと犬が見ている */
export const XviCover: FC<{ locale: Locale }> = ({ locale }) => {
  const words = XVI_WORDS[locale];
  return (
    <section id="top" className="xv-cover">
      <h1 className="sr-only">Sora Studio</h1>
      <div className="xv-cover-words">
        <WorldMark world="xvi" className="xv-mark" />
        <p className="xv-job">{EDITORIAL_COPY[locale].titleMain}</p>
        <p className="xv-tagline">{words.tagline}</p>
      </div>
      {(['star', 'rabbit', 'dog'] as const).map(egg => <XviSpot key={egg} egg={egg} label={words.eggs[egg]} />)}
    </section>
  );
};
