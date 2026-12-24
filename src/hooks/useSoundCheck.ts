import { useEffect, useState } from 'react';
import { DayMusic } from '../lib/audio/day-music';
import { soundFX } from '../lib/sound';

/** 試し聴きの長さ */
const LASTS_MS = 12_000;
/** 曲だけで音量を決めると、物音が大きすぎることがある。この時刻に、扉を叩く音も聞かせる */
const KNOCKS_AT = [2600, 7600];

/** はじめの注意書きでの、試し聴き。中に入ったときと同じ曲を、同じ大きさで流す */
export function useSoundCheck() {
  const [playing, setPlaying] = useState(false);
  const [music] = useState(() => new DayMusic());

  useEffect(() => {
    if (!playing) return;
    music.play(0);
    const timers = [
      window.setTimeout(() => setPlaying(false), LASTS_MS),
      ...KNOCKS_AT.map(at => window.setTimeout(() => soundFX.playThump(0.8, 0.3), at)),
    ];
    return () => {
      timers.forEach(timer => window.clearTimeout(timer));
      music.stop();
    };
  }, [music, playing]);

  useEffect(() => () => music.dispose(), [music]);

  return {
    playing,
    start() {
      // 前に音を切っていた人も、試し聴きを押したら、出してよいということ。
      if (!soundFX.getSnapshot().bgmEnabled) soundFX.setBgmEnabled(true);
      setPlaying(true);
    },
    stop: () => setPlaying(false),
  };
}
