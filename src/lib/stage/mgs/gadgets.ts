import { type BufferGeometry, CapsuleGeometry, CylinderGeometry, Group, Mesh, SphereGeometry, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { clamp, ramp } from '../maths';
import { bit, fuse, lathe, leaf, slab, taper } from '../parts';
import { KIND } from '../weave';
import { rod } from './props';
import type { Looks } from './looks';

const VINYL = '#7c8052', SEAM_ = '#5a5e3a';
/** うさぎの形の印（箱や包みに刷る、白い小さな影絵） */
const badge = (k: number, z: number, y: number, hex: string): BufferGeometry[] => [bit(new SphereGeometry(0.030 * k, 18, 12), hex, { at: [0, y, z], size: [1, 0.86, 0.10] }, 0.1), ...[-1, 1].map(s => bit(new CapsuleGeometry(0.0095 * k, 0.040 * k, 4, 10), hex, { at: [s * 0.015 * k, y + 0.044 * k, z], turn: [0, 0, -s * 0.16], size: [1, 1, 0.25] }, 0.1))];
/** ふくらむおとり。地面の小さな包みから、うさぎの風船が立ち上がって、飛んでいく */
export function decoy(looks: Looks) {
  const all = new Group(), pack = shadowed(fuse([bit(slab(0.20, 0.062, 0.145, 0.022), '#5b5d3d', { at: [0, 0.032, 0] }, 0.12, KIND.canvas), bit(slab(0.206, 0.016, 0.030, 0.006), '#3f4129', { at: [0, 0.058, 0.026] }, 0.12, KIND.canvas), bit(slab(0.206, 0.016, 0.030, 0.006), '#3f4129', { at: [0, 0.058, -0.036] }, 0.12, KIND.canvas), bit(new TorusGeometry(0.016, 0.0032, 8, 20), '#c8261c', { at: [0.112, 0.030, 0.02], turn: [0, 0.4, 0] }, 0.4), ...badge(0.62, 0.0735, 0.024, '#e9e2d6')]), looks.kit), toy = new Group(), belly = lathe([[0, 0], [0.110, 0.002], [0.158, 0.030], [0.178, 0.100], [0.172, 0.200], [0.140, 0.300], [0.086, 0.360], [0.078, 0.378]], 40);
  const ear = (s: number) => bit(new CapsuleGeometry(0.036, 0.20, 10, 20), VINYL, { at: [s * 0.066, 0.66, 0.0], turn: [0, 0, -s * 0.20], size: [1, 1, 0.62] }, 0.62), cross = (s: number) => [-1, 1].map(k => bit(new CapsuleGeometry(0.0042, 0.036, 4, 8), '#1a1a16', { at: [s * 0.052, 0.492, 0.1225], turn: [0, s * 0.40, k * 0.78] }, 0.3));
  toy.add(shadowed(fuse([bit(belly, VINYL, {}, 0.62), bit(new SphereGeometry(0.135, 30, 22), VINYL, { at: [0, 0.480, 0], size: [1.06, 0.95, 1] }, 0.62), ear(-1), ear(1), ...[-1, 1].map(s => bit(new CapsuleGeometry(0.036, 0.080, 8, 16), VINYL, { at: [s * 0.186, 0.235, 0.02], turn: [0, 0, s * 0.72] }, 0.62)), bit(new TorusGeometry(0.1795, 0.0030, 6, 60).rotateX(Math.PI / 2), SEAM_, { at: [0, 0.110, 0] }, 0.4), bit(new TorusGeometry(0.1435, 0.0026, 6, 50), SEAM_, { at: [0, 0.480, 0], turn: [0, Math.PI / 2, 0], size: [1, 0.95, 1] }, 0.4), ...cross(-1), ...cross(1), bit(new SphereGeometry(0.0125, 12, 10), '#1a1a16', { at: [0, 0.452, 0.137], size: [1.2, 0.8, 0.5] }, 0.4), bit(new CylinderGeometry(0.009, 0.012, 0.026, 12), '#24241f', { at: [0.12, 0.06, 0.125], turn: [1.1, 0, -0.5] }, 0.4), ...badge(1.1, 0.183, 0.205, '#e9e2d6')]), looks.vinyl)); all.add(pack, toy);
  return { all, /** t は、押してからの秒数（-1 で、包みのまま）。look は、指されている強さ */ set(t: number, look: number, time: number) {
    const live = t >= 0, full = live ? ramp(0.25, 0.85, t) : 0, away = Math.max(0, t - 2.5), wob = live ? Math.exp(-Math.max(0, t - 0.85) * 1.9) * Math.sin((t - 0.85) * 17) * 0.16 * ramp(0.6, 0.9, t) : 0; pack.position.y = 0.010 * look * Math.abs(Math.sin(time * 9)); pack.rotation.z = 0.05 * look * Math.sin(time * 18); pack.scale.y = live ? 1 - 0.65 * full : 1; pack.visible = t < 0 || t < 6.4;
    toy.visible = full > 0.02 && away < 2.3; toy.scale.set((0.35 + 0.65 * full) * (1 + wob * 0.6), Math.max(0.02, full ** 0.7) * (1 - wob), (0.35 + 0.65 * full) * (1 + wob * 0.6)); const up = away * away * 0.75; toy.position.set(0.10 * Math.sin(away * 2.6) * Math.min(1, away), up, 0); toy.rotation.set(0, Math.sin(away * 3) * 0.6, wob * 0.5 + 0.35 * Math.sin(away * 4.4) * Math.min(1, away));
  } };
}
/** 赤い封ろうの封筒。風船の下にぶら下がる。原点は、上の真ん中（ひもの所） */
export const letter = (looks: Looks) => shadowed(fuse([bit(slab(0.30, 0.196, 0.014, 0.006), '#e6dcc6', { at: [0, -0.155, 0] }, 0.14), bit(leaf((u, v) => [(u - 0.5) * 0.292 * (1 - v), -0.062 - 0.112 * v, 0.0085 + 0.004 * v] as Vector3Tuple, 14, 8, 0.0022), '#d4c8ae', {}, 0.14), bit(lathe([[0, -0.003], [0.026, -0.003], [0.029, 0.002], [0.025, 0.008], [0.019, 0.006], [0, 0.0065]], 26).rotateX(Math.PI / 2), '#a01c14', { at: [0, -0.166, 0.014] }, 0.55), rod([-0.11, -0.060, 0], [0, 0, 0], 0.0028, '#cfc3a4'), rod([0.11, -0.060, 0], [0, 0, 0], 0.0028, '#cfc3a4')]), looks.kit);
/** にんじんの葉巻。くわえると、時間が飛ぶ。先に火がともる。原点は、くわえる側の端、先は -z */
export function cigar(looks: Looks) {
  const all = new Group(), body = shadowed(fuse([bit(taper([[0, 0, 0.012], [0, 0, -0.06], [0, 0, -0.142]], t => 0.0085 + 0.0065 * Math.sin(Math.min(1, t * 1.05 + 0.1) * Math.PI * 0.62), 26, 18), '#c4662a', {}, 0.18), ...[0.030, 0.052, 0.081, 0.104].map((z, i) => bit(new TorusGeometry(0.0150 - i * 0.0002, 0.0007, 5, 26, 2.2 + i * 0.4), '#8f4417', { at: [0, 0, -z], turn: [0, 0, i * 1.7] }, 0.1)), bit(new CylinderGeometry(0.0158, 0.0158, 0.016, 24).rotateX(Math.PI / 2), '#8c2418', { at: [0, 0, -0.018] }, 0.5), bit(new CylinderGeometry(0.0164, 0.0164, 0.003, 24).rotateX(Math.PI / 2), '#d7b25a', { at: [0, 0, -0.018] }, 0.7, 0.9 + KIND.steel)]), looks.kit), ash = new Mesh(bit(new SphereGeometry(0.0125, 18, 12), '#ffffff', { at: [0, 0, -0.141], size: [1.05, 1.05, 0.62] }), looks.ember); all.add(body, ash);
  return { all, tip: new Vector3(0, 0, -0.150), glow(k: number) { looks.heat.value = k; } };
}
/** 発煙筒。目じるしの緑の煙を出す */
export const flare = (looks: Looks) => shadowed(fuse([bit(new CylinderGeometry(0.030, 0.030, 0.140, 24).rotateZ(Math.PI / 2), '#4d5a3c', { at: [0, 0.031, 0] }, 0.3, 0.45), bit(new CylinderGeometry(0.0308, 0.0308, 0.018, 24).rotateZ(Math.PI / 2), '#5fa04a', { at: [0.034, 0.031, 0] }, 0.3), bit(new CylinderGeometry(0.020, 0.024, 0.026, 18).rotateZ(Math.PI / 2), '#2a2b26', { at: [-0.082, 0.031, 0] }, 0.4, 0.3), bit(new TorusGeometry(0.015, 0.0022, 6, 18), '#8b9094', { at: [-0.095, 0.050, 0.012], turn: [0.4, 0.5, 0] }, 0.7, 0.9)]), looks.steel);
/** 落下傘。布の半球と、8 本のひも。原点は、ひもの集まる所。open は、開きぐあい */
export function chute(looks: Looks) {
  const all = new Group(), dome = lathe(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI / 2; return [Math.cos(a) * 0.62 + (i ? 0 : 0.004), 0.92 + Math.sin(a) * 0.40] as [number, number]; }), 64), at = dome.getAttribute('position'); for (let i = 0; i < at.count; i++) { const x = at.getX(i), z = at.getZ(i), a = Math.atan2(z, x), k = 0.965 + 0.05 * Math.abs(Math.sin(a * 4)), low = clamp((1.32 - at.getY(i)) / 0.4); at.setXYZ(i, x * k, at.getY(i) + 0.035 * low * (Math.abs(Math.sin(a * 4)) - 0.5), z * k); } dome.computeVertexNormals();
  all.add(shadowed(bit(dome, '#d9c48e', {}, 0.2, KIND.canvas), looks.cloth2), shadowed(fuse(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return rod([Math.cos(a) * 0.60, 0.90, Math.sin(a) * 0.60], [0, 0, 0], 0.0032, '#cfc3a4', 0.1); })), looks.kit)); return { all, set(open: number) { all.scale.set(0.15 + 0.85 * open, 0.6 + 0.4 * open, 0.15 + 0.85 * open); } };
}
