import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { WELL_WORDS } from '../../../content/world-words/well';
import '../../../styles/world-well-eggs.css';
import { Egg } from '../Egg';
import { useTold } from '../useTold';

/**
 * 彩蛋（何が起きるかは、lib/scene/well-secret.ts）の、押す所。ろうそくは、どの部屋にもある。
 * 見えないうさぎは、火が青い間だけ押せる。井戸の外では、花火の光に映っているので、いつでも押せる
 */
export const Candles: FC<{ room: number; locale: Locale }> = ({ room, locale }) => {
  const t = WELL_WORDS[locale], cold = useTold('blacklight') === 'on', lead = useTold('wick') || (room ? '2' : '0');
  return (
    <>
      {[0, 1, 2].map(i => <Egg key={i} name={`wick-${i}`} label={cold ? t.blue : t.candle} room={room} loose skip={String(i) !== lead} className="wl-wick" />)}
      {cold && <Egg name="hare" label={t.hare} room={room} loose className="wl-hare" />}
    </>
  );
};

export const HillHare: FC<{ locale: Locale }> = ({ locale }) => <Egg name="hill" label={WELL_WORDS[locale].hill} room={5} loose className="wl-hare" />;
