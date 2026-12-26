import { BoxGeometry, CylinderGeometry, Group, PlaneGeometry, Scene, SphereGeometry } from 'three';
import { LANES } from '../../arc/deck';
import { part, weld } from '../forge';
import { dice } from '../maths';
import { slab } from './finds';
import { idle, raider, type Closet } from './raider';
import { gel, lamps, solid } from './tone';

const deep = Math.PI / 2;
/** 地下の家。最後の丸い窓の中だけに見える。窓の半径を 3 とした大きさで、原点は窓の真ん中 */
export function home(kit: Closet) {
  const scene = new Scene(), room = new Group(), print = { chapter: 5, inside: 'ring' as const }, skin = gel({ ...print, rough: 0.85 }), lit = gel({ ...print, lamp: true });
  lamps(scene, { from: [0.8, 6.5, 5.5], key: '#ffc98c', power: 3.6, rim: 1.5, sky: '#c78a9a', earth: '#4a1f34', fill: 1.15, reach: 5 });
  const wood = (i: number) => ['#8a4a34', '#96543a', '#7d4030'][i % 3];
  room.add(solid(weld([
    part(new PlaneGeometry(9, 8), '#6b3a62', { at: [0, 1.2, -2.6] }), part(new BoxGeometry(9, 2.4, 0.2), '#4b2233', { at: [0, -3.24, 2.6] }), ...Array.from({ length: 10 }, (_, i) => part(new BoxGeometry(0.92, 0.10, 6), wood(i), { at: [-4.3 + i * 0.95, -1.98, -0.2] })),
    // 棚と、拾ってきたもの
    ...[0.55, 1.45].map(y => part(slab(2.3, 0.08, 0.5, 0.02), '#5b2d2a', { at: [1.75, y, -2.3] })), ...Array.from({ length: 9 }, (_, i) => { const h = 0.24 + 0.28 * dice(i, 2); return part(i % 3 === 1 ? new CylinderGeometry(0.12, 0.12, h, 16) : slab(0.24, h, 0.24, 0.03), ['#3f7f86', '#e9dcc2', '#c5542a', '#d9a441', '#75824c'][i % 5], { at: [0.82 + (i % 5) * 0.45, (i < 5 ? 0.59 : 1.49) + h / 2, -2.25] }); }),
    // 腰かけの箱・敷物・机
    part(slab(1.0, 0.56, 0.8, 0.04), '#b5793f', { at: [0, -1.65, 0.15] }), part(slab(0.98, 0.05, 0.05, 0.01), '#7d4030', { at: [0, -1.60, 0.56] }), ...LANES.map((lane, i) => part(new CylinderGeometry(2.25 - i * 0.24, 2.25 - i * 0.24, 0.02, 48), lane, { at: [0, -1.920 + i * 0.012, 0.55], size: [1, 1, 0.52] })), part(new CylinderGeometry(1.29, 1.29, 0.02, 48), '#efe0c4', { at: [0, -1.872, 0.55], size: [1, 1, 0.52] }),
    part(slab(0.9, 0.72, 0.62, 0.04), '#5b6a72', { at: [-2.15, -1.57, -0.95] }), part(slab(0.62, 0.40, 0.5, 0.04), '#c5542a', { at: [-2.05, -1.01, -0.95], turn: [0, 0.3, 0] }), part(new CylinderGeometry(0.012, 0.012, 2.2, 6), '#2a1630', { at: [0.55, 3.0, -0.2] }), part(new CylinderGeometry(0.10, 0.42, 0.30, 26, 1, true), '#c5542a', { at: [0.55, 1.82, -0.2] })]), skin));
  // 吊るした灯り
  room.add(solid(weld([part(new SphereGeometry(0.15, 18, 14), '#ffe6b0', { at: [0.55, 1.72, -0.2] }), ...Array.from({ length: 13 }, (_, i) => { const k = i / 12 * 2 - 1; return part(new SphereGeometry(0.052, 12, 10), [...LANES, '#ffe6b0'][i % 5], { at: [k * 3.0, 2.10 + 0.55 * k * k, -2.4] }); })]), lit));
  const [me, piper, pal] = [raider(kit, print, { pack: false }), raider(kit, print, { pack: false, flute: true, goggles: false }), raider(kit, print, { pack: false, goggles: true })], poses = [idle({ sit: 1 }), idle({ sit: 1, flute: 1 }), idle({ sit: 1 })];
  me.all.position.set(0.02, -1.62, 0.22); piper.all.position.set(-1.62, -1.96, 0.75); piper.all.rotation.y = 0.55; pal.all.position.set(1.64, -1.96, 0.70); pal.all.rotation.y = -0.55; for (const one of [me, piper, pal]) { one.all.scale.setScalar(2.30); room.add(one.all); }
  scene.add(room);
  return {
    scene, room, piper,
    /** play：笛を吹いている強さ */
    tick(time: number, play: number, near: number) {
      const beat = Math.sin(time * 5.2) * play; poses[0].turn = -0.55 * Math.max(play, near) + 0.10 * Math.sin(time * 0.5); poses[0].tilt = 0.10 * beat; poses[2].turn = -0.30 * play + 0.12 * Math.sin(time * 0.6 + 2); poses[2].tilt = -0.10 * beat; poses[1].flute = Math.max(0.25, play, near * 0.8); poses[1].turn = 0.06 * beat;
      [me, piper, pal].forEach((one, i) => { one.pose(poses[i], time + i * 1.7); one.all.position.y = [-1.68, -1.98, -1.98][i] + 0.05 * Math.abs(beat) * (i ? 1 : 0.6); });
    },
  };
}
/** 路線図の上を走る、小さな車。車輪の下が原点で、右を向いている */
export function trolley(kit: Closet) {
  const all = new Group(), turn = new Group(), skin = gel({ chapter: 3 }), wheels = [0, 1, 2, 3].map(i => { const one = solid(weld([part(new CylinderGeometry(0.115, 0.115, 0.07, 20).rotateX(deep), '#2c2036'), part(new CylinderGeometry(0.05, 0.05, 0.085, 12).rotateX(deep), '#d9a441'), part(new BoxGeometry(0.17, 0.03, 0.078), '#f3ead6')]), skin); one.position.set(i % 2 ? 0.27 : -0.27, 0.115, i > 1 ? 0.27 : -0.27); return one; });
  turn.add(solid(weld([part(slab(0.92, 0.36, 0.56, 0.07), '#c8512a', { at: [0, 0.38, 0] }), part(slab(1.0, 0.07, 0.64, 0.03), '#e9dcc2', { at: [0, 0.57, 0] }), ...LANES.map((lane, i) => part(slab(0.86, 0.032, 0.012, 0.004), lane, { at: [0, 0.47 - i * 0.046, 0.286] }))]), skin), ...wheels); all.add(turn);
  const rider = raider(kit, { chapter: 3 }, { goggles: true, pack: true }); rider.all.scale.setScalar(0.96); rider.all.position.set(0, 0.40, 0); turn.add(rider.all); const act = idle(); let way = 1;
  return { all, turn, /** speed：右へ進むのが正 */
  tick(time: number, speed: number, dt: number) { const fast = Math.min(1, Math.abs(speed) / 9); act.droop += (fast * 0.75 - act.droop) * (1 - Math.exp(-dt * 6)); act.up = 0.15 * (1 - fast); act.hands += ((fast > 0.55 ? 1 : 0) - act.hands) * (1 - Math.exp(-dt * 5)); if (Math.abs(speed) > 0.4) way += (Math.sign(speed) - way) * (1 - Math.exp(-dt * 9)); rider.all.rotation.y = deep * 0.62 * way; act.turn = -0.35 * way * (1 - fast) + 0.12 * Math.sin(time * 0.7); rider.pose(act, time); wheels.forEach(one => { one.rotation.z -= speed * dt / 0.115 * 0.55; }); turn.position.y = 0.018 * fast * Math.abs(Math.sin(time * 21)); } };
}
