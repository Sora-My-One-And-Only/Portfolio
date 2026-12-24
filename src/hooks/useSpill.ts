import { useEffect, useEffectEvent, useState } from 'react';
import { holdBreath } from '../lib/dread';
import { BAR_MS, CLOSED_MS, OPEN_MS, SEALED_MS, barsOf, type Spill } from '../lib/spill';

/** 言いかけた台詞の続きを、黒塗りで出し、一度だけ開いて閉じる。line がある間だけ進み、終わったら onEnd を呼ぶ */
export function useSpill(line: string | null, onEnd: () => void): Spill | null {
  const [now, setNow] = useState({ bars: 0, open: false });
  const end = useEffectEvent(onEnd);

  useEffect(() => {
    if (!line) return;
    const all = barsOf(line);
    const opens = all * BAR_MS + SEALED_MS;
    const ends = opens + OPEN_MS + CLOSED_MS;
    // 続いていた音も、その間は息をひそめる。
    holdBreath(ends / 1000);
    const timers = [
      ...Array.from({ length: all }, (_, i) => window.setTimeout(() => setNow({ bars: i + 1, open: false }), i * BAR_MS)),
      window.setTimeout(() => setNow({ bars: all, open: true }), opens),
      window.setTimeout(() => setNow({ bars: all, open: false }), opens + OPEN_MS),
      window.setTimeout(() => end(), ends),
    ];
    return () => {
      timers.forEach(timer => window.clearTimeout(timer));
      setNow({ bars: 0, open: false });
    };
  }, [line]);

  return line && now.bars ? { line, ...now } : null;
}
