import type { FC } from 'react';
import type { EndingProps } from '../props';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { NierLetters } from './NierLetters';

/** お礼：街が、升目ごとに空へ上がっていき、紙だけが残る */
export const NierEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="ni-ending">
    <NierLetters locale={locale} />
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <i className="ni-mate" data-stand="alone" data-tall="0" aria-hidden="true" />
    <WorldColophon world="nier" locale={locale} />
  </section>
);
