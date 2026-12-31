import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { SPLAT_WORDS } from '../../../content/world-words/splat';
import { WorldMark } from '../WorldMark';
import { Ink, Road } from './SplatBits';

/** 表紙：濃い墨の大きなしぶきの上に標志、右上から、明るい墨が押し寄せて、ぶつかる。ここから、明るい墨の道が始まる */
export const SplatCover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="sp-chapter sp-top">
    <h1 className="sr-only">Sora Studio</h1>
    <div className="sp-name"><i className="sp-splash" data-ink="b gush" aria-hidden="true" /><WorldMark world="splat" className="sp-mark" /></div>
    <Ink ink="a gush" className="sp-says"><p className="sp-job">{EDITORIAL_COPY[locale].titleMain}</p><p className="sp-tagline">{SPLAT_WORDS[locale].tagline}</p></Ink>
    <Road name="start" /><Road name="top" rest /><Road name="top-out" />
  </section>
);
