import { useState } from 'react';
import type { Drawing } from '../lib/rabbit-fx';
import { useGlitchBursts } from './useGlitchBursts';

/** 画布に描く故障：落書き・信号の乱れ・盛り上がる線・液体の金属・割れた小片・反転・重なった輪郭（lib/rabbit-fx/） */
const DRAWN = { sketch: 2600, signal: 1500, ridges: 3600, chrome: 3200, cells: 2800, inverse: 2600, layers: 4600 } as const satisfies Record<Drawing, number>;
/** 表紙のうさぎの故障の種類と長さ（ミリ秒）。画布に描くもの以外の動きは styles/omote-rabbit.css にあり、長さをそろえてある */
const GLITCHES = { tear: 700, split: 900, roll: 800, dropout: 900, crush: 600, echo: 1000, ...DRAWN } as const;
const isDrawn = (glitch: string): glitch is Drawing => glitch in DRAWN;
/** 立体になってひと回りする故障は、見慣れないよう、まれにしか起こさない */
const RARE = { kind: 'layers', every: [5, 9] } as const;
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
  const glitch = useGlitchBursts(GLITCHES, still ? null : QUIET, SWAP_MS, () => setLetter(shown => !shown), FIRST, RARE);
  const drawing = isDrawn(glitch) ? glitch : null;
  return { glitch, letter, drawing, ms: drawing ? DRAWN[drawing] : 0 };
}
