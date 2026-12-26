import { Vector3 } from 'three';
import { type Egg, onTouch, say } from '../../arc/deck';
import type { Spots } from '../marks';
import { ramp } from '../maths';
import { reel } from '../reel';

const ALL: Egg[] = ['hands', 'duck', 'eye', 'flute'];
/** ひとことを出している間（秒） */
const WORDS: Record<Egg, [number, number]> = { hands: [0.35, 3.9], duck: [0.3, 3.3], eye: [1.3, 8.6], flute: [0.8, 7.2] }, HOME: Record<Egg, number> = { hands: 0, duck: 2, eye: 4, flute: 5 };

/** 場面に隠した 4 つの出来事：手を上げる 3 羽・ゴムのアヒル・遠くの機械の目・笛 */
export function eggs(calm: boolean) {
  const reels = { hands: reel(4.4, 1.6), duck: reel(3.5, 1.2), eye: reel(9.2, 4.2), flute: reel(8.2, 3) }, near: Record<Egg, number> = { hands: 0, duck: 0, eye: 0, flute: 0 }, t: Record<Egg, number> = { hands: -1, duck: -1, eye: -1, flute: -1 }, spot = Object.fromEntries(ALL.map(egg => [egg, { at: new Vector3(), r: 1 }])) as Record<Egg, { at: Vector3; r: number }>;
  let last = -1;
  const drop = onTouch((egg, event) => { near[egg] = 1; if (event === 'press') reels[egg].start(); });
  const between = (at: number, a: number, b: number, c: number, d: number) => (at < 0 ? 0 : ramp(a, b, at) * (1 - ramp(c, d, at)));
  return {
    near, t, spot,
    /** 3 羽の手。前の 1 羽から、少しずつ遅れて上がる */
    hands: () => [0, 1, 2].map(i => between(t.hands, 0.02 + i * 0.16, 0.24 + i * 0.16, 3.6 + i * 0.12, 4.0 + i * 0.12)),
    /** 機械の灯り：青（0）→ 黄（1）→ 赤（2）→ また青へ */
    alarm: () => (t.eye < 0 ? 0 : ramp(0.10, 0.55, t.eye) * (1 - ramp(6.6, 7.4, t.eye)) + ramp(1.7, 2.1, t.eye) * (1 - ramp(5.6, 6.2, t.eye))),
    aim: () => between(t.eye, 0.35, 1.6, 6.2, 8.4), hide: () => between(t.eye, 0.85, 1.05, 7.7, 8.1), play: () => between(t.flute, 0.25, 0.8, 7.0, 7.8),
    tick(dt: number, p: number, main: boolean) {
      const stop = Math.round(p); if (stop !== last) { last = stop; say(null); }
      for (const egg of ALL) {
        const was = t[egg]; t[egg] = reels[egg].go(dt, calm); near[egg] = Math.max(0, near[egg] - dt * 0.8);
        if (!main) continue; const [a, b] = WORDS[egg], hush = egg === 'eye' && t.eye > 4.6; if (t[egg] >= a && t[egg] < b && !(hush && t.eye < 6.5)) say({ egg, word: hush ? 'gone' : egg }); else if (t[egg] >= b || hush || (was >= 0 && t[egg] < 0)) say(null);
      }
    },
    spots: (stop: number): Spots => Object.fromEntries(ALL.map(egg => [egg, stop === HOME[egg] ? spot[egg] : null])),
    stop() { drop(); say(null); },
  };
}
