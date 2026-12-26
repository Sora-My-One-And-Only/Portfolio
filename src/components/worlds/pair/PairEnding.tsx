import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { DollFamily } from './PairEggs';

/** お礼：分かれていた左右が 1 つの景色になり、縫い合わされたハートの下で終わる */
export const PairEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="pr-ending">
    <ThanksTitle locale={locale} />
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="pair" locale={locale} />
    <DollFamily locale={locale} />
  </section>
);
