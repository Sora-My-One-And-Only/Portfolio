import { useEffect, useState } from 'react';
import { OmoteHum } from '../lib/audio/omote-hum';
import { useHeartbeat } from './useHeartbeat';
import { useOmoteEvents } from './useOmoteEvents';
import { useSoundSettings } from './useSiteSettings';

/** 断ち切ったあと、この割合だけ上へ戻るまでは無音のままにする（指先の揺れで鳴り始めないように） */
const STILL = 0.02;

/**
 * 表版の低い音を鳴らし続け、ページの下へ行くほど大きくする。その奥で起きることは useOmoteEvents。
 * cutAt（音を断ち切ったスクロール位置）を渡すと向きが逆になり、そこから上へ戻るほど大きくなる。
 * 明かりが割れたあと（haunted）は、その奥で物音や声がして、心臓が鳴る（closeness と rage は useHeartbeat を参照）。
 */
export function useOmoteHum({ silent = false, cutAt, closeness, rage, haunted }: { silent?: boolean; cutAt?: number; closeness: number; rage: number; haunted: boolean }) {
  const { soundState } = useSoundSettings();
  const on = soundState.bgmEnabled && !silent;
  const [hum] = useState(() => new OmoteHum());
  useHeartbeat({ hum, on, closeness, rage, haunted });
  useOmoteEvents(hum, on && haunted);

  useEffect(() => {
    if (!on) return;
    const update = () => {
      const room = cutAt ?? document.documentElement.scrollHeight - window.innerHeight;
      const down = room > 0 ? window.scrollY / room : 0;
      const depth = cutAt === undefined ? down : 1 - down;
      // 別のタブを見ている間も鳴らさない。
      if (document.hidden || (cutAt !== undefined && depth < STILL)) hum.stop();
      else hum.play(depth);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    document.addEventListener('visibilitychange', update);
    // 開いた直後は音を出せないので、最初の操作で鳴らし始める。
    window.addEventListener('click', update);
    window.addEventListener('keydown', update);
    return () => {
      window.removeEventListener('scroll', update);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('click', update);
      window.removeEventListener('keydown', update);
      hum.stop();
    };
  }, [hum, on, cutAt]);

  useEffect(() => () => hum.dispose(), [hum]);
}
