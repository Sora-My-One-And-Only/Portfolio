import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { RDR2_WORDS } from '../../../content/world-words/rdr2';
import { WorldMark } from '../WorldMark';
import { Pane } from './Rdr2Bits';

/** 表紙：日の沈む尾根。標志は、大きな日の真ん中に立ち、山のうしろへ沈んでいく（絵は、場面のほうが写す） */
export const Rdr2Cover: FC<{ locale: Locale }> = ({ locale }) => (
  <section id="top" className="rd-chapter rd-top">
    <h1 className="sr-only">Sora Studio</h1>
    <Pane of="ridge" />
    <WorldMark world="rdr2" className="rd-mark" />
    <div className="rd-words"><p className="rd-job"><span>{EDITORIAL_COPY[locale].titleMain}</span></p><p className="rd-tagline">{RDR2_WORDS[locale].tagline}</p></div>
  </section>
);
