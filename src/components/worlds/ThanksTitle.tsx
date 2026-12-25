import type { FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { EXTENDED_COPY } from '../../content/section-copy';

/** お礼の一文。狭い画面で折り返すとき、日本語が言葉の途中で切れないように、かたまりごとに分けておく */
export const thanksWords = (locale: Locale) => EXTENDED_COPY[locale].endingTitle.match(/ご覧いただき|.+/g)!;

export const ThanksTitle: FC<{ locale: Locale }> = ({ locale }) => (
  <h2>
    {thanksWords(locale).map(part => <span key={part} data-word={part}>{part}</span>)}
  </h2>
);
