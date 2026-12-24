/** list から 1 つずつ取り出す。ひととおり出るまで同じものは繰り返さず、一巡した直後にも同じものを続けない */
export function createBag<T>(list: readonly T[]) {
  let waiting: T[] = [];
  let latest: T | undefined;
  return () => {
    if (!waiting.length) waiting = list.filter(item => list.length === 1 || item !== latest);
    [latest] = waiting.splice(Math.floor(Math.random() * waiting.length), 1);
    return latest as T;
  };
}

/** ふだんは next から取り出し、every 回に 1 度（毎回選び直す）だけ、まれなもの（rare）を返す。はじめの何回かには、出てこない */
export function withRare<T>(next: () => T, rare: T, [low, high]: readonly [number, number], random = Math.random) {
  const wait = () => Math.round(low + random() * (high - low));
  let left = wait();
  return () => {
    if (left-- > 0) return next();
    left = wait();
    return rare;
  };
}
