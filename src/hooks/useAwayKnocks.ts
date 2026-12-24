import { useEffect } from 'react';
import { AWAY_MS, MOST_ROUNDS, knockRound } from '../lib/away-knocks';
import { isTouchOnly } from '../lib/omote';
import { soundFX } from '../lib/sound';

/**
 * 長く離れている人を、叩いて呼ぶ（叩き方は lib/away-knocks.ts）。戻った瞬間に止め、回数も最初に戻す。
 * 裏のタブではタイマーが遅れるので、1 回分の調子は、音の時計でまとめて予約する（playPounds）。
 * スマホでは、ポケットの中で鳴り出さないよう、何もしない。
 */
export function useAwayKnocks(active: boolean) {
  useEffect(() => {
    if (!active || isTouchOnly()) return;
    let timer = 0;
    let stop = () => {};
    const reset = () => {
      window.clearTimeout(timer);
      stop();
      stop = () => {};
    };
    const knock = (nth: number) => {
      const round = knockRound(nth);
      stop = soundFX.playPounds(round);
      if (nth < MOST_ROUNDS) timer = window.setTimeout(() => knock(nth + 1), round.beats.at(-1)! * 1000 + round.rest);
    };
    const onVisibility = () => {
      reset();
      if (document.hidden) timer = window.setTimeout(() => knock(1), AWAY_MS);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      reset();
    };
  }, [active]);
}
