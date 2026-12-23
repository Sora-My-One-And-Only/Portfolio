import { useEffect, useState } from 'react';
import { isCalm } from '../lib/omote';

/** 入れ替わるときに文字が裂けている長さと、その中で中身を替える時刻（styles/omote-sides.css とそろえる） */
const TEAR_MS = 760;
const SWAP_MS = 340;
/** 文字を選んでいる間（コピーしようとしているとき）は待ち、これだけたってから試し直す */
const RETRY_MS = 4000;

/** それぞれの文章を見せておく長さ（秒）。毎回この間で選び直す */
export interface Stay {
  own: readonly [number, number];
  other: readonly [number, number];
  /** 開いてから、最初に入れ替わるまで。なければ、長く読まない人にも起きるように、いつもより早める */
  first?: readonly [number, number];
}

/**
 * 表版の 2 階層目が、いつもの文章と、もうひとつの文章の間を行き来する。
 * stay が null の間は、いつもの文章だけを見せる。
 * page（開いているタブや作品）が変わると、startOther の側から始め直す。
 */
export function useOtherSide(page: string, startOther: boolean, stay: Stay | null) {
  const [other, setOther] = useState(startOther);
  const [tearing, setTearing] = useState(false);

  useEffect(() => {
    setOther(startOther);
    setTearing(false);
    // 動きを減らす設定の人には、入れ替えずに片方だけを見せる。
    if (!stay || isCalm()) return;
    let timer = 0;
    let now = startOther;
    const after = (ms: number, act: () => void) => { timer = window.setTimeout(act, ms); };
    const turn = () => {
      if (window.getSelection()?.toString()) {
        after(RETRY_MS, turn);
        return;
      }
      setTearing(true);
      after(SWAP_MS, () => {
        now = !now;
        setOther(now);
        after(TEAR_MS - SWAP_MS, () => { setTearing(false); rest(now ? stay.other : stay.own); });
      });
    };
    const rest = ([low, high]: readonly [number, number], share = 1) => {
      after((low + Math.random() * (high - low)) * 1000 * share, turn);
    };
    if (stay.first) rest(stay.first);
    else rest(now ? stay.other : stay.own, 0.6);
    return () => window.clearTimeout(timer);
  }, [page, startOther, stay]);

  return { other, tearing };
}
