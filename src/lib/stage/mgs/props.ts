import { type BufferGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, SphereGeometry, TorusGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { bit, fuse, lathe, slab, taper } from '../parts';
import { tint } from '../shades';
import { KIND } from '../weave';
import type { Looks } from './looks';

type Put = { at?: Vector3Tuple; turn?: Vector3Tuple; size?: Vector3Tuple };
/** 2 点の間に、まっすぐ張った棒や綱 */
export function rod(a: Vector3Tuple, b: Vector3Tuple, r: number, hex: string, gloss = 0.3, metal = 0, round = 8): BufferGeometry { const p = new Vector3(...a), q = new Vector3(...b), one = new CylinderGeometry(r, r, p.distanceTo(q), round).rotateX(Math.PI / 2); one.lookAt(q.clone().sub(p)); return bit(one, hex, { at: p.add(q).multiplyScalar(0.5).toArray() as Vector3Tuple }, gloss, metal); }
/** 塗りのはげた、弾薬の箱のような、ふた付きの金物の箱。部品の metal は、はげた量 */
export function chest(hex: string, w = 0.52, h = 0.27, d = 0.31, age = 0.55): BufferGeometry[] {
  const dark = '#24241f'; return [bit(slab(w, h, d, 0.012), hex, { at: [0, h / 2, 0] }, 0.32, age), bit(slab(w + 0.018, 0.052, d + 0.018, 0.010), hex, { at: [0, h - 0.022, 0] }, 0.34, age * 1.15), ...[-1, 1].flatMap(s => [bit(slab(0.032, h * 0.8, 0.012, 0.004), hex, { at: [s * w * 0.33, h * 0.45, d / 2 + 0.004] }, 0.34, age * 1.3), bit(slab(0.044, 0.062, 0.018, 0.005), dark, { at: [s * w * 0.33, h - 0.050, d / 2 + 0.014] }, 0.42, 0.5), bit(new TorusGeometry(0.044, 0.0055, 8, 18, Math.PI), dark, { at: [s * (w / 2 + 0.012), h * 0.60, 0], turn: [Math.PI, Math.PI / 2, 0] }, 0.45, 0.4)])];
}
/** 平たい燃料の缶。横に、×の打ち出しがある */
export function can(hex: string, age = 0.6): BufferGeometry[] {
  const [w, h, d] = [0.345, 0.44, 0.165], rib = (s: number, z: number) => bit(slab(0.38, 0.022, 0.014, 0.006), hex, { at: [0, h * 0.47, z], turn: [0, 0, s * 0.80] }, 0.34, age * 1.2);
  return [bit(slab(w, h, d, 0.034), hex, { at: [0, h / 2, 0] }, 0.34, age), rib(1, d / 2), rib(-1, d / 2), rib(1, -d / 2), rib(-1, -d / 2), bit(slab(w * 1.004, 0.016, d * 1.02, 0.007), hex, { at: [0, h * 0.86, 0] }, 0.36, age), ...[-1, 0, 1].map(k => rod([-w * 0.12, h + 0.035, k * 0.048], [w * 0.34, h + 0.035, k * 0.048], 0.009, hex, 0.38, age)), ...[-0.12, 0.34].map(k => bit(slab(0.018, 0.05, 0.125, 0.006), hex, { at: [w * k, h + 0.012, 0] }, 0.38, age)), bit(new CylinderGeometry(0.027, 0.032, 0.05, 18), '#2a2a26', { at: [-w * 0.36, h + 0.018, 0], turn: [0, 0, 0.35] }, 0.4, 0.4)];
}
/** 巻いて置いた綱 */
export function coil(r = 0.15, turns = 5, hex = '#8a7350'): BufferGeometry[] {
  const points: Vector3Tuple[] = [], many = turns * 14; for (let i = 0; i <= many; i++) { const k = i / many, a = k * turns * Math.PI * 2, q = r * (1 - 0.10 * Math.sin(a * 0.31 + 1)) - 0.012 * Math.sin(k * 9); points.push([Math.cos(a) * q, 0.013 + 0.062 * k + 0.006 * Math.sin(a * 1.7), Math.sin(a) * q]); } points.push([r * 1.4, 0.012, 0.07], [r * 1.9, 0.012, -0.04]);
  return [bit(taper(points, () => 0.0125, many * 3, 8), hex, {}, 0.10, KIND.canvas)];
}
/** 石油ランプ。火の明るさは glow で変える。返す flame は、火の場所 */
export function lantern(looks: Looks) {
  const all = new Group(), iron = '#3b3f3a', red = '#7c2a1c', parts = [
    bit(lathe([[0, 0], [0.072, 0], [0.080, 0.008], [0.080, 0.045], [0.062, 0.062], [0.030, 0.070], [0, 0.071]], 30), red, {}, 0.46, 0.35), bit(new CylinderGeometry(0.024, 0.032, 0.022, 20), iron, { at: [0, 0.080, 0] }, 0.5, 0.3), bit(lathe([[0.040, 0], [0.046, 0.004], [0.046, 0.012], [0.028, 0.034], [0.026, 0.060], [0.036, 0.064], [0.036, 0.070], [0.012, 0.082], [0, 0.083]], 26), red, { at: [0, 0.212, 0] }, 0.46, 0.35),
    ...[-1, 1].flatMap(s => [bit(taper([[s * 0.062, 0.05, 0], [s * 0.078, 0.10, 0], [s * 0.074, 0.18, 0], [s * 0.034, 0.262, 0]], () => 0.0062, 22, 8), red, {}, 0.46, 0.35)]), ...[0.118, 0.166].map((y, i) => bit(new TorusGeometry(0.049 - i * 0.003, 0.0022, 6, 34), iron, { at: [0, y, 0], turn: [Math.PI / 2, 0, 0] }, 0.6, 0)), bit(taper([[-0.052, 0.235, 0], [-0.075, 0.30, 0.012], [0, 0.372, 0.018], [0.075, 0.30, 0.012], [0.052, 0.235, 0]], () => 0.0032, 40, 6), iron, {}, 0.6, 0)];
  const body = shadowed(fuse(parts), looks.steel); body.castShadow = false; const glass = new Mesh(new LatheGeometry([[0.030, 0.088], [0.043, 0.108], [0.050, 0.142], [0.043, 0.180], [0.028, 0.212]].map(([x, y]) => new Vector2(x, y)), 30), new MeshPhysicalMaterial({ color: '#ffe9c8', transparent: true, opacity: 0.20, roughness: 0.06, envMap: looks.env, envMapIntensity: 1.6, emissive: '#ff9a3c', emissiveIntensity: 0.55, depthWrite: false }));
  const fire = new Mesh(new SphereGeometry(0.0125, 14, 14), new MeshBasicMaterial({ color: tint('#ffb14e', 7), toneMapped: false })); fire.position.y = 0.137; fire.scale.set(0.85, 1.9, 0.85); glass.renderOrder = 3; all.add(body, fire, glass);
  return { all, flame: 0.137, glow(k: number) { (fire.material as MeshBasicMaterial).color.copy(tint('#ffb14e', 7 * k)); fire.scale.set(0.85, 1.9 * (0.9 + 0.1 * k), 0.85); (glass.material as MeshPhysicalMaterial).emissiveIntensity = 0.55 * k; } };
}
/** 部品の束を、場所と向きをそろえて置く */
export const place = (parts: BufferGeometry[], { at = [0, 0, 0], turn = [0, 0, 0], size = [1, 1, 1] }: Put) => parts.map(one => one.scale(...size).rotateX(turn[0]).rotateZ(turn[2]).rotateY(turn[1]).translate(...at));
