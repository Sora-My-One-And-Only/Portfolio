import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Band } from './SiegeBits';

/** お礼：朝。外から振り返ると、通ってきた穴が、いちばん奥まで、一直線に並んでいる */
export const SiegeEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="sg-chapter sg-ending">
    <div className="sg-stage"><Band />
      <div className="sg-in"><div className="sg-bye"><ThanksTitle locale={locale} /><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div><WorldColophon world="siege" locale={locale} /></div>
    </div>
  </section>
);
