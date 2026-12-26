import { useState } from 'react';

/**
 * 1 つだけ見せているものを、次のものへ入れ替えるとき、去るほうも、しばらく一緒に置いておく（めくる・吹き飛ばすなどの動きのため）。
 * way は、進んだ向き（1 か -1）。count を渡すと、ひと回りする並びとして、近いほうの向きを選ぶ
 */
export function useSwap(index: number, count?: number) {
  const [pair, setPair] = useState({ now: index, before: index, way: 1 });
  if (pair.now === index) return pair;
  const by = index - pair.now, next = { now: index, before: pair.now, way: (count && Math.abs(by) > count / 2 ? -by : by) > 0 ? 1 : -1 };
  setPair(next);
  return next;
}
