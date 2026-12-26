import type { FC } from 'react';
import type { EndingProps } from '../props';
import { thanksWords } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { EggRow } from './eggs';
import { PixelText } from './PixelText';
import { HillHare } from './WellSecrets';

/** お礼：井戸の外へ出て、花火の上がる夜 */
export const WellEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="wl-ending">
    <HillHare locale={locale} />
    <h2>{thanksWords(locale).map(word => <span key={word}><PixelText text={word} rows={26} /></span>)}</h2>
    <EggRow />
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="well" locale={locale} />
  </section>
);
