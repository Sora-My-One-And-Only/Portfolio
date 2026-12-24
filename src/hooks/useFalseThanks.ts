import { useEffect, useEffectEvent, useState, type RefObject } from 'react';
import { isCalm } from '../lib/omote';

/** お礼だけが出ている時間と、問いかけが出ている時間（ミリ秒）。何度も入れ替わっているとわかるように、どちらも長くは残さない */
const THANKS_MS = [1100, 2600] as const;
const ASK_MS = [1500, 3000] as const;
/** 問いかけを断られたあと、お礼だけに戻っている時間。終わったと思わせてから、また始まる */
const REFUSED_MS = [4000, 6000] as const;
/** ボタンの上にマウスを置いた人には、押せるように、この時間だけ待つ。置いたままなら、また入れ替わる */
const HOVER_MS = 1800;
/** 入れ替わるときに、つっかえる長さ。問いかけとお礼が、この順に一瞬ずつ見える。光に敏感な人のため、これより細かくしない */
const STUTTER_IN = [110, 170, 90, 240];
const STUTTER_OUT = [130, 160];

const between = ([low, high]: readonly [number, number]) => low + Math.random() * (high - low);

/**
 * 悪夢が済んだあとの、最後のお礼。active の間、ときどき故障して、その下にあった問いかけが出てくる。戻り値が true の間が、問いかけ。
 * 見ている間、終わりなく繰り返す。refused は、問いかけを断られた回数。断られても、しばらくすると、また始まる。
 * 動きを減らす設定の人には、入れ替えずに、問いかけのまま見せる。
 */
export function useFalseThanks(active: boolean, refused: number, cardRef: RefObject<HTMLElement | null>) {
  const [asking, setAsking] = useState(false);
  // キーボードで答えを選んでいる途中に、ボタンを消さない。
  const choosing = useEffectEvent(() => Boolean(cardRef.current?.querySelector('button:focus-visible')));
  const pointing = useEffectEvent(() => Boolean(cardRef.current?.querySelector('button:hover')));

  useEffect(() => {
    if (!active) return;
    let timer = 0;
    const play = (steps: readonly number[], first: boolean, then: () => void) => {
      const [ms, ...rest] = steps;
      if (ms === undefined) {
        then();
        return;
      }
      setAsking(first);
      timer = window.setTimeout(() => play(rest, !first, then), ms);
    };
    const ask = () => {
      setAsking(true);
      timer = window.setTimeout(() => leave(pointing()), between(ASK_MS));
    };
    const leave = (waits: boolean) => {
      if (choosing() || waits) timer = window.setTimeout(() => leave(false), HOVER_MS);
      else play(STUTTER_OUT, false, thank);
    };
    const thank = (range: readonly [number, number] = THANKS_MS) => {
      setAsking(false);
      timer = window.setTimeout(() => play(STUTTER_IN, true, ask), between(range));
    };
    // 断られたあとも、お礼のまま終わらせず、同じだけ待ってから、また尋ねる。
    if (isCalm()) timer = window.setTimeout(() => setAsking(true), refused ? between(REFUSED_MS) : 0);
    else thank(refused ? REFUSED_MS : THANKS_MS);
    return () => {
      window.clearTimeout(timer);
      setAsking(false);
    };
  }, [active, refused]);

  return asking;
}
