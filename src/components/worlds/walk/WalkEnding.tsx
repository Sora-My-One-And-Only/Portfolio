import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Stop } from './WalkBits';

/** お礼：日の沈む浜。5 羽が、波打ちぎわから、耳を振っている */
export const WalkEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <Stop id="ending" n={5} className="wk-ending">
    <div className="wk-bye"><ThanksTitle locale={locale} /><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div>
    <WorldColophon world="walk" locale={locale} />
  </Stop>
);
