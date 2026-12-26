import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { CyberAds } from './CyberAds';
import { CyberGhost } from './CyberGhost';

const SEATS = ['title'] as const;

/** お礼：黄色い板を抜けて、もう一度、夜の通りへ下りる。題名を画面いっぱいに出す */
export const CyberEnding: FC<{ locale: Locale; onTop: () => void; onLeave: () => void }> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="cy-ending">
    <div className="cy-ending-seat"><CyberGhost locale={locale} spots={SEATS} /></div>
    <ThanksTitle locale={locale} />
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="cyber" locale={locale} />
    <CyberAds locale={locale} room={5} />
  </section>
);
