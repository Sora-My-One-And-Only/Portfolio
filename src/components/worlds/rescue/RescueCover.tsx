import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import type { Section } from '../../../lib/navigation';
import { chaptersOf } from '../chapters';
import { WorldMark } from '../WorldMark';
import { CoverEggs } from './CoverEggs';

/** 表紙：夜の村の、ゲームのはじめの画面。マウスが懐中電灯になり、照らした所だけ、納屋の板や草が見える */
export const RescueCover: FC<{ locale: Locale; onGo: (id: Section) => void }> = ({ locale, onGo }) => (
  <section id="top" className="rs-cover">
    <h1 className="sr-only">Sora Studio</h1>
    <WorldMark world="rescue" className="rs-cover-mark" />
    <p>{EDITORIAL_COPY[locale].titleMain}</p>
    <ul>
      {chaptersOf(locale).map(({ id, label }) => <li key={id}><button type="button" onClick={() => onGo(id)}>{label}</button></li>)}
    </ul>
    <CoverEggs locale={locale} />
  </section>
);
