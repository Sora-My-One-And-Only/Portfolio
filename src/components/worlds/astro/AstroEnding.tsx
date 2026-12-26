import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';

/** お礼：見つけたロボットたちが、地平に並んで手を振る。全員そろうと、耳の光で飛び立つ */
export const AstroEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="as-ending">
    <i className="as-ball" data-seat aria-hidden="true" />
    <div className="as-thanks"><ThanksTitle locale={locale} /></div>
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="astro" locale={locale} />
  </section>
);
