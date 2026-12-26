import { useEffect, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ASTRO_WORDS } from '../../../content/world-words/astro';
import { useWide } from '../../../hooks/useWide';
import { deck } from '../../../lib/stage/astro/deck';
import { WorldMark } from '../WorldMark';
import { AstroSecret } from './AstroSecret';

/** 表紙：地平に、職種の名前が立体の字で立ち、その上の空に標志。字も木もロボットも、押せば返事をする（字を描くのは lib/stage/astro/title） */
export const AstroCover: FC<{ locale: Locale }> = ({ locale }) => {
  const title = ASTRO_WORDS[locale].title[useWide() ? 'wide' : 'tall'];
  useEffect(() => { deck.title = title; deck.locale = locale; }, [title, locale]);
  return (
    <section id="top" className="as-cover">
      <i className="as-ball" data-seat aria-hidden="true" />
      <h1 className="sr-only">Sora Studio</h1>
      <WorldMark world="astro" className="as-cover-mark" />
      {/* 景色を描けない間だけ見える、職種の名前 */}
      <p className="as-job">{EDITORIAL_COPY[locale].titleMain}</p>
      <AstroSecret id="letter" locale={locale} />
    </section>
  );
};
