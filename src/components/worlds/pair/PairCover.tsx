import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WorldMark } from '../WorldMark';
import { CurtainDolls } from './PairEggs';
import { PairTitle } from './PairTitle';

/** 表紙：2 つに分かれた布の景色の、縫い目の真ん中に標志が立つ */
export const PairCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="pr-cover">
    <h1 className="sr-only">Sora Studio</h1>
    <WorldMark world="pair" day className="pr-cover-mark" />
    <PairTitle>{EDITORIAL_COPY[locale].titleMain}</PairTitle>
    <CurtainDolls locale={locale} />
  </section>
);
