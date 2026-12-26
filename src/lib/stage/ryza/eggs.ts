import { Vector3 } from 'three';
import type { RyzaWord } from '../../../content/world-words/ryza';
import { type Egg, onTouch, say } from '../../ryza/link';
import { reel } from '../reel';

const ALL: Egg[] = ['pot', 'burr', 'barrel', 'jelly'];
/** いつ、どのひとことを出すか（秒） */
const LINES: Record<Egg, [number, number, RyzaWord]> = { pot: [2.7, 5.9, 'made'], burr: [2.0, 4.8, 'prick'], barrel: [1.0, 4.0, 'barrel'], jelly: [2.0, 5.4, 'jelly'] };

/** 場面に隠した 4 つの出来事：調合の失敗・とげとげの実・戸口の樽・分かれるゼリー */
export function eggs(calm: boolean) {
  const reels = { pot: reel(7.4, 3.6), burr: reel(5.6, 1.9), barrel: reel(5.4, 1.6), jelly: reel(7.4, 2.6) }, near: Record<Egg, number> = { pot: 0, burr: 0, barrel: 0, jelly: 0 }, t: Record<Egg, number> = { pot: -1, burr: -1, barrel: -1, jelly: -1 }, spot = Object.fromEntries(ALL.map(egg => [egg, { at: new Vector3(), r: 0.2 }])) as Record<Egg, { at: Vector3; r: number }>;
  let last = -1;
  const drop = onTouch((egg, event) => { near[egg] = 1; if (event === 'press') reels[egg].start(); });
  return {
    near, t, spot,
    tick(dt: number, p: number, main: boolean) {
      const stop = Math.round(p); if (stop !== last) { last = stop; say(null); }
      for (const egg of ALL) {
        const was = t[egg]; t[egg] = reels[egg].go(dt, calm); near[egg] = Math.max(0, near[egg] - dt * 0.8); if (!main || (was < 0 && t[egg] < 0)) continue;
        const [a, b, word] = LINES[egg]; if (t[egg] >= a && t[egg] < b) say({ egg, word }); else if (was >= a) say(null);
      }
    },
    stop() { drop(); say(null); },
  };
}
