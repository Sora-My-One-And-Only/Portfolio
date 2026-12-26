import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { PortalEggs } from './PortalEggs';

/** お礼：最後の穴を抜けて、試験室の外の麦畑へ出る */
export const PortalEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="pt-room-section pt-ending">
    <div className="pt-stage">
      <ThanksTitle locale={locale} />
      <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
      <WorldColophon world="portal" locale={locale} />
    </div>
    <PortalEggs locale={locale} room={5} names={['moon']} />
  </section>
);
