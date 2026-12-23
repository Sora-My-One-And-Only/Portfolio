import { createBag } from '../shuffle';
import { drag, footfall, type Shoe } from './footfall';
import { placeFar } from './hallway';
import { angleOf } from './space';

/**
 * 誰もいないはずの廊下を、誰かが走っていく足音。その場で合成する（音声ファイルは使わない）。
 */

interface Run {
  steps: number;
  shoe: Shoe;
  /** 左右の位置（-1〜1）。p は進み具合（0〜1） */
  side: (p: number) => number;
  /** まわりを回る数。指定すると、side の代わりに使う */
  laps?: number;
  /** どれだけ近いか（0 = 遠いまま、1 = すぐそば） */
  near: (p: number) => number;
  /** 1 歩の長さ（秒）。省くと、人が走るより少し速く、歩幅が小さい。そこだけが、どこかおかしい */
  pace?: (p: number) => number;
  /** この歩のあとで立ち止まる */
  pauseAt?: number[];
  /** 少し遅れて、もう一人がついてくる（秒） */
  chasedAfter?: number;
  /** 片足を引きずる */
  limp?: boolean;
}

const random = (low: number, high: number) => low + Math.random() * (high - low);
const across = (from: number, to: number) => (p: number) => from + (to - from) * p;

const RUNS: Run[] = [
  // 目の前の廊下を、端から端まで横切る
  { steps: 19, shoe: 'bare', side: across(-0.9, 0.9), near: p => Math.sin(p * Math.PI) * 0.8 },
  // 近づいてきて、急に止まる
  { steps: 15, shoe: 'bare', side: across(-0.7, -0.1), near: p => p ** 1.6 },
  // 遠ざかる途中で立ち止まり、また走り出す
  { steps: 20, shoe: 'bare', side: across(0.1, 0.85), near: p => (1 - p) * 0.75, pauseAt: [11] },
  // 一人が逃げて、少し遅れてもう一人が追っていく
  { steps: 17, shoe: 'light', side: across(-0.9, 0.9), near: p => Math.sin(p * Math.PI) * 0.7, chasedAfter: 0.85 },
  // 上の階を、重い足で走り抜ける
  { steps: 16, shoe: 'overhead', side: across(-0.45, 0.45), near: () => 0.8 },
  // 小さな足音。少し走っては止まり、そのたびに近くなる
  { steps: 21, shoe: 'light', side: across(0.8, 0.05), near: p => p * 0.85, pace: () => 0.122, pauseAt: [6, 13] },
  // 革靴でゆっくり歩いていた人が、途中から走り出す
  { steps: 18, shoe: 'hard', side: across(0.75, -0.2), near: p => 0.15 + p * 0.7, pace: p => (p < 0.36 ? 0.62 : 0.2) },
  // 濡れた足で走っていく
  { steps: 18, shoe: 'wet', side: across(-0.6, 0.9), near: p => (1 - p) * 0.85 },
  // 片足を引きずりながら、急いで近づいてくる
  { steps: 14, shoe: 'bare', side: across(-0.8, 0), near: p => p * 0.8, pace: () => 0.34, limp: true },
  // こちらのまわりを、ぐるぐる回る
  { steps: 30, shoe: 'bare', side: () => 0, laps: 2, near: p => 0.45 + Math.cos(p * Math.PI * 4) * 0.3 },
];

const nextRun = createBag(RUNS);

function follow(ctx: BaseAudioContext, noise: AudioBuffer, speaker: AudioNode, run: Run, start: number, mirror: number, behind: boolean) {
  const source = ctx.createGain();
  const { place, cutoff } = placeFar(ctx, source, speaker, 500, run.shoe === 'overhead' ? 0.8 : -0.3);
  const angleAt = (p: number) => {
    if (run.laps) return p * 360 * run.laps * mirror;
    const front = angleOf(run.side(p) * mirror);
    return behind ? 180 - front : front;
  };
  place.set(angleAt(0));
  // 走る速さは、人ごとに少し違う。
  const own = random(0.158, 0.182);
  let at = start;
  for (let step = 0; step < run.steps; step += 1) {
    const p = step / (run.steps - 1);
    const close = run.near(p);
    const level = (0.1 + close * 0.3) * random(0.8, 1.1);
    place.moveTo(angleAt(p), at);
    cutoff.linearRampToValueAtTime(420 + close * 1100, at);

    // 右足と左足で、床の鳴り方を少し変える。
    const lame = run.limp && step % 2 === 1;
    footfall(ctx, noise, source, at, lame ? level * 0.45 : level, (step % 2 ? 1 : 0.87) * random(0.95, 1.05), run.shoe);
    const pace = run.pace?.(p) ?? own;
    if (lame) drag(ctx, noise, source, at + 0.03, level * 0.9, pace * 0.95);
    // 引きずる足のほうが、次の 1 歩まで長くかかる。
    at += pace * random(0.93, 1.07) * (run.limp ? (lame ? 1.35 : 0.7) : 1) + (run.pauseAt?.includes(step) ? random(0.8, 1.3) : 0);
  }
}

export function runPast(ctx: BaseAudioContext, noise: AudioBuffer, speaker: AudioNode, run = nextRun()) {
  const start = ctx.currentTime + 0.05;
  // どちら側から来るかも、毎回変える。
  const mirror = Math.random() < 0.5 ? -1 : 1;
  // 目の前より、背中の側を通ることのほうが多い。
  const behind = Math.random() < 0.65;
  follow(ctx, noise, speaker, run, start, mirror, behind);
  if (run.chasedAfter) follow(ctx, noise, speaker, { ...run, shoe: 'bare' }, start + run.chasedAfter, mirror, behind);
}
