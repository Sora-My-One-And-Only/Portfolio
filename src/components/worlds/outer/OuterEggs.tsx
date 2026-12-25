import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { OUTER_WORDS, type OuterEgg } from '../../../content/world-words/outer';
import { Egg } from '../Egg';
import { useTold } from '../useTold';

const SIZES: Partial<Record<OuterEgg, number>> = { fire: 104, whistle: 76, moon: 64, piano: 110, gather: 130 };

/** その章の景色に隠した物の、押す所。さまよう月は、いまいる章にだけ出る（正体を現したあとは、ピアノのうさぎになる） */
export const OuterEggs: FC<{ locale: Locale; room: number; names?: OuterEgg[] }> = ({ locale, room, names = [] }) => {
  const [where, caught] = [useTold('outer-moon'), useTold('outer-moon-caught')];
  const here = where === String(room) ? (caught ? 'piano' as const : 'moon' as const) : null;
  return <>{[...names, ...here ? [here] : []].map(name => <Egg key={name} name={name} label={OUTER_WORDS[locale][name]} room={room} size={SIZES[name] ?? 88} />)}</>;
};
