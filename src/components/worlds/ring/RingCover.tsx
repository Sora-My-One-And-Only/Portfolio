import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WorldMark } from '../WorldMark';
import { Discovered } from './Discovered';
import { RingJar, RingSign } from './RingEggs';

/** 表紙：黄金の大樹を望む崖。標志は、左の暗い空に浮かぶ。題名は、新しい土地に着いたときのように出る */
export const RingCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="rg-cover">
    <h1 className="sr-only">Sora Studio</h1>
    <WorldMark world="ring" className="rg-cover-mark" />
    <Discovered>{EDITORIAL_COPY[locale].titleMain}</Discovered>
    <RingSign id="jar" room={0} locale={locale} />
    <RingJar locale={locale} />
  </section>
);
