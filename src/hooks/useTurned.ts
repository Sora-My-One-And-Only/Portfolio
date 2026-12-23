import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { addDread } from '../lib/dread';
import { TURN_DREAD, TURN_MS } from '../lib/turned';

/**
 * 公開しているものも、中を見て戻ってくると、別の言葉に変わる（作品だけは変えない）。ページを開いている間は戻らない。
 * visit で見たものを控えておき、2 階層目から戻る（left が増える）と、少しして全部変える。turn は、押したボタンを後から変える。
 */
export function useTurned(left: number, onTurn: () => void) {
  const [turned, setTurned] = useState<ReadonlySet<string>>(new Set());
  const visited = useRef(new Set<string>());
  const timers = useRef(new Set<number>());
  const tell = useEffectEvent(onTurn);

  function change(ids: Iterable<string>) {
    const fresh = [...ids].filter(id => !turned.has(id));
    if (!fresh.length) return false;
    setTurned(before => new Set([...before, ...fresh]));
    addDread(TURN_DREAD * fresh.length);
    return true;
  }
  const settle = useEffectEvent(() => { if (change(visited.current)) tell(); });
  const press = useEffectEvent((id: string) => { change([id]); });
  // 押したあとの予約は描画をまたぐので、呼び出しは最新のものに任せる。
  const pressed = useRef(press);
  useEffect(() => { pressed.current = press; });

  useEffect(() => {
    if (!left) return;
    const timer = window.setTimeout(settle, TURN_MS);
    return () => window.clearTimeout(timer);
  }, [left]);
  useEffect(() => {
    const waiting = timers.current;
    return () => waiting.forEach(timer => window.clearTimeout(timer));
  }, []);

  return {
    turned,
    visit: (id: string) => { visited.current.add(id); },
    turn(id: string, ms: number) {
      const timer = window.setTimeout(() => {
        timers.current.delete(timer);
        pressed.current(id);
      }, ms);
      timers.current.add(timer);
    },
  };
}
