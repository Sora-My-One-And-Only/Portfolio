import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Pane } from './Rdr2Bits';

/** お礼：崖の上で迎える、日の出 */
export const Rdr2Ending: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="rd-chapter rd-ending">
    <Pane of="dawn" />
    <div className="rd-bye"><ThanksTitle locale={locale} /><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div>
    <WorldColophon world="rdr2" locale={locale} />
  </section>
);
