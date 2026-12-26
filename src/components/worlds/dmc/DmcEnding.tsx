import type { FC } from 'react';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Band, Rank, SteelWords } from './DmcBits';

/** お礼：表紙と同じ通りの、朝。剣を肩にかついで、帰っていく */
export const DmcEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="dm-chapter dm-ending">
    <div className="dm-stage"><Band />
      <div className="dm-in"><div className="dm-bye"><Rank mark="SSS" metal="gold" /><SteelWords locale={locale}><ThanksTitle locale={locale} /></SteelWords><WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} /></div><WorldColophon world="dmc" locale={locale} /></div>
    </div>
  </section>
);
