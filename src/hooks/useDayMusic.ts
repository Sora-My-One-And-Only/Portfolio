import { useEffect, useState } from 'react';
import { DayMusic, HEALS_AFTER_MS } from '../lib/audio/day-music';
import { DARK_TRACK } from '../lib/audio/day-tracks';
import { onBreath, watchGloom } from '../lib/dread';
import { DARK_MUSIC_AFTER_MS, type Gloom } from '../lib/lamp';
import { useSoundSettings } from './useSiteSettings';

const TICK_MS = 500;
/** おかしい曲を聴いた長さの合計。サイトを開き直すまで覚えておきたいので、部品の外に置く */
let endured = 0;
/** 暗くなってからの曲の、鳴り始めの速さの目安（秒） */
const DARK_FADE = 2.6;
const healed = () => endured >= HEALS_AFTER_MS;

/**
 * active の間だけ、静かな曲を流す。画面の暗さ（Dusk）と同じ深さに合わせて、下へ行くほどおかしくする。
 * おかしい曲が実際に聞こえていた時間だけを数え、HEALS_AFTER_MS に達したら、ふつうの曲に戻す。
 * そのあとは、明かりがある間は、読み込み直すまで、どこへ行ってもふつうのまま。電球が割れたあと（dark）の曲は、戻さない。
 */
export function useDayMusic(active: boolean, gloom: Gloom) {
  const { soundState } = useSoundSettings();
  const on = active && soundState.bgmEnabled;
  const [music] = useState(() => (gloom === 'dark' ? new DayMusic(DARK_TRACK, DARK_FADE) : new DayMusic()));
  const lasting = gloom === 'dark';

  useEffect(() => {
    if (!on) return;
    const stopWatching = watchGloom(gloom, (strange) => {
      if (document.hidden) music.stop();
      else music.play(healed() && !lasting ? 0 : strange);
    });
    const clock = window.setInterval(() => {
      if (lasting || healed() || !music.strayed) return;
      endured += TICK_MS;
      if (healed()) music.heal();
    }, TICK_MS);
    const stopHolding = onBreath(seconds => music.hold(seconds));
    return () => {
      window.clearInterval(clock);
      stopWatching();
      stopHolding();
      music.stop();
    };
  }, [music, on, gloom, lasting]);

  useEffect(() => () => music.dispose(), [music]);
}

/** 電球が割れると、それまでの曲は途切れ、しばらくの静けさのあと、暗い間だけの曲（DARK_TRACK）が聞こえてくる */
export function useDarkMusic(active: boolean) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!active || ready) return;
    const timer = window.setTimeout(() => setReady(true), DARK_MUSIC_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [active, ready]);
  useDayMusic(active && ready, 'dark');
}
