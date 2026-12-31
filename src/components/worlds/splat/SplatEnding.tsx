import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Ink, Road, Seat } from './SplatBits';

const WALL = ['top', 'about', 'works', 'analysis', 'contact'];
/** お礼：濃い墨が満ちた壁に、塗ってきた 5 つの章の、小さな地図が並ぶ（訪問者が塗った分も写る）。となりで、審判が居眠りしている */
export const SplatEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="sp-chapter sp-ending">
    <Ink ink="b tide" className="sp-bye"><div className="sp-thanks" data-cast><ThanksTitle locale={locale} /></div><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></Ink>
    <ol className="sp-maps" aria-hidden="true">{WALL.map(id => <li key={id}><i data-map={id} /></li>)}</ol>
    <Road name="ending-in" /><Road name="ending" rest />
    <Seat name="judge-pool" pool /><Seat name="judge" />
    <WorldColophon world="splat" locale={locale} />
  </section>
);
