import { useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { DIVE_WORDS } from '../../../content/world-words/dive';
import { said, watchLine } from '../../../lib/dive/deck';

/** 場面で何か起きたときの、広報の放送。黒い帯で、下の真ん中に出る */
export const DiveLine: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said), t = DIVE_WORDS[locale];
  if (!line) return null;
  return <p key={line.egg} className="dv-line" role="status"><i aria-hidden="true" />{{ pilot: t.ready, ship: t.leaflets, rabbit: t.arrived, flag: t.free }[line.egg]}</p>;
};
