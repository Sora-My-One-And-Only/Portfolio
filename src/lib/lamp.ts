import { createContext } from 'react';

/**
 * 表版の明かり。lit：ふだん / uneasy：名前を探し始めて、調子が悪くなった / out：電球が割れて、もう点かない。
 * lit のあいだは、作品を見に来た人が落ち着いて読めるよう、異常を控える。大きな異常は out になってから起こす。
 */
export type LampMood = 'lit' | 'uneasy' | 'out';
export const LampContext = createContext<LampMood>('lit');

/** ページの奥へ進んだときの、暗くなり方と曲のおかしくなり方の段階。plain：ふだん / searching：名前を探している / calm：最後の問いを断りきったあと（画面を染めるのは omote/Crimson に任せる） / dark：電球が割れたあと（曲だけに使う） */
export type Gloom = 'plain' | 'searching' | 'calm' | 'dark';
/**
 * depth（0 = いちばん上、1 = いちばん下）での、暗さと曲のおかしさ（0〜1）。
 * ふだんは、いちばん上では明るくふつうの曲にし、下りるとすぐに暗くなり始めるが、下でも文字を読める余裕を残す。
 * 連絡先より下の、真っ暗になる所は lib/abyss.ts。
 */
export const gloomAt = (gloom: Gloom, depth: number) =>
  gloom === 'calm' ? 0.08 : gloom === 'dark' ? 0.1 + 0.35 * depth : gloom === 'searching' ? 0.3 + 0.7 * depth : 0.9 * (1 - (1 - depth) ** 1.6);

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
/** 割れる直前に弱まったときの濃さ */
export const LAST_DEPTH = 0.4;
/** 割れてから真っ暗なままの長さ、目を開けて暗さに慣れるまでの長さ（ミリ秒）。見え方は styles/omote-lamp.css */
export const BLACK_MS = 1800;
export const WAKE_MS = 9000;
/** 割れてから、背景の O が浮かび始めるまで（秒）。目が慣れて、ページの形が見え始めるころにする */
export const EMERGE_AFTER = (BLACK_MS + WAKE_MS * 0.45) / 1000;
/** 割れてから、次の曲が聞こえ始めるまで（ミリ秒）。しばらくは、静けさだけにする */
export const DARK_MUSIC_AFTER_MS = BLACK_MS + WAKE_MS * 0.6;
/** 電球が割れて、少し間を置いて破片が床に落ち、最後の 1 つは、真っ暗な中で遅れて落ちる */
export const BULB_BREAK = 'glass-fall-05';
export const LAMP_SOUNDS = [...Object.values(FLICKERS).map(({ sound }) => sound), LAST_FLICKER.sound, BULB_BREAK];

/**
 * 光に敏感な人が発作を起こさないよう、画面を大きく暗くするのは 1.2 秒に 1 回までにする
 * （WCAG 2.3.1 の上限は 1 秒に 3 回。それよりずっと少なくしておく）。
 * 音が続けて途切れている間は、まとめて 1 回の暗がりにし、短く点いた所は、その中のかすかな揺れ（RIPPLE）で見せる。
 */
const DIP_GAP = 1.2;
/** 点いている間がこれより短ければ、明るさを戻しきらずに、次の途切れへつなぐ（秒） */
const HOLD = 0.5;

export interface Dim {
  from: number;
  to: number;
  /** 暗がりの途中で、短く点いている所 */
  sparks: readonly Dip[];
}

export function dimsOf(dips: readonly Dip[]): Dim[] {
  const dims: { from: number; to: number; sparks: Dip[] }[] = [];
  for (const [from, to] of dips) {
    const last = dims.at(-1);
    if (last && from - last.to <= HOLD) {
      last.sparks.push([last.to, from]);
      last.to = to;
    } else if (!last || from - last.from >= DIP_GAP) dims.push({ from, to, sparks: [] });
  }
  return dims;
}

/** 薄暗くなるまでと、戻るまで（秒）。ぱっと切り替わると強い光の点滅に見えるので、どちらも時間をかける */
const FALL = 0.24;
const RISE = 0.36;
/** 途中で点いたときの揺れの濃さ・変わる長さ・間隔（秒）。明るさの差が 1 割に届かず、点滅には数えられない弱さにする */
export const RIPPLE = 0.06;
const RIPPLE_EDGE = 0.07;
const RIPPLE_GAP = 0.34;

/**
 * 画面にかぶせる暗がりの、濃さの動きと、その長さ（ミリ秒）。電球の音が途切れると暗くなり、また鳴ると戻る。
 * depth は弱まったときの濃さ。弱まっている間も下の文字が読めるよう、真っ黒にはしない。
 * stays なら、最後の暗がりから戻らずに終わる（そのまま割れる）。
 */
export function flickerFrames({ dips, length }: Flicker, depth: number, stays = false) {
  const total = stays ? length : length + RISE;
  const dims = dimsOf(dips);
  const points: [time: number, opacity: number][] = [[0, 0]];
  dims.forEach(({ from, to, sparks }, i) => {
    // 変わり目の真ん中が、音の変わり目に重なるようにする。
    const start = Math.max(points.at(-1)![0], from - FALL / 2);
    const held = stays && i === dims.length - 1;
    const end = held ? total : Math.max(start + FALL, to - RISE / 3);
    points.push([start, 0], [start + FALL, depth]);
    let ready = start + FALL;
    for (const [on, off] of sparks) {
      const top = Math.max(on + RIPPLE_EDGE, off);
      if (on < ready || top + RIPPLE_EDGE > end) continue;
      points.push([on, depth], [on + RIPPLE_EDGE, depth - RIPPLE], [top, depth - RIPPLE], [top + RIPPLE_EDGE, depth]);
      ready = Math.max(on + RIPPLE_GAP, top + RIPPLE_EDGE);
    }
    points.push([end, depth]);
    if (!held) points.push([end + RISE, 0]);
  });
  points.push([total, stays ? depth : 0]);
  return { frames: points.map(([time, opacity]) => ({ offset: Math.min(1, time / total), opacity })), ms: total * 1000 };
}

/** 探している人が自己紹介の 2 階層目にいた時間の合計が、これに達すると割れる */
export const BREAKS_AFTER_MS = 12_000;

interface Rhythm {
  kinds: readonly (keyof typeof FLICKERS)[];
  /** 次の明滅までの間（ミリ秒） */
  rest: readonly [number, number];
  depth: number;
  level: number;
}

/** sinking は、連絡先より下の、真っ暗になっていく所を下りている間。near は、自己紹介の 2 階層目にいる間の、割れるまでの進み具合（0〜1）。ほかの場所では undefined */
export function rhythmOf(searching: boolean, near?: number, sinking = false): Rhythm {
  // 下りている数秒の間に何度か起きるよう、間を詰める。明滅どうしの間は、光に敏感な人のために 1.5 秒より縮めない。
  if (sinking) return { kinds: ['double', 'loose', 'starter'], rest: [1500, 3200], depth: 0.4, level: 0.22 };
  if (!searching) return { kinds: ['double', 'loose'], rest: [90_000, 180_000], depth: 0.18, level: 0.2 };
  if (near === undefined) return { kinds: ['double', 'loose', 'starter'], rest: [28_000, 55_000], depth: 0.24, level: 0.28 };
  // 割れるまでに 1〜2 回は明滅させる。割れるのが近いほど、間を詰めて、もう少し暗くする。
  const rest = 4600 - 1600 * near;
  return { kinds: ['starter', 'hallway', 'loose'], rest: [rest * 0.7, rest * 1.2], depth: 0.24 + 0.12 * near, level: 0.3 + 0.14 * near };
}
