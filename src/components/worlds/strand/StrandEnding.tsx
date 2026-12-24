import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { StrandFigure } from './StrandFigure';

/** お礼：日の暮れた黒い海の上に、うさぎの立体映像が灯る */
export const StrandEnding: FC<{ locale: Locale; onTop: () => void; onLeave: () => void }> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="st-ending">
    <StrandFigure topic="intro" />
    <ThanksTitle locale={locale} />
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="strand" locale={locale} />
  </section>
);
