import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { RING_WORDS } from '../../../content/world-words/ring';
import { point, send } from '../../../lib/stage/egg';
import '../../../styles/world-ring-eggs.css';
import { Egg } from '../Egg';
import { useTold } from '../useTold';

type Placed = FC<{ locale: Locale }>;

/** 地面に光る書き置き（場面の側は lib/scene/ring-messages.ts、開いた文は RingMessage.tsx）。id は、その書き置きの名前 */
export const RingSign: FC<{ id: 'jar' | 'wall' | 'mail' | 'bug' | 'view'; room: number; locale: Locale }> = ({ id, room, locale }) => (
  <Egg name={`sign-${id}`} label={RING_WORDS[locale].sign} room={room} loose className={`rg-note rg-note-${id}`} />
);

/** まぼろしの壁の前の書き置き。記事の一覧が壁のすぐ下まで来ている窓には、置かない */
export const RingWallSign: Placed = ({ locale }) => (useTold('sign-wall') ? <RingSign id="wall" room={3} locale={locale} /> : null);

/** 表紙の丘にはまった壺（lib/scene/ring-jar.ts） */
export const RingJar: Placed = ({ locale }) => <Egg name="jar" label={RING_WORDS[locale].jar} room={0} loose className="rg-jar" />;

const over = (on: boolean) => () => point('wall', on);
/** まぼろしの壁（lib/scene/ring-wall.ts）。叩いた所から、石がほどける */
export const RingWall: Placed = ({ locale }) => (
  <span className="egg-seat">
    <button
      type="button" className="egg rg-wall" data-quiet data-pin="wall" data-loose data-in={3} aria-label={RING_WORDS[locale].wall}
      onPointerEnter={over(true)} onPointerLeave={over(false)} onFocus={over(true)} onBlur={over(false)}
      onClick={({ detail, clientX, clientY, currentTarget }) => {
        const box = currentTarget.getBoundingClientRect();
        // キーボードで押したときは、壁の真ん中から
        const at = detail ? [clientX, clientY] : [box.left + box.width / 2, box.top + box.height / 2];
        send('wall', `${at[0] / innerWidth} ${at[1] / innerHeight}`);
      }}
    />
  </span>
);

/** お礼の岸に来た、兔と壺（lib/scene/ring-bank.ts）。会っていない間は、いない */
export const RingBank: Placed = ({ locale }) => {
  const hare = useTold('hare'), jar = useTold('jar'), words = RING_WORDS[locale];
  return (
    <>
      {hare && <Egg name="seat-hare" label={words.hare} room={5} loose className="rg-seat" />}
      {jar && <Egg name="seat-jar" label={words.friend} room={5} loose className="rg-seat rg-seat-jar" />}
    </>
  );
};
