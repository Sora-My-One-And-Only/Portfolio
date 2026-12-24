import { useEffect, useState } from 'react';
import { OmoteHum } from '../lib/audio/omote-hum';
import { onBreath } from '../lib/dread';
import { pageDepth, watchDepth } from '../lib/page-depth';
import { useHeartbeat } from './useHeartbeat';
import { useOmoteEvents } from './useOmoteEvents';
import { useSoundSettings } from './useSiteSettings';

/** 断ち切ったあと、この割合だけ上へ戻るまでは無音のままにする（指先の揺れで鳴り始めないように） */
const STILL = 0.02;
/** 静かな曲が流れている間は、この深さまで下りる間に、だんだん聞こえてくるようにする */
const UNDER_MUSIC = 0.85;

/**
 * 表版の低い音を鳴らし続け、ページの下へ行くほど大きくする。その奥で起きることは useOmoteEvents。
 * cutAt（音を断ち切ったスクロール位置）を渡すと向きが逆になり、そこから上へ戻るほど大きくなる。
 * その奥で、まれに物音や声がする（悪夢の間は quiet にして、鳴らさない）。明かりが割れたあと（haunted）は、それが増え、心臓が鳴る（closeness と rage は useHeartbeat を参照）。
 */
export function useOmoteHum({ silent = false, cutAt, closeness, rage, haunted, quiet }: { silent?: boolean; cutAt?: number; closeness: number; rage: number; haunted: boolean; quiet: boolean }) {
  const { soundState } = useSoundSettings();
  const on = soundState.bgmEnabled && !silent;
  const [hum] = useState(() => new OmoteHum());
  useHeartbeat({ hum, on, closeness, rage, haunted });
  useOmoteEvents(hum, on && !quiet, haunted);

  useEffect(() => {
    if (!on) return;
    const update = () => {
      const depth = cutAt === undefined ? pageDepth() : 1 - (cutAt > 0 ? window.scrollY / cutAt : 0);
      if (cutAt !== undefined && depth < STILL) hum.stop();
      // 別のタブを見ている間は、曲と一緒に低い音も引っこめる。奥の物音と心臓は、そのまま鳴らしておく。
      else if (document.hidden) hum.play(depth, 0);
      else hum.play(depth, haunted || cutAt !== undefined ? 1 : Math.min(1, depth / UNDER_MUSIC));
    };
    const stopWatching = watchDepth(update);
    const stopHolding = onBreath(seconds => hum.hold(seconds));
    return () => {
      stopWatching();
      stopHolding();
      hum.stop();
    };
  }, [hum, on, cutAt, haunted]);

  useEffect(() => () => hum.dispose(), [hum]);
}
