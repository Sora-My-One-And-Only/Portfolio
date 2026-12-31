import { useEffect, useState, type RefObject } from 'react';
import { soundFX } from '../../../lib/sound';
import { told } from '../../../lib/stage/egg';
import { watchView } from '../../../lib/in-view';

/** 座る所。ledge・step は表紙の黄色い板の段、title はお礼の題名の上 */
export type GhostSpot = 'ledge' | 'step' | 'title';
export type GhostLine = number | 'blackout' | 'end';

/** はじめに現れるまで・いなくなってから次に現れるまで・話しかけられずに居る長さ（ミリ秒） */
const FIRST = 5000, AGAIN = 11000, STAYS = 28000;

// 表紙とお礼の章で、同じひとことをくり返さないように、ページを開いている間は覚えておく
let met = 0;
let blamed = false;
let ended = false;
function nextLine(spot: GhostSpot): GhostLine {
  if (!blamed && told('ads') === 'hare') { blamed = true; return 'blackout'; }
  if (!ended && spot === 'title') { ended = true; return 'end'; }
  return met++;
}

/** 看板のうさぎの居場所と、ひとこと。見えている間だけ現れ、話し終わると消えて、しばらくして別の所に出る */
export function useGhost(ref: RefObject<HTMLElement | null>, spots: readonly GhostSpot[]) {
  const [seen, setSeen] = useState(false);
  const [place, setPlace] = useState(0);
  const [here, setHere] = useState(false);
  const [noticed, setNoticed] = useState(false);
  const [line, setLine] = useState<GhostLine | null>(null);
  const spot = spots[place % spots.length];

  useEffect(() => {
    const watch = watchView(entry => setSeen(entry.isIntersecting), { threshold: 0.6 });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, [ref, spot]);

  useEffect(() => {
    if (!seen && here) { setHere(false); setLine(null); }
    if (!seen || here) return;
    const timer = setTimeout(() => {
      setHere(true);
      soundFX.playEgg('glitch', { level: 0.45, rate: 0.9 });
    }, place ? AGAIN : FIRST);
    return () => clearTimeout(timer);
  }, [seen, here, place]);

  const leave = () => {
    setHere(false);
    setLine(null);
    soundFX.playEgg('glitch', { level: 0.6, rate: 1.1 });
    // 消えきってから、次の所へ移る
    setTimeout(() => setPlace(one => one + 1), 700);
  };
  // 指している間と、話している間は、待っていてくれる
  useEffect(() => {
    if (!here || noticed || line !== null) return;
    const timer = setTimeout(leave, STAYS);
    return () => clearTimeout(timer);
  }, [here, noticed, line]);

  return {
    spot, here, line, leave,
    look: noticed || line !== null,
    notice: setNoticed,
    talk() {
      if (!here) return;
      if (line !== null) leave(); else { setLine(nextLine(spot)); soundFX.playEgg('glitch', { level: 0.5, rate: 1.3 }); }
    },
  };
}
