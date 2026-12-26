import { useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { ARC_WORDS } from '../../../content/world-words/arc';
import { said, watchLine } from '../../../lib/arc/deck';
import { Bars } from './ArcBits';

type Word = 'hands' | 'duck' | 'eye' | 'gone' | 'flute';

/** 場面で何か起きたときの、仲間の小声。下の真ん中に、紙の札で出る */
export const ArcLine: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said);
  if (!line) return null;
  return <p key={line.word} className="ar-line" role="status"><Bars />{ARC_WORDS[locale][line.word as Word]}</p>;
};
