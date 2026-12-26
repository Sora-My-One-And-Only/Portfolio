import { Group, type Mesh } from 'three';
import { clamp, mix, ramp } from '../maths';
import type { flock } from './beasts';
import type { Body } from './crew';
import { tone, water } from './paint';
import type { speedboat } from './rides';
import { type Cue, lake, palm, type Panel, type Rest, type Shot, skyline, studio } from './studio';

type Bird = ReturnType<Awaited<ReturnType<typeof flock>>>;
/** 浅瀬のフラミンゴ。手前の 2 羽は向かい合っている。fright は、おどろいてからの秒（-1 は、ふだん） */
export async function lagoon(rest: Rest, bird: (mirrored?: boolean) => Bird): Promise<Panel & { fright: number }> {
  const set = studio({ sun: [0.30, 0.20, 0.13], key: [-0.40, 0.60, 0.69], back: [-0.60, 0.35, -0.70] }), { scene } = set, sea = water(), sunk = tone('SUNK');
  const PLACES = [[-0.62, 0.35, 1.25, 1], [0.66, 0.10, -1.25, 1.06], [-0.10, -2.2, 0.9, 0.92], [1.75, -1.7, 2.6, 0.95], [-2.0, -2.9, 1.0, 0.9]] as const;
  sea.depthWrite = false; scene.add(lake(sea)); const all = PLACES.map(([x, z, yaw, size], i) => [false, true].map(mirrored => { const one = bird(mirrored); one.root.position.set(x, -0.42 * size, z); one.root.rotation.y = yaw; one.root.scale.setScalar(size); if (mirrored) { const flip = new Group(); flip.scale.y = -1; flip.add(one.root); one.root.traverse(m => { if ((m as Mesh).isMesh) (m as Mesh).material = sunk; }); scene.add(flip); } else scene.add(one.root); return { one, i, mirrored }; })).flat(); await rest();
  const isle = [[-5.2, -15, 3, 6.4, 1.3], [6.2, -18, 6, 7.4, -1.2], [8.6, -20, 2, 6.2, 0.6]].map(([x, z, seed, tall, lean]) => { const one = palm(seed, { tall, lean, dark: 0.42 }); one.all.position.set(x, -0.3, z); scene.add(one.all); return one; }), city = skyline(12, 14, 44, [3, 8], 1.3); city.position.set(-6, -0.5, -70); scene.add(city);
  const SHOT: Shot = { eye: [0.05, 1.02, 7.4], at: [0.05, 0.86, 0], wide: 1.12, high: 1.28 };
  const panel = { studio: set, fright: -1, tick(cue: Cue) {
    const { time, hot, px } = cue, f = panel.fright;
    for (const { one, i } of all) {
      const lag = i * 0.07, up = f < 0 ? 0 : ramp(lag, 0.16 + lag, f) * (1 - ramp(2.8 + lag * 3, 4.2 + lag * 3, f)), jump = f < 0 ? 0 : Math.max(0, Math.sin(clamp((f - lag) / 0.42) * Math.PI)) * 0.26, talk = i < 2 ? hot * Math.max(0, Math.sin(time * 7 + i * Math.PI)) : 0, dip = i === 2 ? ramp(0.55, 0.95, Math.sin(time * 0.35)) : 0;
      one.bend(clamp(up + talk * 0.22 + hot * 0.10), px * 0.3 * (i ? -1 : 1) + Math.sin(time * 0.5 + i * 1.9) * 0.22 * (1 - up), mix(0.10, -0.12, up) + talk * 0.20 + dip * 0.5, Math.sin(time * 0.6 + i) * 0.05);
      one.root.position.y = (-0.42 * PLACES[i][3]) + jump; one.trunk.rotation.z = Math.sin(time * 0.7 + i) * 0.02; one.trunk.rotation.x = -0.10 * up; one.legs[i % 2].rotation.x = i === 2 || i === 3 ? 0 : 0.04;
    }
    isle.forEach(one => one.sway(time, 0.8)); set.aim(cue.aspect > 1 ? { ...SHOT, wide: 1.5, high: 1.12, at: [0.05, 0.92, 0] } : { ...SHOT, at: [-0.02, 0.92, 0] }, cue);
  } };
  return panel;
}

/** 湾を走るボート。夜は、街の明かりの前 */
export async function bay(rest: Rest, boat: Awaited<ReturnType<typeof speedboat>>, pal: Body, lady: Body): Promise<Panel> {
  const set = studio({ sun: [0.18, 0.14, 0.09], key: [0.35, 0.62, 0.70], back: [-0.70, 0.30, -0.60] }), { scene } = set, rig = new Group(), HALF = Math.PI / 2;
  pal.root.scale.setScalar(0.60); pal.root.position.set(-0.30, 1.70, 0.02); pal.root.rotation.y = HALF; lady.root.scale.setScalar(0.60); lady.root.position.set(-1.12, 1.62, 0.12); lady.root.rotation.y = HALF - 0.4; rig.add(boat.all, pal.root, lady.root); scene.add(rig, lake(water({ wake: 1, run: 6 }))); await rest();
  const city = skyline(21, 26, 60, [5, 19], 1.0), trees = [[-10, -24, 2, 6.4], [-6.4, -26, 4, 7.4], [9, -27, 1, 7]].map(([x, z, seed, tall]) => { const one = palm(seed, { tall, dark: 0.35 }); one.all.position.set(x, -0.3, z); scene.add(one.all); return one; }); city.position.set(-10, -0.4, -62); scene.add(city);
  let up = 0; return { studio: set, tick(cue) {
    const { time, dt, hot, px } = cue, beat = Math.sin(time * 2.3); rig.position.set(0, -0.12 + beat * 0.035 + Math.max(0, Math.sin(time * 5.1)) * 0.02, 0); rig.rotation.set(0.03 * Math.sin(time * 1.3), 0.02 * Math.sin(time * 0.7), 0.115 + beat * 0.022 + hot * 0.04);
    pal.hand(0, -0.2, -1.06, 0.78); pal.hand(1, 0.2, -1.06, 0.78); pal.look(-0.25 + Math.sin(time * 0.5) * 0.2 + px * 0.1, 0, 0.04 * beat); pal.wind(0, -0.55, time, 0.07);
    up += (hot - up) * Math.min(1, dt * 5); lady.hand(0, mix(-0.62, -0.62 + 0.10 * Math.sin(time * 7), up), mix(-0.60, 0.08, up), 0.12, [-1, -0.3, -0.5]); lady.hand(1, mix(0.58, 0.66 - 0.10 * Math.sin(time * 7), up), mix(-1.2, 0.05, up), 0.12, [1, -0.3, -0.5]); lady.look(-0.40 - 0.2 * Math.sin(time * 0.4), -0.06 * up, 0.10 * Math.sin(time * 0.9)); lady.wind(0.10, -0.55, time + 3, 0.08);
    trees.forEach(one => one.sway(time)); set.aim(cue.aspect < 1.2 ? { eye: [5.2, 1.7, 5.0], at: [0.05, 0.98, 0], wide: 2.05, high: 1.4 } : { eye: [5.2, 1.6, 5.0], at: [0.20, 0.92, 0], wide: 2.45, high: 1.32 }, cue);
  } };
}
export type Lagoon = Awaited<ReturnType<typeof lagoon>>;
