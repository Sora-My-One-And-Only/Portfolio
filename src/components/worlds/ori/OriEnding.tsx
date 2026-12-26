import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Band } from './OriBits';

/** お礼：長い昇り道の先の、木のてっぺん。夜が明けて、うさぎは枝に腰かけている */
export const OriEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="or-chapter or-ending">
    <div className="or-stage"><Band />
      <div className="or-in"><div className="or-bye"><div className="or-title"><ThanksTitle locale={locale} /></div><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div><WorldColophon world="ori" locale={locale} /></div>
    </div>
  </section>
);
