import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Band, Pane } from './FalloutBits';

/** お礼：広告が、はがれて落ちたあと。同じ道ばたの夕暮れに、兔が拾って建てた家がある。お礼の言葉は、板に書いてある */
export const FalloutEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="fo-chapter fo-ending">
    <div className="fo-stage"><Band />
      <div className="fo-in"><Pane /><div className="fo-bye"><div className="fo-board" data-board><ThanksTitle locale={locale} /></div><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div><WorldColophon world="fallout" locale={locale} /></div>
    </div>
  </section>
);
