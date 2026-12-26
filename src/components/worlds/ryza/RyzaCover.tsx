import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { RYZA_WORDS } from '../../../content/world-words/ryza';
import { WorldMark } from '../WorldMark';
import { RyzaSpot } from './RyzaBits';

/** 表紙：夏の草の丘。釜からのぼった絵の具が、空の入道雲になる。標志は、左の、明るい空に置く */
export const RyzaCover: FC<{ locale: Locale }> = ({ locale }) => {
  const words = RYZA_WORDS[locale];
  return (
    <section id="top" className="rz-cover">
      <h1 className="sr-only">Sora Studio</h1>
      <i className="rz-view" data-view="cover" aria-hidden="true" />
      <div className="rz-cover-words">
        <WorldMark world="ryza" className="rz-mark" />
        <p className="rz-job">{EDITORIAL_COPY[locale].titleMain}</p>
        <p className="rz-tagline">{words.tagline}</p>
      </div>
      <RyzaSpot egg="pot" label={words.eggs.pot} />
    </section>
  );
};
