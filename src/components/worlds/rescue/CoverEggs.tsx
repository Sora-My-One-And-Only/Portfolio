import { useEffect, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { RESCUE_WORDS } from '../../../content/world-words/rescue';
import { tell } from '../../../lib/stage/egg';
import { Egg } from '../Egg';
import { useTold } from '../useTold';
import { Caption } from './Caption';

/** 地面のたまご。産み落とされてから、拾われるまでの間だけ、押せる */
const Laid: FC<{ name: string; label: string }> = ({ name, label }) => (useTold(name) ? <Egg name={name} label={label} room={0} size={56} /> : null);

/** 拾った物の字幕。「種類＋何個目」が届く */
const Found: FC<{ words: Record<string, string> }> = ({ words }) => {
  const [kind, count] = useTold('found').split(' ');
  // ほかのページから戻ったときに、前の字幕をもう一度出さない
  useEffect(() => () => tell('found', ''), []);
  return <Caption line={words[kind] ?? ''} turn={Number(count)} />;
};

/** 表紙に隠した物：たき火のそばの、めんどりと、残していくたまご（動きは lib/stage/rescue/hen.ts と clutch.ts） */
export const CoverEggs: FC<{ locale: Locale }> = ({ locale }) => {
  const t = RESCUE_WORDS[locale];
  return (
    <>
      <Egg name="hen" label={t.hen} room={0} size={104} />
      {['egg-0', 'egg-1', 'egg-2'].map(name => <Laid key={name} name={name} label={t.egg} />)}
      <Found words={t.found} />
    </>
  );
};
