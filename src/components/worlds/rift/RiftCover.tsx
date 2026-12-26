import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WorldMark } from '../WorldMark';
import { RiftEggs } from './RiftEggs';

/** 表紙：青の陣地の台の上に、標志が芯のように浮く。下に、実況の帯のような題名が開く */
export const RiftCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="rf-cover">
    <RiftEggs locale={locale} room={0} />
    <h1 className="sr-only">Sora Studio</h1>
    <WorldMark world="rift" className="rf-cover-mark" />
    <p className="rf-ribbon"><span>{EDITORIAL_COPY[locale].titleMain}</span></p>
  </section>
);
