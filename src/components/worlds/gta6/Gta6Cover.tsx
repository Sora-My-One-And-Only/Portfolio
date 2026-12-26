import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { GTA6_WORDS } from '../../../content/world-words/gta6';
import { useMedia } from '../../../hooks/useWide';
import { WIDE } from '../../../lib/gta6/link';
import { WorldMark } from '../WorldMark';
import { Board, Tile } from './Gta6Bits';

/** 表紙：八つの場面を、1 枚に並べた拼貼。標志は、真ん中で、升のふちをまたいで立つ */
export const Gta6Cover: FC<{ locale: Locale }> = ({ locale }) => {
  const wide = useMedia(WIDE), words = <Tile id="words" soft className="vi-wall vi-words"><p className="vi-job">{EDITORIAL_COPY[locale].titleMain}</p><p className="vi-tagline">{GTA6_WORDS[locale].tagline}</p></Tile>;
  return (
    <section id="top" className="vi-chapter vi-top">
      <h1 className="sr-only">Sora Studio</h1>
      <Board n={0}>{wide && words}<WorldMark world="gta6" className="vi-mark" /></Board>
      {!wide && words}
    </section>
  );
};
