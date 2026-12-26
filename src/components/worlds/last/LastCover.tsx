import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import type { Section } from '../../../lib/navigation';
import { chaptersOf } from '../chapters';
import { WorldMark } from '../WorldMark';
import { Reader } from './LastEggs';

/** 表紙：風の入る窓辺。ゲームのはじめの画面のように、暗い壁の側に、細い文字の一覧だけを置く */
export const LastCover: FC<{ locale: Locale; onGo: (id: Section) => void }> = ({ locale, onGo }) => (
  <section id="top" className="lt-cover">
    <h1 className="sr-only">Sora Studio</h1>
    <Reader locale={locale} />
    <WorldMark world="last" className="lt-cover-mark" />
    <p>{EDITORIAL_COPY[locale].titleMain}</p>
    <ul>
      {chaptersOf(locale).map(({ id, label }) => <li key={id}><button type="button" onClick={() => onGo(id)}>{label}</button></li>)}
    </ul>
  </section>
);
