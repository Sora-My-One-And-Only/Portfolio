import { useEffect, useState } from 'react';
import { OmoteHum } from '../lib/audio/omote-hum';
import { onBreath } from '../lib/dread';
import { oddDepth } from '../lib/odd-depth';
import { pageDepth, watchDepth } from '../lib/page-depth';
import { useBreathing } from './useBreathing';
import { useHeartbeat } from './useHeartbeat';
import { useOmoteEvents } from './useOmoteEvents';
import { useSoundSettings } from './useSiteSettings';

/** 断ち切ったあと、この割合だけ上へ戻るまでは無音のままにする（指先の揺れで鳴り始めないように） */
const STILL = 0.02;
/** 静かな曲が流れている間は、曲がおかしくなり始める所（lib/odd-depth.ts）から、ここまで下りる間に、だんだん聞こえてくるようにする */
const UNDER_MUSIC = 0.6;

/** 割れたあとは、オルゴールの遠近が聞き取れるように、低い音をこの割合に抑える */
const BEHIND_BOX = 0.55;

/**
 * 表版の低い音を鳴らし続け、ページの下へ行くほど大きくする。その奥で起きることは useOmoteEvents、訪問者自身の息は useBreathing。
 * cutAt（音を断ち切ったスクロール位置）を渡すと向きが逆になり、そこから上へ戻るほど大きくなる。
 * その奥で、まれに物音や声がする（悪夢の間は quiet にして、鳴らさない）。明かりが割れたあと（haunted）は、それが増え、心臓が鳴る（closeness と rage は useHeartbeat を参照）。
 */
export function useOmoteHum({ silent = false, cutAt, closeness, rage, haunted, quiet, searching }: { /** 名前を探している間か */ searching: boolean; silent?: boolean; cutAt?: number; closeness: number; rage: number; haunted: boolean; quiet: boolean }) {
  const { soundState } = useSoundSettings();
  const on = soundState.bgmEnabled && !silent;
  const [hum] = useState(() => new OmoteHum());
  useHeartbeat({ hum, on, closeness, rage, haunted });
  useOmoteEvents(hum, on && !quiet, haunted, searching);
  useBreathing(hum, on && !quiet, searching);

  useEffect(() => {
    if (!on) return;
    const update = () => {
      const depth = cutAt === undefined ? pageDepth() : 1 - (cutAt > 0 ? window.scrollY / cutAt : 0);
      if (cutAt !== undefined && depth < STILL) hum.stop();
      // 別のタブを見ている間は、曲と一緒に低い音も引っこめる。奥の物音と心臓は、そのまま鳴らしておく。
      else if (document.hidden) hum.play(depth, 0);
      else hum.play(depth, cutAt !== undefined ? 1 : haunted ? BEHIND_BOX : Math.min(1, oddDepth(searching ? 'searching' : 'plain') / UNDER_MUSIC));
    };
    const stopWatching = watchDepth(update);
    const stopHolding = onBreath(seconds => hum.hold(seconds));
    return () => {
      stopWatching();
      stopHolding();
      hum.stop();
    };
  }, [hum, on, cutAt, haunted, searching]);

  useEffect(() => () => hum.dispose(), [hum]);
}
