import { BoxGeometry, Group, PlaneGeometry, Vector3 } from 'three';
import { part, weld } from '../forge';
import { clamp, mix } from '../maths';
import type { Body } from './crew';
import { air, solid, tone, water } from './paint';
import type { convertible } from './rides';
import { type Cue, ease, lake, palm, type Panel, type Rest, type Shot, skyline, studio } from './studio';

const HALF = Math.PI / 2, SPEED = 8.5;
const FRONT: Shot = { eye: [5.4, 2.05, 5.6], at: [0.28, 1.08, 0.02], wide: 2.30, high: 1.42 }, REAR: Shot = { eye: [-6.6, 2.75, -0.95], at: [0, 1.62, -0.95], wide: 1.9, high: 2.35 };

/** 海の上の道を走る、屋根を開けた車。お礼の章では、うしろから見送る */
export async function drive(rest: Rest, car: Awaited<ReturnType<typeof convertible>>, pal: Body, lady: Body): Promise<Panel & { honk(k: number): void; hood: Vector3 }> {
  const set = studio({ sun: [0.30, 0.13, 0.085], key: [0.10, 0.60, 0.80], back: [-0.75, 0.32, -0.55] }), rig = new Group(), { scene } = set;
  for (const [one, z] of [[pal, -0.36], [lady, 0.36]] as const) { one.root.scale.setScalar(0.62); one.root.position.set(-0.36, 1.66, z); one.root.rotation.y = HALF; rig.add(one.root); }
  rig.add(car.all); scene.add(rig, lake(water({ run: 1.5 }), -1.1)); await rest();
  const road = solid(part(new PlaneGeometry(420, 7.4), '#75609c', { at: [0, 0, -1.55], turn: [-HALF, 0, 0] }), tone('ROAD'), false), kerbs = solid(weld([2.45, -5.45].map(z => part(new BoxGeometry(420, 0.26, 0.40), '#ffe3c8', { at: [0, 0.02, z] }))), tone('MATTE')), strip = solid(part(new BoxGeometry(420, 1.0, 5.4), '#59b98a', { at: [0, -0.52, -8.3] }), tone('MATTE'), false);
  const posts = solid(weld(Array.from({ length: 60 }, (_, i) => part(new BoxGeometry(0.16, 0.50, 0.16), '#ff8fb0', { at: [(i - 30) * 3.2, 0.40, -5.45] }))), tone('MATTE')), beam = solid(part(new BoxGeometry(420, 0.10, 0.10), '#fff3e2', { at: [0, 0.70, -5.45] }), tone('MATTE'));
  const [left, right] = [new Group(), new Group()], trees = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const one = palm(i % 3 + 1, { tall: 4.6 + (i % 3) * 0.7, lean: 0.5 + (i % 2) * 0.5 }); one.all.position.set((i - 2) * 9, 0, -7.6 - (i % 2) * 1.4); left.add(one.all); return one; }), others = [0, 1, 2, 3, 4, 5].map(i => { const one = palm(i % 3 + 4, { tall: 5 + (i % 2) * 0.8, lean: -0.5 }); one.all.position.set((i - 0.4) * 11, -0.6, 4.6); right.add(one.all); return one; });
  const shadow = solid(part(new PlaneGeometry(4.5, 1.95), '#46326e', { at: [0, 0.012, 0], turn: [-HALF, 0, 0] }), tone('MATTE'), false); rig.add(shadow);
  scene.add(road, kerbs, strip, posts, beam, left, right); await rest();
  const [city, ahead] = [skyline(3, 22, 78, [5, 17], 0.9), skyline(9, 26, 110, [6, 26], 0.7)]; city.position.set(-26, -1, -84); ahead.rotation.y = -HALF; ahead.position.set(190, -1, 0); scene.add(city, ahead);
  let [miles, horn, wave] = [0, 0, 0]; const hood = new Vector3(1.2, 0.85, 0.2);

  return {
    studio: set, hood, honk(k) { horn = k; },
    tick(cue: Cue) {
      const { time, dt, hot, stop, since, px } = cue, end = stop === 5, go = end ? ease((since - 0.6) / 9) : 0;
      miles = (miles + dt * SPEED * (1 + hot * 0.35)) % 57600; air.miles.value = miles; posts.position.x = -(miles % 3.2); left.position.x = -(miles % 27); right.position.x = -(miles % 22); right.visible = end; city.visible = !end; ahead.visible = end;
      const jolt = horn * Math.sin(time * 46) * 0.012; rig.position.set(go * 15, Math.sin(time * 8.7) * 0.007 + jolt, 0); rig.rotation.set(Math.sin(time * 1.7) * 0.006, 0, Math.sin(time * 1.1) * 0.007 + hot * 0.018); car.wheels.forEach(one => { one.rotation.z = -miles / 0.36 % (Math.PI * 2); });
      // 運転する 1 羽：両手はハンドル。もう 1 羽：風の中で、片手を上げている
      const steer = Math.sin(time * 0.7) * 0.16; pal.hand(0, -0.19, -1.00 + steer * 0.2, 0.80); pal.hand(1, 0.19 - horn * 0.14, -1.00 - steer * 0.2, 0.80 + horn * 0.02); pal.look((end ? 0.15 : 0.32) * Math.sin(time * 0.43) + 0.10 + px * 0.10, 0.02, steer * 0.3); pal.wind(steer * 0.10, -0.52, time, 0.05);
      wave += (Math.max(hot, end ? 1 : 0, horn) - wave) * Math.min(1, dt * 5); const up = wave * (1 + 0.06 * Math.sin(time * 7)); lady.hand(0, mix(-0.62, -0.60 + 0.12 * Math.sin(time * 6), wave), mix(-0.95, 0.02, up), mix(0.40, 0.10, wave), [-1, -0.2, -0.6]); lady.hand(1, 0.42, mix(-1.06, -0.98, wave), 0.62);
      lady.look(end ? Math.sin(time * 0.5) * 0.4 : mix(-0.52, -0.80, clamp(hot + horn)) + 0.10 * Math.sin(time * 0.6) - px * 0.12, -0.05, 0.08 * Math.sin(time * 0.9)); lady.wind(0.03, -0.60, time + 2, 0.07);
      trees.forEach(one => one.sway(time, 1.4)); others.forEach(one => one.sway(time, 1.4)); hood.set(1.15, 0.85, 0.2).applyMatrix4(rig.matrixWorld);
      if (end) {
        // 縦に長い窓では、車を真ん中へ寄せて、文字の下まで下げる
        const side = clamp((1.35 - cue.aspect) / 0.4), tall = clamp((1.05 - cue.aspect) / 0.5), z = mix(-0.95, -0.22, side); set.aim({ eye: [REAR.eye[0], REAR.eye[1], z], at: [0, mix(1.62, 1.95, go) + tall * 1.05, z], wide: mix(REAR.wide, 2.35, side), high: REAR.high }, cue, 0.5);
      } else set.aim(cue.aspect < 1.25 ? { ...FRONT, at: [0.15, 1.22, 0.02], wide: 2.12 } : FRONT, cue);
      set.sky.own.disc.value.x = end ? 0.52 : 0.30; if (end) set.sky.own.disc.value.z = 0.10;
    },
  };
}
