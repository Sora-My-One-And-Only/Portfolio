import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';

/** お礼：迫る隕石へ、星の命の流れが昇っていく */
export const RebirthEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="rb-ending">
    <ThanksTitle locale={locale} />
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="rebirth" locale={locale} />
  </section>
);
