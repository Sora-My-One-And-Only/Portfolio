import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Band } from './MgsBits';

/** お礼：海の上の、朝。箱から出てきた兔と、いっしょに運ばれてきたものたち。運んだ 5 つの箱も、みんな、ここに着いている */
export const MgsEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="mg-chapter mg-ending">
    <div className="mg-stage"><Band />
      <div className="mg-in"><div className="mg-bye"><div className="mg-thanks"><ThanksTitle locale={locale} /></div><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div><WorldColophon world="mgs" locale={locale} /></div>
    </div>
  </section>
);
