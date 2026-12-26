import { useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { RYZA_WORDS, type RyzaWord } from '../../../content/world-words/ryza';
import { said, watchLine } from '../../../lib/ryza/link';

/** 場面で何か起きたときの、ひとこと。筆でひと塗りした帯の上に、下の真ん中に出る */
export const RyzaLine: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said);
  return line ? <p key={line.word} className="rz-line" role="status"><span>{RYZA_WORDS[locale][line.word as RyzaWord]}</span></p> : null;
};
