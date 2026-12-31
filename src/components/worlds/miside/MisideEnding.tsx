import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Band } from './MisideBits';

/** お礼：部屋から離れていくと、机の上の、1 台の電話の画面だったと分かる。彼女は、ガラスのすぐ内側まで来て、手を振っている */
export const MisideEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="mi-chapter mi-ending">
    <div className="mi-stage"><Band />
      <div className="mi-in"><i className="mi-phone" data-phone aria-hidden="true" /><div className="mi-bye"><div className="mi-thanks"><ThanksTitle locale={locale} /></div><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div><WorldColophon world="miside" locale={locale} /></div>
    </div>
  </section>
);
