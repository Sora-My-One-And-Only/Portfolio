import { useEffect, useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { DRAKE_SAYS, SKY_WORDS } from '../../../content/world-words/sky';
import type { CrabId } from '../../../lib/voyage/crabs';
import type { DrakeLine, DrakeRoom } from '../../../lib/voyage/drake';
import '../../../styles/world-sky-eggs.css';
import { Egg } from '../Egg';
import { useTold } from '../useTold';

/** 島に隠れた蟹（lib/voyage/crabs.ts）。見つかって逃げたら、押す所もなくなる */
export const SkyCrab: FC<{ id: Exclude<CrabId, 'map'>; room: number; locale: Locale }> = ({ id, room, locale }) => (
  useTold(`crab-${id}`) ? null : <Egg name={`crab-${id}`} label={SKY_WORDS[locale][id]} room={room} loose className={`sk-crab sk-crab-${id}`} />
);

/** お礼の章の船に集まった蟹（lib/voyage/crew.ts）。1 匹も見つけていない間は、いない */
export const SkyCrew: FC<{ locale: Locale }> = ({ locale }) => (
  useTold('crew') ? <Egg name="crew" label={SKY_WORDS[locale].crew} room={5} loose className="sk-crew" /> : null
);

/** 読み終わるまで、吹き出しを出しておく長さ（ミリ秒） */
const readingTime = (line: string, locale: Locale) => 2400 + line.length * (locale === 'en' ? 45 : 110);

/** 船のそばの赤い子（lib/voyage/drake.ts）と、その吹き出し */
export const SkyDrake: FC<{ at: DrakeRoom; locale: Locale }> = ({ at, locale }) => {
  const said = useTold(`drake-${at}`), room = at === 'cover' ? 0 : 5;
  // 前に聞いた言葉は、専用ページから戻ったときに、もう一度出さない
  const [heard, setHeard] = useState(said);
  const line = said === heard ? '' : DRAKE_SAYS[locale][said.split(' ')[1] as DrakeLine];
  useEffect(() => {
    if (!line) return;
    const timer = setTimeout(() => setHeard(said), readingTime(line, locale));
    return () => clearTimeout(timer);
  }, [said, line, locale]);
  return (
    <>
      <Egg name={`drake-${at}`} label={SKY_WORDS[locale].drake} room={room} loose className="sk-drake" />
      <p className={`sk-say sk-say-${at}`} data-pin={`say-${at}`} data-loose data-in={room} aria-live="polite">{line && <span key={said}>{line}</span>}</p>
    </>
  );
};
