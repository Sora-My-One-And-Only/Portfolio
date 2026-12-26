import { Vector3 } from 'three';
import { type Egg, onTouch, say } from '../../scarlet/link';
import type { ScarletWord } from '../../../content/world-words/scarlet';
import { mix, ramp } from '../maths';
import { reel } from '../reel';

const ALL: Egg[] = ['cone', 'pot', 'talk', 'gift'];
/** いつ、どのひとことを出すか（秒） */
const LINES: Record<Egg, [number, number, ScarletWord][]> = { cone: [[2.7, 5.4, 'cone']], pot: [[0.35, 3.0, 'pot'], [5.6, 8.2, 'potAgain']], talk: [[0.4, 3.3, 'ask'], [3.8, 6.9, 'answer']], gift: [[1.0, 5.0, 'gift']] };

/** 場面に隠した 4 つの出来事：霧の中のコーン・歩く植木鉢・声を出さないおしゃべり・贈り物の箱 */
export function eggs(calm: boolean) {
  const reels = { cone: reel(5.6, 3), pot: reel(8.4, 1.2), talk: reel(7.2, 1.4), gift: reel(6.4, 2) }, near: Record<Egg, number> = { cone: 0, pot: 0, talk: 0, gift: 0 }, t: Record<Egg, number> = { cone: -1, pot: -1, talk: -1, gift: -1 }, spot = Object.fromEntries(ALL.map(egg => [egg, { at: new Vector3(), r: 0.2 }])) as Record<Egg, { at: Vector3; r: number }>;
  /** worn：いま、仲間の頭の上にあるか。walk：植木鉢が歩いた長さ */
  let [last, worn, walk] = [-1, false, 0]; const flying = () => t.cone >= 0 && t.cone < 2.7;
  const drop = onTouch((egg, event) => { near[egg] = 1; if (event !== 'press') return; if (egg === 'cone' && t.cone < 0) worn = !worn; reels[egg].start(); }), between = (at: number, a: number, b: number, c: number, d: number) => (at < 0 ? 0 : ramp(a, b, at) * (1 - ramp(c, d, at)));
  return {
    near, t, spot,
    /** コーンの道のり（0 は地面、1 は仲間の頭の上）と、浮かせている強さ */
    hold: () => { const k = t.cone < 0 ? 1 : ramp(0.15, 2.6, t.cone); return worn ? k : 1 - k; }, busy: () => (flying() ? between(t.cone, 0, 0.4, 2.3, 2.7) : 0),
    hide: () => between(t.pot, 0, 0.18, 5.0, 5.6), walk: () => walk,
    ask: () => between(t.talk, 0.1, 0.8, 3.2, 4.0), answer: () => between(t.talk, 3.5, 4.2, 6.6, 7.2), wave: () => (t.talk < 0 ? 0 : t.talk < 3.5 ? ramp(0.2, 2.2, t.talk) : ramp(3.6, 5.6, t.talk)),
    open: () => between(t.gift, 0.2, 1.0, 5.4, 6.3),
    tick(dt: number, p: number, main: boolean) {
      const stop = Math.round(p); if (stop !== last) { last = stop; say(null); }
      for (const egg of ALL) {
        const was = t[egg]; t[egg] = reels[egg].go(dt, calm); near[egg] = Math.max(0, near[egg] - dt * 0.8); if (!main || (was < 0 && t[egg] < 0)) continue;
        const now = LINES[egg].find(([a, b]) => t[egg] >= a && t[egg] < b); if (now) { if (egg !== 'cone' || worn) say({ egg, word: now[2] }); } else if (was >= 0) say(null);
      }
      // ふりをしている間は動かず、終わると、あわてて走っていく
      if (!calm) walk += dt * mix(0.16, 0, this.hide()) + (t.pot > 5.6 ? dt * 0.50 : 0);
    },
    stop() { drop(); say(null); },
  };
}
