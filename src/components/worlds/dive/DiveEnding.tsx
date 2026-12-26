import type { FC } from 'react';
import { DIVE_WORDS } from '../../../content/world-words/dive';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { DiveSpot, DiveTape, Dropped } from './DiveBits';

/** お礼：日の出の海報。丘の上に、旗が立っている */
export const DiveEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="dv-ending">
    <DiveTape n={5} />
    <Dropped className="dv-thanks"><ThanksTitle locale={locale} /></Dropped>
    <Dropped wait={140}><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></Dropped>
    <DiveSpot egg="flag" label={DIVE_WORDS[locale].eggs.flag} />
    <WorldColophon world="dive" locale={locale} />
  </section>
);
