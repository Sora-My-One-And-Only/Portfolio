import { useEffect, useRef, useState } from 'react';
import { DARK_MS } from '../lib/nightmare';

/** 画面を一度さえぎる 2 通り。out：故障で裂ける / blink：まばたき */
export type Shutter = 'out' | 'blink';

/**
 * 表紙のうさぎが、しばらくの間だけ別のものになる。故障で画面が真っ暗な間に入れ替わり、まばたきの間に、何もなかったように戻る。
 * shut は画面をさえぎる。onBack は、戻る瞬間（まばたきで真っ暗な間）に呼ぶ。
 */
export function useGlimpse(shut: (way: Shutter) => void) {
  const [state, setState] = useState<'' | 'coming' | 'here'>('');
  const timers = useRef<number[]>([]);
  const cancel = () => {
    timers.current.forEach(timer => window.clearTimeout(timer));
    timers.current = [];
    setState('');
  };
  useEffect(() => () => timers.current.forEach(timer => window.clearTimeout(timer)), []);

  return {
    /** 起きている間。その間は、話も進めない */
    on: state !== '',
    here: state === 'here',
    cancel,
    show(ms: number, onBack: () => void) {
      cancel();
      setState('coming');
      shut('out');
      const at = (when: number, act: () => void) => timers.current.push(window.setTimeout(act, when));
      at(DARK_MS, () => setState('here'));
      at(ms, () => shut('blink'));
      at(ms + DARK_MS, () => { setState(''); onBack(); });
    },
  };
}
