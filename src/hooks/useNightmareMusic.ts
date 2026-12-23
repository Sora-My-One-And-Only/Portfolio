import { useEffect, useState } from 'react';
import { NightmareMusic } from '../lib/audio/nightmare-music';
import { watchAscent } from '../lib/nightmare';
import { useSoundSettings } from './useSiteSettings';

/** 悪夢の間（active）だけ、上へ戻るほど近づいてくる曲を流す。from は、断りきったときのスクロール位置 */
export function useNightmareMusic(active: boolean, from: number) {
  const { soundState } = useSoundSettings();
  const on = active && soundState.bgmEnabled;
  const [music] = useState(() => new NightmareMusic());

  useEffect(() => {
    if (!on) return;
    const stopWatching = watchAscent(from, (near) => {
      if (document.hidden) music.stop();
      else music.play(near);
    });
    return () => {
      stopWatching();
      music.stop();
    };
  }, [music, on, from]);

  useEffect(() => () => music.dispose(), [music]);
}
