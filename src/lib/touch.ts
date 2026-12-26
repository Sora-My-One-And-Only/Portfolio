/** 場面の中の、押せるもの（彩蛋）と、画面の部品とのやりとり。世界ごとに 1 組作る */
export function touchable<Egg extends string>() {
  type Event = 'press' | 'look';
  type Line = { egg: Egg; word: string } | null;
  const hears = new Set<(egg: Egg, event: Event) => void>(), watches = new Set<() => void>();
  let line: Line = null;
  return {
    /** 押した・指した */
    touch: (egg: Egg, event: Event = 'press') => hears.forEach(hear => hear(egg, event)),
    onTouch: (hear: (egg: Egg, event: Event) => void) => { hears.add(hear); return () => { hears.delete(hear); }; },
    /** 場面から部品へ：ひとこと。null で消える */
    say: (next: Line) => { if (next?.word === line?.word && next?.egg === line?.egg) return; line = next; watches.forEach(watch => watch()); },
    said: () => line,
    watchLine: (watch: () => void) => { watches.add(watch); return () => { watches.delete(watch); }; },
  };
}
