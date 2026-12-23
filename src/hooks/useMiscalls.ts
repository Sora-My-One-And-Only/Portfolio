import { useEffect, useState } from 'react';
import { holdBreath } from '../lib/dread';
import { COOLS_MS, MISCALLS, MISCALL_STAGES } from '../lib/miscall';
import { soundFX } from '../lib/sound';

/** 続けて呼び間違えた回数を数え、回数に合わせて、静けさや音を返す（中身は lib/miscall.ts）。active でなくなると、はじめに戻る */
export function useMiscalls(active: boolean) {
  const [level, setLevel] = useState(0);
  if (!active && level) setLevel(0);

  useEffect(() => {
    // 最後の段階は、画面がいつもの表紙に戻るときに、呼び出し元が終わらせる。
    if (!level || level === MISCALLS) return;
    const timer = window.setTimeout(() => setLevel(level - 1), COOLS_MS);
    return () => window.clearTimeout(timer);
  }, [level]);

  const [calls, setCalls] = useState(0);
  useEffect(() => {
    if (!calls || !level) return;
    const { hush, answers = [] } = MISCALL_STAGES[level];
    if (hush) holdBreath(hush);
    const timers = answers.map(({ at, kind, near }) => window.setTimeout(() => {
      if (kind === 'knock') soundFX.playThump(near, 0);
      else soundFX.playStep(near);
    }, at));
    return () => timers.forEach(timer => window.clearTimeout(timer));
    // 静まっていく途中では鳴らさず、呼び間違えた瞬間だけ鳴らす。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calls]);

  return {
    level,
    /** 呼び間違えた。何回目かを返す */
    add() {
      const next = Math.min(level + 1, MISCALLS);
      setLevel(next);
      setCalls(calls + 1);
      return next;
    },
    clear: () => setLevel(0),
  };
}
