import { Color, Euler, Group, InstancedMesh, Matrix4, Mesh, Quaternion, Vector3 } from 'three';
import { deck, type Egg as EggName, onTouch, say } from '../../zelda/deck';
import type { Board, Sheet } from '../sheet';
import { campfire, signpost } from './camp';
import { boulder, chest, dragon } from './eggs-far';
import { cooking, type Act, type Egg, pebble } from './eggs-near';
import { part, rock } from '../forge';
import type { Hare } from './hare';
import { beam, plates } from './iron';
import { clamp, dice, height, PLACE, ramp, WATER } from './land';
import { light, toon } from './look';
import type { Places, Spots } from '../marks';
import { facing, seat } from './route';
import { pillar, powerOf, towers, wall } from './ruins';
import { puffs } from './treats';

const STONE_PAINT = 'base *= 0.92 + 0.16 * smoothstep(-0.4, 0.8, n.y); base = mix(base, vec3(0.26, 0.34, 0.10), smoothstep(0.72, 0.9, n.y) * 0.55);';
/** 崖の縁・水ぎわ・丘に転がる、角の立った石 */
function rocks() {
  const spots: [number, number, number][] = [];
  for (let i = 0; i < 46; i++) { const x = -26 + dice(i, 1, 51) * 68, edge = -17 + Math.min(130, 0.012 * (x - 8) ** 2); spots.push([x, edge + 0.6 - dice(i, 2, 51) * 7, 0.35 + dice(i, 3, 51) ** 2 * 2.6]); }
  for (let i = 0; i < 30; i++) { const a = dice(i, 4, 51) * 6.283; spots.push([PLACE.pond[0] + Math.cos(a) * 60, PLACE.pond[1] + Math.sin(a) * 41, 0.3 + dice(i, 5, 51) ** 2 * 1.6]); }
  for (let i = 0; i < 30; i++) spots.push([-160 + dice(i, 6, 51) * 320, -120 - dice(i, 7, 51) * 800, 0.4 + dice(i, 8, 51) ** 3 * 3.4]);
  const all = new InstancedMesh(part(rock(3, 2, 0.72, 0.30), '#ffffff'), toon({ flat: true, soft: 0.14, paint: STONE_PAINT }), spots.length), [m, q, e, c] = [new Matrix4(), new Quaternion(), new Euler(), new Color()];
  spots.forEach(([x, z, s], i) => { all.setMatrixAt(i, m.compose(new Vector3(x, height(x, z) + s * 0.12, z), q.setFromEuler(e.set(dice(i, 9, 51) - 0.5, dice(i, 10, 51) * 6.283, dice(i, 11, 51) - 0.5)), new Vector3(s, s * (0.8 + dice(i, 12, 51) * 0.5), s))); all.setColorAt(i, c.set('#a4937c').lerp(new Color('#7d7466'), dice(i, 13, 51))); });
  all.layers.enable(1); all.computeBoundingSphere();
  return all;
}

/** 表紙から見える、章の場所。名前の線が立つ高さ（地面から m） */
export const PLACES: Places = Object.fromEntries(Object.entries({ about: [PLACE.fork, 3], works: [PLACE.pond, 3], analysis: [PLACE.hill, 7], contact: [PLACE.tower, 62] } as const).map(([id, [[x, z], up]]) => [id, { at: new Vector3(x, height(x, z) + up, z), stop: 0 }]));
export interface Tick { p: number; dt: number; time: number; main: boolean; calm: boolean; /** 縦長の画面。札・鉄の板・壁は、画面の部品のほうだけを出す */ slim: boolean }

