import type { FC } from 'react';
import { ARC_WORDS } from '../../../content/world-words/arc';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { ArcSpot, Slid } from './ArcBits';

/** お礼：レールが 4 重の円に巻き取られて、地下の家の、丸い窓になる */
export const ArcEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="ar-ending">
    <i className="ar-ring" data-run="ring" aria-hidden="true" />
    <Slid className="ar-bye"><ThanksTitle locale={locale} /><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></Slid>
    <ArcSpot egg="flute" label={ARC_WORDS[locale].eggs.flute} />
    <WorldColophon world="arc" locale={locale} />
  </section>
);
