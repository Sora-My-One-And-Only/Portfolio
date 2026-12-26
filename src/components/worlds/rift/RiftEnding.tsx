import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { RiftEggs } from './RiftEggs';

/** お礼：同じ広場の朝。勝利の画面のように、帯が開いて、金の題名が出る */
export const RiftEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="rf-ending">
    <RiftEggs locale={locale} room={5} />
    <div className="rf-ribbon"><ThanksTitle locale={locale} /></div>
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="rift" locale={locale} />
  </section>
);
