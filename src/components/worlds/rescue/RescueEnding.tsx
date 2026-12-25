import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';

/** お礼：長い夜が明けた、朝日の海 */
export const RescueEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="rs-ending">
    <ThanksTitle locale={locale} />
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="rescue" locale={locale} />
  </section>
);
