import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Band } from './SifuBits';

/** お礼：表紙と同じ、赤い光の前。いちばん年をとった自分が前へ出て、うしろの若い自分たちと一緒に、こぶしと手のひらを合わせる */
export const SifuEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="sf-chapter sf-ending">
    <div className="sf-stage"><Band />
      <div className="sf-in"><div className="sf-bye"><div className="sf-title"><ThanksTitle locale={locale} /></div><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div><WorldColophon world="sifu" locale={locale} /></div>
    </div>
  </section>
);
