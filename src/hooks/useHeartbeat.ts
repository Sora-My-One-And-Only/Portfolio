import { useEffect, useEffectEvent } from 'react';
import { heartLevels } from '../lib/audio/heartbeat';
import type { OmoteHum } from '../lib/audio/omote-hum';
import { heart } from '../lib/heart-clock';
import { CHAPTERS, atCover, type SeenPoint } from '../lib/omote';

/** 知ったと数える所。すべて見て、名前を探し始めると 1 になる */
const KNOWN: readonly SeenPoint[] = [...CHAPTERS, 'poster', 'ending'];

/** サイトの奥まで、どれだけ知ったか（0〜1）。上へ戻っても減らない */
export const closenessOf = (seen: readonly SeenPoint[], searching: boolean) =>
  searching ? 1 : (KNOWN.filter(point => seen.includes(point)).length / KNOWN.length) * 0.88;

/**
 * 明かりが割れたあと（haunted）、低い音の奥で鳴り続ける心臓。知れば知るほど速く、大きくなる。
 * 表紙では鳴らさない。低い音が断ち切られている間は一緒に止まり、問い詰められている間（rage > 0）だけは、そこでも鳴る。
 */
export function useHeartbeat({ hum, on, closeness, rage, haunted }: { hum: OmoteHum; on: boolean; closeness: number; rage: number; haunted: boolean }) {
  const beat = useEffectEvent(() => {
    const { period, level } = heartLevels(closeness, rage);
    Object.assign(heart, { at: performance.now(), period });
    if (on && !document.hidden && ((haunted && hum.playing && !atCover()) || rage > 0)) hum.beat(level, period);
    return period;
  });

  // 音を切っていても拍子は刻む。画面の血管が、これに合わせて脈打つため。
  // 問い詰められた瞬間は、次の拍を待たずに打つ。
  const pressed = rage > 0;
  useEffect(() => {
    let timer = 0;
    const next = () => { timer = window.setTimeout(next, beat() * 1000); };
    next();
    return () => window.clearTimeout(timer);
  }, [pressed]);
}
