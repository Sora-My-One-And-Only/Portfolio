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
