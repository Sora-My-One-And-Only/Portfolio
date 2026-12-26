import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';

/** お礼：はじめの崖の、夜。通ってきた場所が、遠くで青く灯っている */
export const ZeldaEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="ze-ending">
    <div className="ze-thanks"><ThanksTitle locale={locale} /></div>
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="zelda" locale={locale} />
  </section>
);
