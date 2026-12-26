import { useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { XVI_WORDS } from '../../../content/world-words/xvi';
import { said, watchLine } from '../../../lib/xvi/deck';

/** 場面の中で何か起きたときの、短いひとこと。映画の字幕のように、下の真ん中に出る */
export const XviLine: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said), t = XVI_WORDS[locale];
  if (!line) return null;
  const word = { rabbit: t.hot, star: t.wish, owl: t.heard, dog: line.word === 'dawn' ? t.dawn : t.night }[line.egg];
  return <p key={line.egg} className="xv-line" role="status">{word}</p>;
};
