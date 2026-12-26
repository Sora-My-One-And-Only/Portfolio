import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked } from '../stage/egg';
import { between, type Bits, type Screen } from './bits';
import { EASE } from './pair-curtain';
import type { Dolls, Figure } from './pair-dolls';
import { crestAt, driftOf, onScreen, SIDES } from './pair-ground';
import type { Moment } from './runner';

/**
 * お礼の章：表紙で出会った 2 匹が、離れていたハートの片方ずつを、両側から押してきて、縫い合わさったハートの下に並んで座る。
 * 幕のうしろの絵を最後まで見た人には、絵の真ん中にいた子も、2 匹の間に顔を出す。押すと、抱き合って、小さなハートがこぼれる
 */

/** 抱き合っている秒数・子が顔を出すまで */
const HUGS = 2.8, WAITS = 0.55;

export function familyAct(bits: Bits, dolls: Dolls) {
  const hits = poked('family', 'hug', 'hop');
  let sat = -1e6, together = false, hugged = -1e6, child = -1e6;
  let pin: readonly [number, number] | null = null;
  return {
    pin: () => pin,
    step(now: number, moment: Moment, { wide, high }: Screen): Figure[] {
      const { aspect } = moment, { join } = driftOf(moment), presses = hits();
      pin = null;
      if (join <= 0 || !dolls.met()) { together = false; return []; }
      // ハートと同じだけ離れた所から、一緒に来る。大きさも、ハートに合わせる
      const heart = Math.min(0.62, aspect * 0.62), m = heart * 0.70, gap = (1 - join) * (aspect + 0.6), near = join > 0.985;
      if (near && !together) { together = true; sat = now; child = dolls.seen() ? now + (calm ? 0 : WAITS) : 1e9; if (!calm) soundFX.playEgg('hop', { level: 0.6 }); }
      if (!near) together = false;
      if (presses && together) {
        hugged = now;
        soundFX.playEgg('hug');
        if (!calm) for (let i = 0; i < 9; i++) {
          const [x, y] = onScreen(between(-0.42, 0.42) * heart, crestAt(0, 4, 1, moment) + between(0.5, 0.95) * m, aspect);
          bits.add({ cell: 'heart', x: x * wide, y: (1 - y) * high, size: between(0.6, 1.25) * m / 2 * high, turn: between(-0.3, 0.3), vx: between(-0.35, 0.35), vy: between(1.0, 1.9), drag: 1.5, fall: 0.5, sway: 0.12, beat: 2.6, spin: between(-0.4, 0.4), life: between(1.7, 2.7), wait: i * 0.05 }, now);
        }
      }
      const hugs = now - hugged < HUGS, over = isPointed('family'), figures: Figure[] = [];
      const stand = (cell: string, x: number, y: number, { turn = 0, squash = 1, shadow = true, den }: { turn?: number; squash?: number; shadow?: boolean; den?: Figure['den'] } = {}) => {
        const [px, py] = onScreen(x, y, aspect), pose = { cell, size: m / 2, turn, squash: [2 - squash, squash] as const };
        if (shadow) figures.push({ sprite: { ...pose, at: [px + 0.007 / aspect, py - 0.009], alpha: 0.24, tint: [0.12, 0.04, 0.02] } });
        figures.push({ sprite: { ...pose, at: [px, py] }, den });
      };
      const breath = (k: number) => (calm ? 0 : 0.010 * Math.sin(now * 2 + k * 1.7)), pop = (since: number, force: number) => (calm || since < 0 || since > 1.6 ? 0 : force * Math.exp(-since * 6) * Math.cos(since * 17));

      // 子は、2 匹の間の、丘のうしろから
      if (together && now >= child) {
        const t = calm ? 1 : Math.min(1, (now - child) / 0.5), seat = crestAt(0, 4, 1, moment) - 0.09 * m, behind = t < 0.55;
        stand(`child-${hugs || over || t < 1 || now - child < 1.5 ? 'cheer' : 'sit'}`, 0, seat - (1 - EASE.smooth(t)) * 0.8 * m + Math.sin(Math.PI * t) * 0.22 * m, { squash: 1 + breath(2) - pop(now - child - 0.5, 0.12) - pop(now - hugged, 0.08), shadow: !behind, den: behind ? [4, 1] : undefined });
      }
      SIDES.forEach((side, k) => {
        const step = calm ? 0 : Math.abs(Math.sin(gap * 7.5)), x = side * (gap + (hugs ? (now < child ? 0.29 : 0.37) : 0.43) * heart), seat = crestAt(x, 4, side, moment) - 0.012;
        const cell = !together ? (step > 0.35 ? 'jump' : 'stand') : hugs ? 'hug' : 'sit';
        stand(`${k ? 'b' : 'a'}-${cell}`, x, seat + (together ? 0 : step * 0.16 * m), { turn: together && over && !hugs && !calm ? side * 0.05 * Math.sin(now * 6) : 0, squash: 1 + breath(k) - pop(now - sat, 0.12) - pop(now - hugged, 0.09) });
      });
      if (together) pin = onScreen(0, crestAt(0, 4, 1, moment) + 0.36 * m, aspect);
      if (hugs || over || now - sat < 2.4 || !together) keepDrawing();
      return figures;
    },
  };
}