/** 章ごとの場所にあるもの（道しるべ・鍋・鉄の板・石の壁・塔・たき火）を並べて、毎コマ動かす */
export function things(me: Hare, splash: (x: number, z: number) => void) {
  const all = new Group(), camp = campfire(true), night = campfire(false), post = signpost(seat(1, 2.2, 5.1), facing(1, 17)), ray = beam();
  camp.all.position.copy(seat(1, -0.35, 6.9)); night.all.position.copy(seat(5, 1.7, 7.7));
  const iron = plates(5, seat(2, 2.35, 9.0, 0.10), facing(2, 5), splash), tower = towers(new Vector3(PLACE.tower[0], height(...PLACE.tower) - 0.6, PLACE.tower[1]), [[-430, -1010], [330, -930], [-640, -1520], [760, -1480]]);
  const slate = wall(seat(3, 0.95, 9.4), facing(3, 3)), perch = new Mesh(part(rock(12, 2, 0.34, 0.2), '#a4937c'), toon({ flat: true, soft: 0.14, paint: STONE_PAINT }));
  perch.position.copy(seat(2, 1.7, 7.9)).y = WATER - 0.10; perch.scale.set(1.5, 1.2, 1.35); perch.layers.enable(1);
  const lights = [PLACE.fork, PLACE.pond, PLACE.hill].map(([x, z]) => { const one = pillar(90, 1.1); one.position.set(x, Math.max(WATER, height(x, z)) - 1, z); return one; });
  all.add(rocks(), camp.all, night.all, post.all, iron.all, ray.mesh, tower.all, slate.all, perch, ...lights);

  const puff = puffs(), eggs: Record<EggName, Egg> = { pebble: pebble(puff), pot: cooking(camp.all, seat(1, -1.75, 7.5), puff), chest: chest(me, puff, splash), boulder: boulder(me, puff), dragon: dragon(puff) };
  all.add(puff.mesh, ...Object.values(eggs).map(egg => egg.all));
  const deaf = onTouch((name, event) => eggs[name][event]());
  let act: Act | null = null;
  const [hand, grip] = [new Vector3(), new Vector3()], pull = { at: 0 }, spots: Spots = {};
  const gone = () => [[0, -99, 0], [1, -99, 0], [0, -98, 0]] as Board, sheets: Record<string, Sheet> = { wall: slate.sheet, ...Object.fromEntries(post.boards.map((one, i) => [`board-${i}`, one.sheet])), ...Object.fromEntries(iron.sheets.map((one, i) => [`plate-${i}`, () => (Math.abs(i - deck.at) < 0.97 ? (one as () => Board)() : gone())])) };
  const ease = (now: number, to: number, dt: number, speed: number, calm: boolean) => (calm ? to : now + (to - now) * (1 - Math.exp(-dt * speed)));
  return {
    all, sheets, spots, stop: deaf, act: () => act,
    tick({ p, dt, time, main, calm, slim }: Tick) {
      post.all.visible = iron.all.visible = slate.all.visible = !slim;
      const at = Math.round(p); if (main && Math.abs(p - at) < 0.06) deck.seen.add(at);
      post.tick(dt, deck.board);
      // 磁力を使っている間は、鉄のほかの色が沈む
      pull.at = ease(pull.at, main && Math.abs(p - 2) < 0.16 ? 1 : 0, dt, 4.2, calm); light.pull.value = pull.at;
      iron.tick(deck.at, ramp(0, 1, pull.at), time);
      me.all.updateMatrixWorld(true); me.hand.localToWorld(hand.set(0, -0.26, 0)); grip.copy(iron.all.position); grip.y -= 1.35;
      grip.x += Math.sin(time * 0.9) * 0.05; ray.set(hand, grip, (slim ? 0 : 1) * pull.at * clamp(1 - Math.abs(deck.at - Math.round(deck.at)) * 0.8) * (act?.pose?.raise ? 1 - act.pose.raise : 1), 1.5);
      // 塔：着いただけでは橙のまま。連絡先のボタンに触れると、足もとから青くなる。最後の夜は、灯ったままで見える
      const lit = deck.tower || p > 4.4 ? 1.02 : 0; tower.lit.value += clamp(lit - tower.lit.value, -dt * 0.9, dt * 0.62) * (calm ? 99 : 1); tower.lit.value = clamp(tower.lit.value, 0, 1.02);
      tower.ray.value = ease(tower.ray.value, tower.lit.value > 1 ? (p > 4.4 ? 0.35 : 0.9) : 0, dt, 3, calm); tower.distant.value = ease(tower.distant.value, p > 4.4 ? 1 : 0, dt, 1, calm);
      slate.lit.value = ease(slate.lit.value, Math.abs(p - 3) < 0.3 ? 1.02 : 0, dt, 1.5, calm);
      const dark = ramp(4.5, 4.8, p); lights.forEach((one, i) => { powerOf(one).value = dark * (deck.seen.has(i + 1) ? 0.9 : 0.12) * (0.9 + 0.1 * Math.sin(time * 1.3 + i)); });
      const [near, spot] = p > 3 ? [night, 1] : [camp, 0]; light.fire.value.set(near.all.position.x, near.all.position.y + 0.55, near.all.position.z, (spot ? 2.4 * dark : 0.35 * ramp(0.7, 0.95, p) * ramp(1.6, 1.1, p)) * (0.94 + 0.06 * Math.sin(time * 5.1) * Math.sin(time * 3.3)));
      night.all.visible = p > 4.5;
      // 彩蛋：いまの章のものだけを押せるようにし、うさぎに付ける動きを受け取る
      act = null; for (const [name, egg] of Object.entries(eggs)) { const near = Math.abs(p - egg.stop) < 0.05, move = egg.tick(dt, calm ? 0 : time, main && near, calm); spots[name] = main && near ? egg : null; if (move && near) act = move; }
      if (main && Math.abs(p - at) > 0.12) say(null);
      puff.tick(dt);
    },
  };
}
