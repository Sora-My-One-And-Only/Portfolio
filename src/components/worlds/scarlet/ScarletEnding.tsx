import type { FC } from 'react';
import { SCARLET_WORDS } from '../../../content/world-words/scarlet';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { ScarletSpot, Torn } from './ScarletBits';

/** お礼：夕方の屋上。みんなフードを脱いで、耳から耳へ、赤い線が渡っている */
export const ScarletEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="sc-ending">
    <i className="sc-view" data-view="roof" aria-hidden="true" />
    <Torn className="sc-bye"><ThanksTitle locale={locale} /><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></Torn>
    <ScarletSpot egg="gift" label={SCARLET_WORDS[locale].eggs.gift} />
    <WorldColophon world="scarlet" locale={locale} />
  </section>
);
