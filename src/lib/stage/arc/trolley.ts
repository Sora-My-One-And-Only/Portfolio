import { CylinderGeometry, Group, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { LANES } from '../../arc/deck';
import { band, bit, fuse, lathe, loft, slab, taper } from '../parts';
import type { Looks } from './looks';
import { idle, raider, type Closet } from './raider';
import { BRASS, CREAM, HIDE, METAL, PAINT, RUBBER, SKIN, STEEL, WOOD } from './stock';
import { gel, halos, solid } from './tone';

const TAU = Math.PI * 2, HALF = Math.PI / 2, RED = '#d2562c', R = 0.125;
/** 角の丸い、すその細い桶：k は大きさ */
const ring = (a: number, k: number, y: number): Vector3Tuple => { const [c, s] = [Math.cos(a * TAU), Math.sin(a * TAU)], r = 1 / (Math.abs(c) ** 4 + Math.abs(s) ** 4) ** 0.25; return [c * r * 0.46 * k, y, -s * r * 0.285 * k]; };
/** 路線図の上を走る、小さな炭坑の車。車輪の下が原点で、右を向いている */
export function trolley(kit: Closet, looks: Looks) {
  const all = new Group(), turn = new Group(), print = { chapter: 3 }, iron = looks.tool(print), OUT = [[0.001, 0.215], [0.80, 0.215], [0.86, 0.235], [0.98, 0.555], [1.03, 0.565], [1.045, 0.590], [1.03, 0.612], [0.96, 0.612], [0.94, 0.590], [0.82, 0.290], [0.001, 0.285]] as const;
  const wheel = fuse([bit(lathe([[0.022, -0.030], [0.030, -0.034], [0.088, -0.020], [0.104, -0.030], [R, -0.030], [R + 0.004, -0.024], [R + 0.004, 0.018], [R + 0.022, 0.024], [R + 0.022, 0.036], [0.104, 0.036], [0.088, 0.022], [0.030, 0.034], [0.022, 0.030], [0.022, -0.030]], 44).rotateX(-HALF), STEEL, {}, 0.62, METAL), bit(new CylinderGeometry(0.030, 0.034, 0.105, 20).rotateX(HALF), BRASS, {}, 0.72, METAL), ...[0, 1, 2, 3, 4].map(i => bit(slab(0.020, 0.066, 0.064, 0.006).translate(0, 0.058, 0).rotateZ(i / 5 * TAU), RED, {}, 0.42, PAINT))]);
  const wheels = [0, 1, 2, 3].map(i => { const one = solid(wheel, iron); one.position.set(i % 2 ? 0.285 : -0.285, R, i > 1 ? 0.250 : -0.250); if (i < 2) one.rotation.y = Math.PI; return one; });
  const rivets = Array.from({ length: 11 }, (_, i) => bit(new SphereGeometry(0.0105, 10, 8), STEEL, { at: [-0.400 + i * 0.080, 0.536, 0.283], size: [1, 1, 0.7] }, 0.66, METAL)), rib = (x: number) => bit(slab(0.030, 0.315, 0.022, 0.006), CREAM, { at: [x, 0.390, 0.2645], turn: [-0.10, 0, 0] }, 0.42, PAINT);
  turn.add(solid(fuse([bit(loft(OUT.length - 1, 64, (t, a) => { const [k, y] = OUT[Math.round(t * (OUT.length - 1))]; return ring(a, k, y); }), RED, {}, 0.44, PAINT), bit(loft(20, 10, (t, a) => { const [x, , z] = ring(t, 1.030, 0), c = Math.cos(a * TAU) * 0.018, s = Math.sin(a * TAU) * 0.018; return [x * (1 + c / 0.5), 0.600 + s, z * (1 + c / 0.3)]; }), CREAM, {}, 0.42, PAINT), rib(-0.300), rib(0.300), ...rivets, ...LANES.map((lane, i) => bit(slab(0.545, 0.0235, 0.012, 0.004), lane, { at: [0, 0.478 - i * 0.0335, 0.2740 - i * 0.0036], turn: [-0.10, 0, 0] }, 0.40, PAINT)),
    // 台・緩衝の木・連結の鉤・車軸
    bit(slab(0.820, 0.060, 0.360, 0.014), '#4a3038', { at: [0, 0.190, 0] }, 0.4, METAL), ...[-1, 1].flatMap(s => [bit(slab(0.066, 0.110, 0.560, 0.014), '#a86c42', { at: [s * 0.452, 0.205, 0] }, 0.18 + s * 0.05, WOOD.deep), ...[-1, 1].map(k => bit(lathe([[0.001, 0], [0.018, 0], [0.018, 0.034], [0.046, 0.040], [0.050, 0.050], [0.044, 0.058], [0.001, 0.060]], 24).rotateZ(-s * HALF), STEEL, { at: [s * 0.485, 0.205, k * 0.170] }, 0.66, METAL)), bit(new TorusGeometry(0.030, 0.0095, 8, 22), STEEL, { at: [s * 0.525, 0.195, 0], turn: [HALF, 0, 0] }, 0.6, METAL), bit(new CylinderGeometry(0.018, 0.018, 0.50, 14).rotateX(HALF), STEEL, { at: [s * 0.285, R, 0] }, 0.6, METAL), bit(slab(0.110, 0.070, 0.044, 0.012), '#4a3038', { at: [s * 0.285, 0.150, 0.205] }, 0.4, METAL)]),
    // 前の柱に下げた、角灯
    bit(taper([[0.440, 0.560, 0.170], [0.462, 0.800, 0.172], [0.500, 0.930, 0.172], [0.560, 0.945, 0.172]], () => 0.0115, 26, 9), STEEL, {}, 0.62, METAL), bit(lathe([[0.001, 0.075], [0.016, 0.070], [0.052, 0.040], [0.054, 0.032], [0.038, 0.030]], 26), RED, { at: [0.560, 0.865, 0.172] }, 0.42, PAINT), bit(lathe([[0.036, -0.066], [0.050, -0.064], [0.052, -0.048], [0.036, -0.044]], 26), RED, { at: [0.560, 0.865, 0.172] }, 0.42, PAINT), ...[0, 1, 2, 3].map(i => bit(new CylinderGeometry(0.0034, 0.0034, 0.082, 6), BRASS, { at: [0.560 + Math.cos(i * HALF + 0.78) * 0.043, 0.859, 0.172 + Math.sin(i * HALF + 0.78) * 0.043] }, 0.7, METAL)), bit(new TorusGeometry(0.020, 0.0036, 6, 18), BRASS, { at: [0.560, 0.950, 0.172] }, 0.7, METAL),
    // 桶の縁に掛けた、毛布の代わりの革
    bit(band(0.066, 0.200, 0.010, 20, -0.4, 2.0).rotateX(HALF).rotateZ(HALF), HIDE, { at: [-0.250, 0.548, 0.268] }, 0.3, SKIN), bit(slab(0.030, 0.016, 0.020, 0.004), RUBBER, { at: [0.452, 0.268, 0] }, 0.3)]), iron), ...wheels, solid(bit(lathe([[0.001, -0.036], [0.026, -0.030], [0.031, 0], [0.024, 0.024], [0.001, 0.028]], 20), '#ffe9b0', { at: [0.560, 0.862, 0.172] }), gel({ ...print, lamp: true })), halos([{ at: [0.560, 0.862, 0.26], size: 0.30, hue: '#ffb040', power: 0.34 }], print)); all.add(turn);
  const rider = raider(kit, print); rider.all.scale.setScalar(0.64); rider.all.position.set(-0.04, 0.345, 0); turn.add(rider.all); const act = idle(); let way = 1;
  return { all, turn, /** speed：右へ進むのが正 */
    tick(time: number, speed: number, dt: number) {
      const fast = Math.min(1, Math.abs(speed) / 9), near = (k: number) => 1 - Math.exp(-dt * k); act.droop += (fast * 0.75 - act.droop) * near(6); act.up = 0.15 * (1 - fast); act.hands += ((fast > 0.55 ? 1 : 0) - act.hands) * near(5); if (Math.abs(speed) > 0.4) way += (Math.sign(speed) - way) * near(9);
      rider.all.rotation.y = HALF * 0.55 * way; act.turn = -0.35 * way * (1 - fast) + 0.12 * Math.sin(time * 0.7); rider.pose(act, time); wheels.forEach((one, i) => { one.rotation.z += (i < 2 ? 1 : -1) * speed * dt / R * 0.55; }); turn.position.y = 0.018 * fast * Math.abs(Math.sin(time * 21));
    } };
}
