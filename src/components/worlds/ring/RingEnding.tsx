import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { RingBank, RingSign } from './RingEggs';

/** お礼：大樹の足もと。強敵を倒したときのように、暗い帯に金の文字が出て、うしろで同じ文字が、ゆっくり大きくなりながら消える */
export const RingEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="rg-ending">
    <div className="rg-felled"><ThanksTitle locale={locale} /></div>
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <RingBank locale={locale} />
    <RingSign id="view" room={5} locale={locale} />
    <WorldColophon world="ring" locale={locale} />
  </section>
);
