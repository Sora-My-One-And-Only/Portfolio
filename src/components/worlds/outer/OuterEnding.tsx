import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { OuterEggs } from './OuterEggs';

/** お礼：太陽が爆発したあとの、青い光の殻の中 */
export const OuterEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="ow-ending">
    <ThanksTitle locale={locale} />
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="outer" locale={locale} />
    <OuterEggs locale={locale} room={5} names={['gather']} />
  </section>
);
