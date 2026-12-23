import { useEffect, useState } from 'react';
import { DayMusic } from '../lib/audio/day-music';
import { onBreath, watchGloom } from '../lib/dread';
import type { Gloom } from '../lib/lamp';
import { useSoundSettings } from './useSiteSettings';

/** 明かりがある間（active）だけ、静かな曲を流す。画面の暗さ（Dusk）と同じ深さに合わせて、下へ行くほどおかしくする */
export function useDayMusic(active: boolean, gloom: Gloom) {
  const { soundState } = useSoundSettings();
  const on = active && soundState.bgmEnabled;
  const [music] = useState(() => new DayMusic());

  useEffect(() => {
    if (!on) return;
    const stopWatching = watchGloom(gloom, (strange) => {
      if (document.hidden) music.stop();
      else music.play(strange);
    });
    const stopHolding = onBreath(seconds => music.hold(seconds));
    return () => {
      stopWatching();
      stopHolding();
      music.stop();
    };
  }, [music, on, gloom]);

  useEffect(() => () => music.dispose(), [music]);
}
