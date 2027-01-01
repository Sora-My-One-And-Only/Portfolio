import { type BufferGeometry, Group, Mesh, Vector3 } from 'three';
import { say } from '../../zelda/deck';
import { hop, reel } from '../reel';
import { hare, type Pose, still } from './hare';
import { clamp, height, mix, PEBBLE, ramp } from './land';
import type { Pieces } from './pieces';
import { facing } from './route';
import { wild } from './stone';
import { mystery, type Puffs, treat } from './treats';

/** 彩蛋が、うさぎに付ける動き。渡さなかったものは、いつもの姿勢のまま */
export interface Act { pose?: Partial<Pose>; move?: Vector3; face?: number; /** カメラを見上げさせる角度 */ tilt?: number }
/** 彩蛋 1 つ：press で始まり、tick が時刻を進める。look は、指されたとき（少しだけ動いて、押せそうだと分かる） */
export interface Egg { all: Group; at: Vector3; r: number; /** 章の番号 */ stop: number; press(): void; look(): void; tick(dt: number, time: number, here: boolean, calm: boolean): Act | null }

/** 崖の上の、ずれている小石。どかすと、葉っぱのお面の、小さなうさぎが飛び出す */
export function pebble(puff: Puffs, shape: BufferGeometry, kit: Pieces): Egg {
  const all = new Group(), stone = new Mesh(shape, wild({ size: 1.9, own: true })), kid = hare(kit, 0.5), mask = treat(kit, 'mask'), tape = reel(4.6, 1.5), [x, z] = PEBBLE, at = new Vector3(x, height(x, z), z), home = at.clone();
  stone.scale.setScalar(0.27); stone.layers.enable(1); mask.position.z = -0.27; kid.head.add(mask); kid.all.visible = false; all.add(stone, kid.all);
  let [nudge, puffed] = [0, 0];
  return {
    all, at: at.clone().setY(at.y + 0.18), r: 0.42, stop: 0,
    press() { if (tape.start()) puffed = 0; }, look() { if (!tape.on) nudge = 1; },
    tick(dt, time, here, calm) {
      const t = tape.go(dt, calm); nudge = Math.max(0, nudge - dt * 1.6);
      const away = t < 0 ? 0 : ramp(0, 0.42, t) * (1 - ramp(3.7, 4.4, t)), up = t < 0 ? 0 : ramp(0.26, 0.5, t) * (1 - ramp(3.3, 3.5, t));
      stone.position.set(home.x - away * 0.72, home.y + 0.10 + hop(t, 0, 0.42) * 0.10, home.z + away * 0.10); stone.rotation.set(0.1, 0.7, 0.16 + away * 2.6 + Math.sin(time * 26) * 0.10 * nudge);
      kid.all.visible = up > 0.01;
      if (kid.all.visible) {
        const spin = calm ? 0 : (1 - ramp(0.5, 1.5, t)) * 9.4; kid.all.position.set(home.x, home.y - 0.42 * (1 - up) + 0.20 * (hop(t, 0.5, 1.0) + hop(t, 1.9, 2.25) + hop(t, 2.3, 2.65)), home.z);
        kid.all.rotation.y = Math.PI + facing(0) + spin; kid.all.scale.setScalar(0.5 * (0.6 + 0.4 * up)); kid.pose({ ...still(), raise: ramp(1.6, 1.9, t) * (1 - ramp(2.7, 3, t)), look: 0.2 * Math.sin(time * 3) }, time, [0.8, 0.4]);
      }
      if (t > 0.3 && puffed < 1) { puffed = 1; puff.burst(at, ['#86b84c', '#b5cf62', '#5f8f3c'], 12, { up: 1.8 }); if (here) say({ egg: 'pebble', word: 'found' }); }
      if (t > 3.3 && puffed < 2) { puffed = 2; puff.burst(at.clone().setY(at.y + 0.3), ['#86b84c', '#d8e59a', '#5f8f3c'], 16, { up: 1.6 }); say(null); }
      return null;
    },
  };
}

