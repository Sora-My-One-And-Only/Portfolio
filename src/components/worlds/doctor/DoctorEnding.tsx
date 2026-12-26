import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Band, Inked } from './DoctorBits';

/** お礼：夜が明けた病院の前。よくなった患者たちが、並んで手を振っている */
export const DoctorEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="hb-chapter hb-ending">
    <div className="hb-stage"><Band />
      <div className="hb-in"><div className="hb-win"><div className="hb-bye"><Inked text={locale}><ThanksTitle locale={locale} /></Inked><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div><WorldColophon world="doctor" locale={locale} /></div></div>
    </div>
  </section>
);
