import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { RIFT_WORDS } from '../../../content/world-words/rift';
import { point, poke, send } from '../../../lib/stage/egg';
import '../../../styles/world-rift-eggs.css';
import { Egg } from '../Egg';

/** 広場に隠した物の、押す所：地面・手前の茂み・雪うさぎ（場面の側は lib/scene/rift-eggs.ts） */
export const RiftEggs: FC<{ locale: Locale; room: 0 | 5 }> = ({ locale, room }) => {
  const words = RIFT_WORDS[locale];
  return (
    <>
      <span className="egg-seat">
        <button
          type="button" className="egg rf-ground" data-quiet data-in={room} aria-label={words.ground}
          onPointerEnter={() => point('ground', true)} onPointerLeave={() => point('ground', false)} onFocus={() => point('ground', true)} onBlur={() => point('ground', false)}
          // キーボードで押したときは、台の手前の石畳にする
          onClick={({ detail, clientX, clientY }) => { send('ground', detail ? `${clientX / innerWidth} ${clientY / innerHeight}` : '0.5 0.84'); poke('ground'); }}
        />
      </span>
      <Egg name="bush" label={words.bush} room={room} className="rf-bush" />
      <Egg name="snow" label={words.snow} room={room} className="rf-snow" />
    </>
  );
};
