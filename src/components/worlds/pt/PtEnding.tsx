import type { FC } from 'react';
import { PT_WORDS } from '../../../content/world-words/pt';
import type { EndingProps } from '../props';
import { thanksWords } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Lap, Parted } from './PtBits';

/** お礼：最後の戸の外は、朝の霧。ふり返ると、戸だけが、何もない所に立っていて、廊下の灯りが見える */
export const PtEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <Lap id="ending" over={<WorldColophon world="pt" locale={locale} />}>
    <div className="hw-thanks"><h2 className="hw-farewell" aria-label={thanksWords(locale).join('')}><Parted parts={thanksWords(locale).flatMap(part => part.split(' '))} locale={locale} quiet /></h2><p className="hw-after"><Parted parts={PT_WORDS[locale].after} locale={locale} /></p><div className="hw-signs"><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div></div>
  </Lap>
);
