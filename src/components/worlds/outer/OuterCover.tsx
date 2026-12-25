import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WorldMark } from '../WorldMark';
import { OuterEggs } from './OuterEggs';

/** 表紙：小さな星の上の、たき火のそば */
export const OuterCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="ow-cover">
    <h1 className="sr-only">Sora Studio</h1>
    <WorldMark world="outer" className="ow-cover-mark" />
    <p>{EDITORIAL_COPY[locale].titleMain}</p>
    <OuterEggs locale={locale} room={0} names={['whistle', 'fire']} />
  </section>
);
