import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Band } from './ControlBits';

/** お礼：壁がなくなって、白い何もない所に、石がぽつぽつと浮いている。逆さの黒い三角が、頭の上に来る */
export const ControlEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="ct-chapter ct-ending">
    <div className="ct-stage"><Band />
      <div className="ct-in"><div className="ct-bye"><div className="ct-thanks"><ThanksTitle locale={locale} /></div><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div><WorldColophon world="control" locale={locale} /></div>
    </div>
  </section>
);
