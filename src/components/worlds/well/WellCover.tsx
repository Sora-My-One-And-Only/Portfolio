import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WorldMark } from '../WorldMark';
import { HiddenEgg } from './eggs';
import { PixelText } from './PixelText';
import { Candles } from './WellSecrets';

/** 表紙：井戸の底の、ろうそくの灯る部屋 */
export const WellCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="wl-cover">
    <h1 className="sr-only">Sora Studio</h1>
    <WorldMark world="well" className="wl-cover-mark" />
    <p><PixelText text={EDITORIAL_COPY[locale].titleMain} /></p>
    <Candles room={0} locale={locale} />
    <HiddenEgg n={0} locale={locale} />
  </section>
);
