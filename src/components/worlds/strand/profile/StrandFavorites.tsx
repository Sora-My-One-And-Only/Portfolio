import { useState, type FC } from 'react';
import type { Locale } from '../../../../content/interface-copy';
import { PROFILE_COPY } from '../../../../content/profile';
import { FAVORITE_GAMES, FAVORITE_SCENES } from '../../../../content/profile/interests';

const SCENES = import.meta.glob<string>('../../../../assets/worlds/*.webp', { eager: true, query: '?url', import: 'default' });
const sceneOf = (i: number) => SCENES[`../../../../assets/worlds/${FAVORITE_SCENES[i]}.webp`];

/** 好きなゲーム：題名を指すと、右の絵が走査で、そのゲームの場面に替わる。狭い画面では、題名ごとに絵を並べる */
export const StrandFavorites: FC<{ locale: Locale }> = ({ locale }) => {
  const [at, setAt] = useState(0);
  return (
    <section className="st-loved">
      <h2>{PROFILE_COPY[locale].favoriteGames}</h2>
      <ol>
        {FAVORITE_GAMES.map((game, i) => (
          <li key={i} data-on={i === at || undefined}>
            <button type="button" onPointerEnter={event => { if (event.pointerType === 'mouse') setAt(i); }} onFocus={() => setAt(i)} onClick={() => setAt(i)}>
              <b>{i + 1}</b><img src={sceneOf(i)} alt="" loading="lazy" /><span>{game[locale]}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="st-log-frame" aria-hidden="true">
        {FAVORITE_GAMES.map((_, i) => <img key={i} src={sceneOf(i)} alt="" loading="lazy" data-on={i === at || undefined} />)}
        <i key={at} />
      </div>
    </section>
  );
};
