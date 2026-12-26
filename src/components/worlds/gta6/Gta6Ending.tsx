import type { FC } from 'react';
import { link } from '../../../lib/gta6/link';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Board } from './Gta6Bits';

/** お礼：升が 1 枚につながって、車が、日の沈むほうへ走っていく */
export const Gta6Ending: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="vi-chapter vi-ending">
    <Board n={5}><div className="vi-bye"><ThanksTitle locale={locale} /><WorldEndingActions locale={locale} onTop={() => { link.goal = 0; onTop(); }} onLeave={onLeave} /></div><WorldColophon world="gta6" locale={locale} /></Board>
  </section>
);
