import { useEffect, useState } from 'react';
import { DayMusic, HEALS_AFTER_MS } from '../lib/audio/day-music';
import { DARK_TRACK } from '../lib/audio/day-tracks';
import { watchStrange } from '../lib/dread';
import { DARK_MUSIC_AFTER_MS, type Gloom } from '../lib/lamp';
import { useSoundSettings } from './useSiteSettings';
import { onFreshStart } from '../lib/fresh-start';

const TICK_MS = 500;
/** おかしい曲を聴いた長さの合計。サイトを開き直すまで覚えておきたいので、部品の外に置く */
let endured = 0;
onFreshStart(() => { endured = 0; });
/** 暗くなってからの曲の、鳴り始めの速さの目安（秒） */
const DARK_FADE = 2.6;
/** 暗い間の曲を、画面の暗さのどれだけの割合で崩すか */
const DARK_STRAIN = 0.6;
const healed = () => endured >= HEALS_AFTER_MS;

/**
 * active の間だけ、静かな曲を流す。ほかのタブへ行くと止める。押して起きた異変では止めない（止まるのは低い音だけ。lib/dread.ts の holdBreath）。ゲーム分析の章（名前を探している間は、作品の章）に入ってから、下へ行くほどおかしくする（lib/odd-depth.ts）。
 * おかしい曲が実際に聞こえていた時間だけを数え、HEALS_AFTER_MS に達したら、ふつうの曲に戻す。
 * 電球が割れたあとの曲は、置き場所（lib/audio/music-box.ts）までの距離と向きにも合わせる。
 * そのあとは、明かりがある間は、読み込み直すまで、どこへ行ってもふつうのまま。電球が割れたあと（dark）の曲は、戻さない。
 */
export function useDayMusic(active: boolean, gloom: Gloom) {
  const { soundState } = useSoundSettings();
  const on = active && soundState.bgmEnabled;
  const [music] = useState(() => (gloom === 'dark' ? new DayMusic(DARK_TRACK, DARK_FADE, true) : new DayMusic()));
  const lasting = gloom === 'dark';

  useEffect(() => {
    if (!on) return;
    const stopWatching = watchStrange(gloom, (strange) => {
      if (document.hidden) music.stop();
      // 暗い間の曲は、元から不気味で、置き場所でも変わる。崩しすぎると、うるさく聞こえる。
      else music.play(lasting ? strange * DARK_STRAIN : healed() ? 0 : strange);
    });
    const clock = window.setInterval(() => {
      // 2 階層目は、窓ではなく中の枠がスクロールするので、動きを待たずに、こちらから測りに行く。
      if (lasting) music.follow();
      if (lasting || healed() || !music.strayed) return;
      endured += TICK_MS;
      if (healed()) music.heal();
    }, TICK_MS);
    return () => {
      window.clearInterval(clock);
      stopWatching();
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