/** たき火の鍋。にんじん・きのこ・りんごが飛びこんで、何だか分からない料理ができる。食べたうさぎは、しばらく起き上がらない */
export function cooking(pot: Group, seatOf: Vector3, puff: Puffs, kit: Pieces): Egg {
  const all = new Group(), tape = reel(8.2, 3.0), items = (['carrot', 'mushroom', 'apple'] as const).map(name => treat(kit, name)), dish = mystery(kit), mid = pot.position.clone(), brim = mid.clone().setY(mid.y + 0.80), mouth = seatOf.clone().setY(seatOf.y + 0.62);
  items.forEach(one => { one.scale.setScalar(0.52); one.visible = false; one.layers.enable(1); all.add(one); }); dish.all.visible = false; all.add(dish.all);
  let [nudge, beat, times] = [0, 0, 0];
  return {
    all, at: mid.clone().setY(mid.y + 0.5), r: 0.72, stop: 1,
    press() { if (tape.start()) { beat = 0; times++; } }, look() { if (!tape.on) nudge = 1; },
    tick(dt, time, here, calm) {
      const t = tape.go(dt, calm); nudge = Math.max(0, nudge - dt * 1.4);
      const boil = t < 0 ? 0 : ramp(0.7, 1.0, t) * (1 - ramp(2.2, 2.4, t)); pot.rotation.z = Math.sin(time * 24) * 0.035 * nudge + Math.sin(time * 15) * 0.05 * boil; pot.scale.y = 1 + 0.06 * Math.abs(Math.sin(time * 7.5)) * boil;
      if (t < 0) { if (beat) { items.forEach(one => { one.visible = false; }); dish.all.visible = false; beat = 0; } return null; }
      items.forEach((one, i) => {
        const a = i * 0.24, k = clamp((t - a) / 0.62); one.visible = k > 0 && k < 1 && !calm;
        one.position.set(mix(seatOf.x + 0.55 - i * 0.25, brim.x, k), mix(seatOf.y + 0.3, brim.y - 0.1, k) + Math.sin(k * Math.PI) * 1.15, mix(seatOf.z + 0.5, brim.z, k)); one.rotation.set(k * 5 + i, i, k * 4);
        if (k >= 1 && beat === i) { beat++; puff.burst(brim, ['#c9924e', '#e4c48c'], 6, { speed: 0.6, up: 1.4, big: 0.06, long: 0.6 }); }
      });
      const rise = ramp(2.25, 2.6, t), eat = ramp(3.7, 4.25, t); dish.all.visible = rise > 0 && eat < 1; dish.tick(calm ? 0 : time);
      dish.all.position.lerpVectors(brim, mouth, eat); dish.all.position.y += rise * 0.55 * (1 - eat) + Math.sin(eat * Math.PI) * 0.35 + 0.02 * Math.sin(time * 3); dish.all.rotation.y = time * 0.9; dish.all.scale.setScalar((0.3 + 0.7 * rise) * (1 - 0.55 * eat));
      if (t > 2.3 && beat < 4) { beat = 4; puff.burst(brim, ['#f4ead2', '#e0d4f0', '#c9b6d8'], 14, { up: 1.7 }); if (here) say({ egg: 'pot', word: String((times - 1) % 3) }); }
      if (t > 4.7 && beat < 5) { beat = 5; puff.burst(mouth, ['#6b5a78', '#8a7a94', '#4d4458'], 16, { speed: 0.7, up: 1.3, big: 0.13, fall: -0.4 }); say(null); }
      return { pose: { drop: ramp(4.7, 5.15, t) * (1 - ramp(7.3, 8, t)), look: 0.1, up: 0.1 + 0.25 * rise * (1 - eat), sit: 1 - 0.6 * ramp(4.7, 5.15, t) * (1 - ramp(7.3, 8, t)) } };
    },
  };
}
