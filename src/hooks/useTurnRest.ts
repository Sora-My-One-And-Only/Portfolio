import { useEffect, useRef, useState } from 'react';

/**
 * value に合わせて替わるが、1 度替わったら restMs の間は次へ替わらない値。休みが明けたら、そのとき指しているものへ替わる。
 * 指した印（黄色い線など）は value のまますぐ動かし、組み替わりに時間のかかる絵だけを、こちらに合わせる
 */
export function useTurnRest<T>(value: T, restMs: number): T {
  const [shown, setShown] = useState(value);
  const turnedAt = useRef(-Infinity);
  useEffect(() => {
    if (Object.is(value, shown)) return;
    const timer = window.setTimeout(() => {
      turnedAt.current = performance.now();
      setShown(value);
    }, Math.max(0, turnedAt.current + restMs - performance.now()));
    return () => window.clearTimeout(timer);
  }, [value, shown, restMs]);
  return shown;
}
