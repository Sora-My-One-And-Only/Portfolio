import { useEffect, useEffectEvent, useState } from 'react';
import { isCalm } from '../lib/omote';
import { createBag, withRare } from '../lib/shuffle';

/**
 * ときどき起きる故障の種類を返す（起きていないときは空）。種類は毎回違い、ひととおり出るまで同じものは繰り返さない。
 * durations は種類ごとの長さ（ミリ秒）で、動きは CSS に書く。quiet は次の故障までの間（ミリ秒）で、いつ来るか読めないよう毎回選び直す。null の間は起こさない。
 * first を渡すと、最初の 1 回だけは、その間で起こす。
 * rare を渡すと、その種類だけは、ほかの故障が every 回起きるごとに 1 度しか起こさない。
 * onMiddle は、故障が始まって middleMs たったところで呼ぶ。durations と quiet は、描き直しのたびに作り直さず、部品の外に置く（rare も同じ）。
 */
export function useGlitchBursts<Kind extends string>(
  durations: Readonly<Record<Kind, number>>, quiet: readonly [number, number] | null, middleMs = 0, onMiddle?: () => void, first = quiet,
  rare?: Readonly<{ kind: Kind; every: readonly [number, number] }>,
) {
  const [glitch, setGlitch] = useState<Kind | ''>('');
  const middle = useEffectEvent(() => onMiddle?.());

  useEffect(() => {
    // 動きを減らす設定の人には、故障を見せない。
    if (!quiet || isCalm()) return;
    const usual = createBag((Object.keys(durations) as Kind[]).filter(kind => kind !== rare?.kind));
    const nextKind = rare ? withRare(usual, rare.kind, rare.every) : usual;
    let timer = 0;
    const after = (ms: number, act: () => void) => { timer = window.setTimeout(act, ms); };
    const rest = ([low, high]: readonly [number, number]) => after(low + Math.random() * (high - low), () => {
      const kind = nextKind();
      setGlitch(kind);
      after(middleMs, () => {
        middle();
        after(durations[kind] - middleMs, () => { setGlitch(''); rest(quiet); });
      });
    });
    rest(first ?? quiet);
    return () => { window.clearTimeout(timer); setGlitch(''); };
  }, [durations, quiet, first, middleMs, rare]);

  return glitch;
}
