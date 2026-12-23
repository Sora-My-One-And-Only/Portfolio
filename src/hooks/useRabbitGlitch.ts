import { useState } from 'react';
import { useGlitchBursts } from './useGlitchBursts';

/** 表紙のうさぎの故障の種類と長さ（ミリ秒）。動きそのものは styles/omote-rabbit.css にあり、長さをそろえてある */
const GLITCHES = { tear: 700, split: 900, roll: 800, dropout: 900, crush: 600, echo: 1000 } as const;
const QUIET = [8_000, 16_000] as const;
/** 本文から戻ってきた人には、戻ってすぐ、1 回目を見せる */
const FIRST = [1_800, 3_600] as const;
/** 故障が始まってから、目が入れ替わるまで。いちばん乱れている間に替える */
const SWAP_MS = 200;

/**
 * 表紙のうさぎが、ときどき故障する。故障するたびに左目が入れ替わり、S と、もとの縫い目を交互に繰り返す。
 * still の間（開いてから、まだ一度も本文を見て戻っていない）は起こさず、ふつうのマークのままにする。
 * 動きを減らす設定の人には故障を見せず、S は出したままにする（styles/omote-rabbit.css）。
 */
export function useRabbitGlitch(still: boolean) {
  const [letter, setLetter] = useState(false);
  const glitch = useGlitchBursts(GLITCHES, still ? null : QUIET, SWAP_MS, () => setLetter(shown => !shown), FIRST);
  return { glitch, letter };
}
