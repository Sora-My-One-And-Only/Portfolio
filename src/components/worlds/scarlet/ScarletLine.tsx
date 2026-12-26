import { useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { SCARLET_WORDS, type ScarletWord } from '../../../content/world-words/scarlet';
import { said, watchLine } from '../../../lib/scarlet/link';

/** 場面で何か起きたときの、ひとこと。漫画の語りの箱のように、下の真ん中に出る */
export const ScarletLine: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said);
  return line ? <p key={line.word} className="sc-line" data-word={line.word} role="status">{SCARLET_WORDS[locale][line.word as ScarletWord]}</p> : null;
};
