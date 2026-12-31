import { BufferAttribute, BufferGeometry, CylinderGeometry, Group, SphereGeometry, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { dice, fbm, mix, ramp } from '../maths';
import { bit, fuse, slab } from '../parts';
import { glows } from './beam';
import type { Looks } from './looks';
import { can, chest, coil, lantern, place, rod } from './props';
import { field, steps, stones, tufts } from './ridge';

const BACK = -0.92, floor = (x: number, z: number): [number, number] => [(fbm(x * 1.1 + 7, z * 1.1, 3, 5) - 0.5) * 0.05 * ramp(0.1, 0.7, Math.hypot(x + 0.75, z * 1.2)) + 0.05 * ramp(BACK + 0.45, BACK, z) + (fbm(x * 7, z * 7, 2, 3) - 0.5) * 0.008, 0];
/** 手で塗った土壁：わずかに波打ち、すそは太り、上の縁は丸い。くぼみの奥に、小さな窓がある */
function plaster() {
  const [cols, rows, W, H] = [190, 66, 9.6, 3.3], spot = new Float32Array((cols + 1) * (rows + 1) * 3), index: number[] = []; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const x = (i / cols - 0.5) * W, y = j / rows * H - 0.06, a = j * (cols + 1) + i, wave = (fbm(x * 0.9, y * 0.9, 3, 4) - 0.5) * 0.10 + (fbm(x * 4.2, y * 4.2, 2, 8) - 0.5) * 0.022 + 0.09 * ramp(0.40, 0, y) ** 2, niche = ramp(0.055, 0.0, Math.max(Math.abs(x - 2.32) - 0.24, Math.abs(y - 1.62) - 0.30) + 0.035 + 0.02 * (fbm(x * 6, y * 6, 2, 2) - 0.5)); spot.set([x, y, BACK + wave - 0.26 * niche], a * 3); if (i < cols && j < rows) index.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1); }
  const one = new BufferGeometry(), many = spot.length / 3; one.setAttribute('position', new BufferAttribute(spot, 3)); one.setAttribute('uv', new BufferAttribute(new Float32Array(many * 2), 2)); one.setAttribute('color', new BufferAttribute(new Float32Array(many * 3).fill(1), 3)); one.setIndex(index); one.computeVertexNormals(); return one;
}
/** プロフィールの場所：村はずれの土壁の下。箱のわきに、石油ランプと、荷物が少し */
export async function wall(looks: Looks, rest: () => Promise<void>) {
  const all = new Group(), ground = shadowed(await field(steps(-5, 5, 150), steps(2.6, BACK - 0.1, 70), floor, rest), looks.land), mud = shadowed(plaster(), looks.mud); mud.castShadow = false; await rest();
  const beams = fuse(Array.from({ length: 11 }, (_, i) => bit(new CylinderGeometry(0.052 + 0.012 * dice(i, 1), 0.060 + 0.012 * dice(i, 2), 0.62, 14).rotateX(Math.PI / 2), '#4a3322', { at: [-4.2 + i * 0.86 + 0.08 * dice(i, 3), 2.06 + 0.03 * dice(i, 4), BACK + 0.10] }, 0.10, 0)));
  const loads = fuse([...place(chest('#5a5b3e', 0.56, 0.29, 0.33), { at: [-1.62, 0, -0.50], turn: [0, 0.22, 0] }), ...place(chest('#626143', 0.48, 0.24, 0.30, 0.7), { at: [-1.56, 0.292, -0.52], turn: [0, -0.10, 0] }), ...place(can('#54583c'), { at: [-0.06, 0, -0.62], turn: [0, 0.34, 0] })]), rope = fuse(place(coil(0.14), { at: [0.30, 0.005, -0.36] })), hook = fuse([rod([-1.02, 1.50, BACK - 0.02], [-1.02, 1.50, BACK + 0.24], 0.008, '#2c2b28', 0.5, 0.6), bit(new SphereGeometry(0.012, 10, 10), '#2c2b28', { at: [-1.02, 1.505, BACK + 0.245] }, 0.5, 0.5), bit(slab(0.05, 0.09, 0.02, 0.006), '#2c2b28', { at: [-1.02, 1.50, BACK + 0.045] }, 0.45, 0.6)]);
  const lamp = lantern(looks), flame: Vector3Tuple = [-1.02, 1.50 - 0.372 + lamp.flame, BACK + 0.215]; lamp.all.position.set(flame[0], 1.50 - 0.372, flame[2]); const halo = glows([[flame, '#ffb35c', 0.75, 0.62]]), bits: [Vector3Tuple, number][] = Array.from({ length: 70 }, (_, i): [Vector3Tuple, number] => { const x = -2.6 + 5.4 * dice(i, 1, 7), z = mix(BACK + 0.16, 1.1, dice(i, 2, 7) ** 1.7), r = 0.006 + 0.022 * dice(i, 3, 7) ** 3; return [[x, floor(x, z)[0] + r * 0.3, z], r]; }).filter(([[x, , z]]) => Math.hypot(x + 0.75, z) > 0.46);
  const pebbles = stones(bits); pebbles.setAttribute('color', new BufferAttribute(new Float32Array(pebbles.getAttribute('position').count * 3).fill(0.9), 3)); all.add(ground, mud, shadowed(beams, looks.wood), shadowed(loads, looks.steel), shadowed(rope, looks.kit), shadowed(hook, looks.steel), shadowed(pebbles, looks.land), tufts([[0.86, 0, -0.74], [1.98, 0, -0.68], [-2.1, 0, -0.30]], 0.62), lamp.all, halo.one);
  return { all, flame, /** 火のゆらぎ（1 がふだん） */ glow(k: number) { lamp.glow(k); halo.put(0, flame, 0.62, '#ffb35c', 0.75 * k); } };
}
