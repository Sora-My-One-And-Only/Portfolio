import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ZELDA_WORDS } from '../../../content/world-words/zelda';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldMark } from '../WorldMark';
import { ZeldaSpot } from './ZeldaSpot';

/** 表紙：崖の上。遠くの 4 つの場所に、細い線で名前が立っていて、それがそのまま目次。押すと、ほんとうに、そこまで飛んでいく */
export const ZeldaCover: FC<{ locale: Locale; scroll: WorldSiteProps['scroll'] }> = ({ locale, scroll }) => {
  const words = ZELDA_WORDS[locale];
  return (
    <section id="top" className="ze-cover">
      <h1 className="sr-only">Sora Studio</h1>
      <div className="ze-cover-words">
        <WorldMark world="zelda" className="ze-mark" />
        <div className="ze-intro"><p className="ze-job">{EDITORIAL_COPY[locale].titleMain}</p><p className="ze-tagline">{words.tagline}</p></div>
      </div>
      <ul className="ze-names" data-near="0">
        {chaptersOf(locale).map(({ id, label }) => <li key={id} data-place={id}><button type="button" className="ze-name" onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button></li>)}
      </ul>
      <ZeldaSpot egg="pebble" label={words.eggs.pebble} />
    </section>
  );
};
