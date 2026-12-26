import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Band } from './WildsBits';

/** お礼：草の芽吹いた朝の、みんなの食卓。群れは、そばで寝ている */
export const WildsEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="mw-chapter mw-ending"><Band />
    <div className="mw-bye"><ThanksTitle locale={locale} /><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div>
    <WorldColophon world="wilds" locale={locale} />
  </section>
);
