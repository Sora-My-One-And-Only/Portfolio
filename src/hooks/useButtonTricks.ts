import { useCallback, useEffect, useRef, useState } from 'react';
import { SETTLE_MS, TRICKS, isAnswer, type Move } from '../lib/button-tricks';

const STILL: Pick<Move, 'locked' | 'gone'> = {};
/** 押した瞬間から、クリックとして届くまでの長さの上限（ミリ秒）。これより前に押したものは、別の操作とみなす */
const PRESS_MS = 1000;

/**
 * 断った回数（level）が増えるたびに、答えのボタンへいたずらをする（中身は lib/button-tricks.ts）。
 * 連打している人が、入れ替わった隣のボタンをうっかり押さないよう、いたずらの間はどちらも、続けて押している間は隣のボタンだけ、accepts が false を返す。
 */
export function useButtonTricks(level: number) {
  const [move, setMove] = useState(STILL);
  const [swapped, setSwapped] = useState(false);
  const [busy, setBusy] = useState(false);
  const openAt = useRef(0);
  const presses = useRef({ last: -Infinity, before: -Infinity });

  // ボタンが消えたり動いたりした跡を押し続ける人もいるので、ページのどこを押しても数える。
  useEffect(() => {
    const onPress = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== 'Enter' && event.key !== ' ') return;
      presses.current = { last: event.timeStamp, before: presses.current.last };
    };
    window.addEventListener('pointerdown', onPress, true);
    window.addEventListener('keydown', onPress, true);
    return () => {
      window.removeEventListener('pointerdown', onPress, true);
      window.removeEventListener('keydown', onPress, true);
    };
  }, []);

  useEffect(() => {
    const moves = TRICKS[level - 1];
    if (!moves) {
      setSwapped(false);
      return;
    }
    let timer = 0;
    openAt.current = performance.now() + moves.reduce((sum, { ms }) => sum + ms, SETTLE_MS);
    setBusy(true);
    const play = (i: number) => {
      const next = moves[i];
      setMove(next ?? STILL);
      if (next?.swap) setSwapped(now => !now);
      timer = window.setTimeout(() => (next ? play(i + 1) : setBusy(false)), next?.ms ?? SETTLE_MS);
    };
    play(0);
    return () => {
      window.clearTimeout(timer);
      openAt.current = 0;
      setMove(STILL);
      setBusy(false);
    };
  }, [level]);

  const accepts = useCallback((refusal: boolean) => {
    const now = performance.now();
    const { last, before } = presses.current;
    // 読み上げソフトなどは、押す操作を挟まずにクリックだけを送ってくる。
    return now - last < PRESS_MS ? isAnswer(refusal, last, before, openAt.current, !level) : isAnswer(refusal, now, last, openAt.current, !level);
  }, [level]);

  return { ...move, swapped, busy, accepts };
}
