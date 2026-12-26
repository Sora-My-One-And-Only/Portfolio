import { type Group, Vector3 } from 'three';
import { type Egg, onTouch, say } from '../../dive/deck';
import type { Spots } from '../marks';
import { ramp } from '../maths';
import { hop, reel } from '../reel';
import type { call } from './call';
import type { dawn } from './dawn';
import type { orbit } from './orbit';
import type { Stance } from './soldier';
import type { Frame } from './view';

interface Cast { calm: boolean; space: ReturnType<typeof orbit>; poster: Awaited<ReturnType<typeof call>>; sunrise: ReturnType<typeof dawn>; pilot: Group; thud: () => void }

/** 場面に隠した 4 つの出来事：窓のうさぎ・遠くの船・指さす兵士・丘の旗 */
export function eggs({ calm, space, poster, sunrise, pilot, thud }: Cast) {
  const reels: Record<Egg, ReturnType<typeof reel>> = { pilot: reel(4.2, 2.2), ship: reel(5.6, 1.2), rabbit: reel(8.2, 6.2), flag: reel(7, 3) }, near: Record<Egg, number> = { pilot: 0, ship: 0, rabbit: 0, flag: 0 }, t: Record<Egg, number> = { pilot: -1, ship: -1, rabbit: -1, flag: -1 };
  const act = { look: 0, crush: 0, away: false, salute: 0, red: 0, slide: 0, crate: 1, spin: 0 }, spot = Object.fromEntries((['pilot', 'ship', 'rabbit', 'flag'] as Egg[]).map(egg => [egg, { at: new Vector3(), r: 1 }])) as Record<Egg, { at: Vector3; r: number }>;
  let [last, fallen, slim] = [-1, false, false];
  const drop = onTouch((egg, event) => {
    near[egg] = 1; if (event === 'look') return;
    if (!reels[egg].start()) return; if (egg === 'ship') space.shoot(); if (egg === 'flag') sunrise.cheer(); if (egg === 'rabbit') fallen = false;
  });
  return {
    call: act, get flag() { return t.flag; }, near: (egg: Egg) => near[egg],
    /** 窓のうさぎ：指すとこちらを向き、押すと、窓をたたいて敬礼する */
    pilot(stance: Stance, time: number) { const go = t.pilot, on = go < 0 ? 0 : 1; stance.turn = (1 - near.pilot) * 0.42 * Math.sin(time * 0.55) * (1 - on); stance.nod = 0.2 * near.pilot + (go < 0 ? 0 : 0.7 * (hop(go, 0.1, 0.3) + hop(go, 0.34, 0.54) + hop(go, 0.58, 0.78))); stance.salute = go < 0 ? 0 : ramp(0.95, 1.3, go) * (1 - ramp(3.4, 3.9, go)); stance.hop = go < 0 ? 0 : 0.10 * (hop(go, 0.1, 0.3) + hop(go, 0.34, 0.54) + hop(go, 0.58, 0.78)); },
    tick(dt: number, frame: Frame, p: number, main: boolean) {
      slim = frame.slim; const stop = Math.round(p); if (stop !== last) { last = stop; say(null); }
      for (const egg of Object.keys(reels) as Egg[]) { const was = t[egg]; t[egg] = reels[egg].go(dt, calm); near[egg] = Math.max(0, near[egg] - dt * 0.7); if (was >= 0 && t[egg] < 0) say(null); }
      const say1 = (egg: Egg, from: number, to: number) => { if (t[egg] >= from && t[egg] < to) say({ egg, word: egg }); else if (t[egg] >= to) say(null); };
      if (main) { say1('pilot', 1.1, 3.9); say1('ship', 0.4, 4.6); say1('rabbit', 5.4, 8); say1('flag', 1.6, 6.4); }
      // 兵士：敬礼 → 赤い光 → 真上から補給のポッドが落ちて、ぺしゃんこ → 新しい兵士が横から来て、また指をさす
      const r = t.rabbit; act.look = near.rabbit;
      act.salute = r < 0 ? 0 : ramp(0.0, 0.25, r) * (1 - ramp(2.2, 2.3, r)); act.red = r < 0 ? 0 : ramp(0.5, 0.75, r) * (1 - ramp(1.95, 2.2, r)); act.crush = r < 0 || r >= 4.2 ? 0 : ramp(1.90, 1.98, r); act.away = r > 2.02 && r < 4.2; act.crate = r < 1.84 || r > 4.3 ? 1 : r < 1.97 ? 1 - ((r - 1.84) / 0.13) : ramp(3.55, 4.25, r); act.spin = r < 1.97 ? 1 : Math.exp(-(r - 1.97) * 1.9); act.slide = r < 4.2 ? 0 : 1 - ramp(4.2, 5.2, r);
      if (r >= 1.96 && !fallen) { fallen = true; if (!calm) thud(); }
    },
    /** 押せる場所。near は、いちばん近い章 */
    spots(stop: number): Spots {
      if (stop === 0) { pilot.getWorldPosition(spot.pilot.at); spot.pilot.at.z += 0.6; spot.pilot.r = slim ? 0.55 : 0.78; spot.ship.at.copy(space.fleet[0].position); spot.ship.r = slim ? 1.1 : 1.7; }
      if (stop === 4) { spot.rabbit.at.copy(poster.hold.position); spot.rabbit.at.y += slim ? 4.0 : 5.5; spot.rabbit.r = slim ? 1.6 : 2.2; }
      if (stop === 5) { sunrise.staff.getWorldPosition(spot.flag.at); spot.flag.at.x += slim ? 1.2 : 1.7; spot.flag.at.y += slim ? 3.2 : 4.6; spot.flag.r = slim ? 1.1 : 1.4; }
      return { pilot: stop === 0 ? spot.pilot : null, ship: stop === 0 ? spot.ship : null, rabbit: stop === 4 ? spot.rabbit : null, flag: stop === 5 ? spot.flag : null };
    },
    stop() { drop(); say(null); },
  };
}
