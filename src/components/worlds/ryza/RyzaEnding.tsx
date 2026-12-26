import type { FC } from 'react';
import { RYZA_WORDS } from '../../../content/world-words/ryza';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Brushed, RyzaSpot } from './RyzaBits';

/** お礼：同じ丘の、夕方。釜を片づけて、草の上に寝ころんでいる。丘の家には、もう明かりがついた */
export const RyzaEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="rz-ending">
    <i className="rz-view" data-view="dusk" aria-hidden="true" />
    <Brushed className="rz-bye"><ThanksTitle locale={locale} /><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></Brushed>
    <RyzaSpot egg="jelly" label={RYZA_WORDS[locale].eggs.jelly} />
    <WorldColophon world="ryza" locale={locale} />
  </section>
);
