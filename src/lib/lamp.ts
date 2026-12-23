import { createContext } from 'react';

/**
 * 表版の明かり。lit：ふだん / uneasy：名前を探し始めて、調子が悪くなった / out：電球が割れて、もう点かない。
 * lit のあいだは、作品を見に来た人が落ち着いて読めるよう、異常を控える。大きな異常は out になってから起こす。
 */
export type LampMood = 'lit' | 'uneasy' | 'out';
export const LampContext = createContext<LampMood>('lit');

/** 暗くなっている間（秒）。[消えた時刻, 点いた時刻] */
type Dip = readonly [number, number];
interface Flicker {
  sound: string;
  dips: readonly Dip[];
  /** 最後の明滅まで含めた長さ（秒） */
  length: number;
}

/** 電球の音ごとの、消えている時間。音に付いてきた灯光同期表の、点灯と点灯のすき間 */
export const FLICKERS = {
  double: { sound: 'lamp-flicker-01', dips: [[0.098, 0.265]], length: 0.6 },
  starter: { sound: 'lamp-flicker-02', dips: [[0.177, 0.426], [0.528, 0.72], [0.937, 1.035], [1.115, 1.398]], length: 1.7 },
  hallway: { sound: 'lamp-flicker-03', dips: [[0.48, 0.576], [0.703, 1.56], [1.71, 1.836], [2.455, 2.53], [2.63, 3.01]], length: 3.4 },
  loose: { sound: 'lamp-flicker-06', dips: [[0.069, 0.427], [0.745, 0.88], [0.917, 0.968]], length: 1.2 },
} satisfies Record<string, Flicker>;

/** 割れる直前の明滅。length の時点で消え、そのまま割れる */
export const LAST_FLICKER: Flicker = {
  sound: 'lamp-flicker-04', length: 2.574,
  dips: [[0.865, 0.959], [1.14, 1.29], [1.471, 1.53], [1.622, 1.664], [1.728, 1.781], [1.84, 2.447]],
};
/** 割れる直前に弱まったときの濃さと、割れて消えたときの濃さ。消えても、ページの形はうっすら残す */
export const LAST_DEPTH = 0.4;
export const OUT_DEPTH = 0.88;
export const BULB_BREAK = 'bulb-break-02';
export const LAMP_SOUNDS = [...Object.values(FLICKERS).map(({ sound }) => sound), LAST_FLICKER.sound, BULB_BREAK];

/**
 * 光に敏感な人が発作を起こさないよう、画面は音の細かい明滅には付き合わず、1.2 秒に 1 回まで、ゆっくり薄暗くなって戻るだけにする
 * （WCAG 2.3.1 の上限は 1 秒に 3 回。それよりずっと少なくしておく）
 */
const DIP_GAP = 1.2;
export function safeDips(dips: readonly Dip[]) {
  let last = -Infinity;
  return dips.filter(([from]) => {
    if (from - last < DIP_GAP) return false;
    last = from;
    return true;
  });
}

/** 薄暗くなるまでと、戻るまで（秒）。ぱっと切り替わると強い光の点滅に見えるので、どちらも時間をかける */
const FALL = 0.25;
const RISE = 0.4;

/**
 * 画面にかぶせる暗がりの、濃さの動きと、その長さ（ミリ秒）。depth は弱まったときの濃さ、ends は最後の濃さ。
 * 弱まっている間も下の文字が読めるよう、暗くするだけで、真っ黒にはしない。
 */
export function flickerFrames({ dips, length }: Flicker, depth: number, ends = 0) {
  const total = length + RISE;
  const at = (time: number, opacity: number) => ({ offset: time / total, opacity });
  const frames = [
    at(0, 0),
    ...safeDips(dips).flatMap(([from, to]) => {
      const dim = Math.max(from + FALL, to);
      return [at(from, 0), at(from + FALL, depth), at(dim, depth), at(dim + RISE, 0)];
    }),
    ...(ends ? [at(length, 0)] : []),
    at(total, ends),
  ];
  return { frames, ms: total * 1000 };
}

/** 探している人が自己紹介の 2 階層目にいた時間の合計が、これに達すると割れる */
export const BREAKS_AFTER_MS = 25_000;

interface Rhythm {
  kinds: readonly (keyof typeof FLICKERS)[];
  /** 次の明滅までの間（ミリ秒） */
  rest: readonly [number, number];
  depth: number;
  level: number;
}

/** near は、自己紹介の 2 階層目にいる間の、割れるまでの進み具合（0〜1）。ほかの場所では undefined */
export function rhythmOf(searching: boolean, near?: number): Rhythm {
  if (!searching) return { kinds: ['double', 'loose'], rest: [90_000, 180_000], depth: 0.18, level: 0.2 };
  if (near === undefined) return { kinds: ['double', 'loose', 'starter'], rest: [28_000, 55_000], depth: 0.24, level: 0.28 };
  // 割れるのが近いほど、間を詰めて、もう少し暗くする。
  const rest = 10_000 - 4000 * near;
  return { kinds: ['starter', 'hallway', 'loose'], rest: [rest * 0.7, rest * 1.2], depth: 0.24 + 0.12 * near, level: 0.3 + 0.14 * near };
}
