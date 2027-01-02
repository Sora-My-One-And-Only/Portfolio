import { BackSide, BoxGeometry, CylinderGeometry, Group, Mesh, SphereGeometry, Vector3 } from 'three';
import { dice, mix } from '../maths';
import { fuse } from '../parts';
import { plain } from './look';

/** 空の色：地平・中ほど・真上。窓のガラスにも、同じ空が映る */
export const day = { low: { value: new Vector3() }, mid: { value: new Vector3() }, top: { value: new Vector3() } };
export const HEAVEN = 'uniform vec3 low, mid, top; vec3 heaven(vec3 d) { float h = max(0.0, d.y); return mix(mix(low, mid, smoothstep(0.0, 0.16, h + 0.05 * d.x)), top, smoothstep(0.10, 0.62, h)); }';
/** 夕方（0）から、朝（1）へ */
export function shine(morning: number, veil: number) {
  const put = (to: { value: Vector3 }, a: number[], b: number[]) => to.value.set(...(a.map((v, i) => mix(v, b[i], morning) * (1 - veil)) as [number, number, number])); put(day.low, [0.86, 0.34, 0.10], [0.42, 0.46, 0.52]); put(day.mid, [0.30, 0.23, 0.30], [0.22, 0.31, 0.44]); put(day.top, [0.035, 0.065, 0.145], [0.07, 0.14, 0.26]);
}
/** 空と、向かいの家並み：振り返るときに、ちらりと見える。空を背にした影と、明かりのついた窓 */
export function outlook() {
  const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d), homes = Array.from({ length: 11 }, (_, i) => ({ w: 7 + 4 * dice(i, 1), h: 5.5 + 3.5 * dice(i, 2), at: (i - 5) * 10.5 + 3 * dice(i, 3), z: -86 - 6 * dice(i, 4) })), dark = plain({}, '', 'c = mix(vec3(0.030, 0.040, 0.062), vec3(0.055, 0.052, 0.075), smoothstep(12.0, 0.0, vSpot.y));');
  const town = new Mesh(fuse(homes.flatMap(({ w, h, at, z }, i) => [box(w, h, 8).translate(at, h / 2, z), new CylinderGeometry(w * 0.60, w * 0.60, 8.6, 3).rotateX(-Math.PI / 2).scale(1, 0.62, 1).translate(at, h + w * 0.18, z), box(0.8, 2.6, 0.8).translate(at + w * 0.24, h + w * 0.42, z - 1 + dice(i, 5))])), dark), warm = new Mesh(fuse(homes.flatMap(({ w, h, at, z }, i) => [0, 1, 2].filter(n => dice(i, n, 9) > 0.45).map(n => box(0.95, 1.25, 0.1).translate(at + (n - 1) * w * 0.29, h * (dice(i, n, 11) > 0.5 ? 0.70 : 0.30), z + 4.05)))), plain({}, '', 'c = vec3(0.95, 0.50, 0.16);'));
  const sky = new Mesh(new SphereGeometry(180, 40, 20).translate(0, 0, -45), plain(day, HEAVEN, 'c = heaven(normalize(vSpot - vec3(0.0, 0.0, -45.0)));')); sky.material.side = BackSide; sky.renderOrder = -5; sky.material.depthWrite = false; const all = new Group(); all.add(town, warm, sky); return all;
}
