import type { FC } from 'react';
import type { EndingProps } from '../props';
import { thanksWords } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Isle, Ply } from './ForestBits';

/** お礼：広場の小さな演奏会。これまでに会った島の人が、みんな集まって、もなかのギターを聴いている */
export const ForestEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <Isle id="ending">
    <Ply ahead={2.4}><div className="fr-banner" data-seat="banner"><h2 className="fr-title" aria-label={thanksWords(locale).join('')}>{thanksWords(locale).flatMap(part => part.split(' ')).map((word, i) => <span key={i} aria-hidden="true">{word} </span>)}</h2></div></Ply>
    <Ply ahead={-1.0}><div className="fr-signs"><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div></Ply>
    <WorldColophon world="forest" locale={locale} />
  </Isle>
);
