import { useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { ZELDA_WORDS } from '../../../content/world-words/zelda';
import { said, watchLine } from '../../../lib/zelda/deck';

/** 場面の中で何か起きたときの、短いひとこと。画面の下に、筆の一筆の上で出る */
export const ZeldaLine: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said), t = ZELDA_WORDS[locale];
  if (!line) return null;
  const word = { pebble: t.found, pot: t.dishes[+line.word] ?? t.dishes[0], chest: t.carrot, boulder: '', dragon: t.scale }[line.egg];
  return <p key={line.egg + line.word} className="ze-line" role="status"><span>{word}</span></p>;
};
