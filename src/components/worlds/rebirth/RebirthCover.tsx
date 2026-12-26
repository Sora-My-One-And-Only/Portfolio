import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WorldMark } from '../WorldMark';
import { Cactus, Chick } from './RebirthEggs';

/** 表紙：花の丘に突き立つ大剣と、空を流れる緑の光。題名は、土地の名前のように、左から帯で出る */
export const RebirthCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="rb-cover">
    <Cactus locale={locale} />
    <Chick locale={locale} />
    <h1 className="sr-only">Sora Studio</h1>
    <WorldMark world="rebirth" day className="rb-cover-mark" />
    <p className="rb-window">{EDITORIAL_COPY[locale].titleMain}</p>
  </section>
);
