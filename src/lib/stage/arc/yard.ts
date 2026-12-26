import { CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, Mesh, PlaneGeometry, Scene, ShaderMaterial, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { LANES } from '../../arc/deck';
import { part, rock, weld } from '../forge';
import { clamp, dice, fbm, mix, ramp } from '../maths';
import { slab } from './finds';
import { page, PAGE } from './ground';
import { gel, lamps, solid } from './tone';

const deep = Math.PI / 2;
/** 黄昏の荒れ地と、遠くを歩く大きな機械。場面の原点は、昇降機の真ん中 */
export function yard() {
  const scene = new Scene(), sand = gel({ chapter: 4, duo: 1, rough: 0.95 }), dusk = gel({ chapter: 4, duo: 1, rough: 0.8 }); lamps(scene, { from: [-6, 3.2, -7], power: 4.2, key: '#fff0d0', rim: 1.2, fill: 0.85, reach: 16 });
  const land = new PlaneGeometry(90, 60, 110, 70).rotateX(-deep), spot = land.getAttribute('position');
  for (let i = 0; i < spot.count; i++) { const [x, z] = [spot.getX(i), spot.getZ(i)], far = clamp((8 - z) / 40); spot.setY(i, (fbm(x * 0.10 + 3, z * 0.10, 4) - 0.46) * (0.8 + 5.2 * far) + 2.0 * far * far); }
  land.translate(0, -3.55, -22); land.computeVertexNormals(); const floor = solid(part(land, '#c98f5e'), sand); floor.castShadow = false;
  // 半分うまった、古い輪と塔の跡
  const wreck = solid(weld([part(new TorusGeometry(5.2, 0.42, 8, 48, Math.PI * 1.15), '#8a6a5a', { at: [11, -3.6, -27], turn: [0, -0.5, 0.22] }), ...[0, 1, 2, 3, 4, 5].flatMap(i => [0, 1, 2].map(j => part(rock(i * 7 + j, 1, 1, 0.5), '#8a6a5a', { at: [-27 + i * 5.4 + (j - 1) * 1.3, -2.4 + dice(i, 11 + j) * 0.6, -36 - dice(i, 4) * 5 - j * 0.6], turn: [0, dice(i, 5 + j) * 6, 0.10 * (dice(i, 6 + j) - 0.5)], size: [0.85 + 0.5 * dice(i, j), 2.2 + 3.6 * dice(i, 2 + j) * (j === 1 ? 1.25 : 0.7), 0.9] }))), ...Array.from({ length: 14 }, (_, i) => part(rock(i, 1, 0.7), '#a5785a', { at: [-13 + 26 * dice(i, 7), -3.5, -3 - 13 * dice(i, 8)], size: 0.20 + 0.5 * dice(i, 9) ** 2 }))]), dusk); scene.add(floor, wreck);
  // 機械：3 本の長い脚で立つ、平たい円盤。まん中に 1 つ、明かりの目
  const beast = new Group(), top = new Group(), legs = [0, 1, 2].map(() => new Group()), glow = { value: new Vector3(0.45, 0.72, 1.0) }, eye = new Mesh(new SphereGeometry(0.34, 24, 18), new ShaderMaterial({ uniforms: { ...page, glow }, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `${PAGE}\nuniform vec3 glow; void main() { vec2 p = paper(); if (p.y > brim(4, p.x) || p.y < brim(5, p.x)) discard; gl_FragColor = vec4(mix(glow, vec3(1.0), 0.45), 1.0); }` }));
  top.add(solid(weld([part(new CylinderGeometry(1.75, 2.15, 0.62, 28), '#4a3040'), part(new CylinderGeometry(1.0, 1.72, 0.50, 28), '#5a3c48', { at: [0, 0.55, 0] }), part(new CylinderGeometry(0.62, 0.42, 0.50, 20), '#3a2430', { at: [0, -0.50, 0.30] }), part(new TorusGeometry(1.92, 0.11, 8, 44).rotateX(deep), '#6e4a50', { at: [0, 0.02, 0] }), ...[0, 1, 2, 3].map(i => part(new CylinderGeometry(0.05, 0.05, 1.3 + i * 0.3, 6), '#4a3040', { at: [-0.5 + i * 0.32, 1.3, -0.3] }))]), dusk), eye); eye.position.set(0, -0.62, 0.66);
  const limb = weld([part(new CylinderGeometry(0.20, 0.15, 3.3, 10), '#4a3040', { at: [1.42, 0.55, 0], turn: [0, 0, -1.16] }), part(new SphereGeometry(0.27, 14, 10), '#6e4a50', { at: [2.92, 1.22, 0] }), part(new CylinderGeometry(0.17, 0.07, 6.0, 10), '#4a3040', { at: [3.55, -1.72, 0], turn: [0, 0, 0.21] })]);
  legs.forEach((one, i) => { one.rotation.y = i * Math.PI * 2 / 3 + 0.55; one.add(solid(limb, dusk)); }); beast.add(top, ...legs); beast.scale.setScalar(1.22); scene.add(beast);
  // 目からのびる、探す光
  const cone = new CylinderGeometry(0.10, 3.3, 15, 40, 1, true).translate(0, -7.5, 0), beam = new Mesh(cone, new ShaderMaterial({ uniforms: { ...page, glow, power: { value: 1 } }, side: DoubleSide, transparent: true, depthWrite: false,
    vertexShader: 'varying float vAt; varying vec3 vN, vE; void main() { vec4 e = modelViewMatrix * vec4(position, 1.0); vAt = -position.y / 15.0; vN = normalMatrix * normal; vE = -e.xyz; gl_Position = projectionMatrix * e; }',
    fragmentShader: `${PAGE}\nuniform vec3 glow; uniform float power; varying float vAt; varying vec3 vN, vE; void main() { vec2 p = paper(); if (p.y > brim(4, p.x) || p.y < brim(5, p.x)) discard; float f = abs(dot(normalize(vN), normalize(vE))); gl_FragColor = vec4(mix(glow, vec3(1.0), 0.40), power * 0.42 * f * f * pow(1.0 - vAt, 1.3)); }` })); scene.add(beam);
  const v = new Vector3(), [BLUE, AMBER, RED] = [new Vector3(0.45, 0.72, 1.0), new Vector3(1.0, 0.72, 0.18), new Vector3(1.0, 0.16, 0.12)];
  return {
    scene, eye, beast,
    /** alarm：0 はいつもの青、1 で黄、2 で赤。aim：昇降機のほうへ、光を向ける */
    tick(time: number, alarm: number, aim: number, slim: boolean, far: number) {
      const pace = time * 0.55; beast.position.set(slim ? far : far + 0.7 * Math.sin(time * 0.10), (slim ? 2.7 : 3.35) + 0.10 * Math.sin(pace * 2), slim ? -25 : -17); beast.rotation.y = 0.35 + 0.10 * Math.sin(time * 0.13); top.rotation.set(0.05 * Math.sin(pace), 0.5 * Math.sin(time * 0.23) * (1 - aim), 0.04 * Math.cos(pace));
      legs.forEach((one, i) => { const k = Math.max(0, Math.sin(pace + i * 2.09)); one.position.y = 0.36 * k * k; one.rotation.z = 0.05 * k; });
      if (alarm < 1) glow.value.copy(BLUE).lerp(AMBER, alarm); else glow.value.copy(AMBER).lerp(RED, alarm - 1);
      eye.getWorldPosition(beam.position); v.set(mix(-2.5 + 6.5 * Math.sin(time * 0.37), 0.2, aim), mix(-4.6, -1.8, aim), mix(-9 + 3 * Math.cos(time * 0.29), 0.4, aim)).sub(beam.position); beam.quaternion.setFromUnitVectors(DOWN, v.normalize()); beam.material.uniforms.power.value = 1 + 0.9 * aim; beam.scale.set(1 - 0.30 * aim, 1 + 0.35 * aim, 1 - 0.30 * aim);
    },
  };
}
const DOWN = new Vector3(0, -1, 0);

/** 昇降機の籠。真ん中が原点で、高さは 3.4。うしろを 4 本のレールが通る */
export function cage() {
  const skin = gel({ chapter: 4 }), lit = gel({ chapter: 4, lamp: true }), all = new Group(), [FRAME, PLATE, RAIL] = ['#e9dcc2', '#c8512a', '#5a3346'];
  const bars = [...[-1, 1].flatMap(x => [-1, 1].map(z => part(slab(0.13, 3.1, 0.13, 0.03), FRAME, { at: [x * 1.28, 0, z * 0.62] }))), part(slab(2.86, 0.20, 1.50, 0.06), PLATE, { at: [0, -1.60, 0] }), part(slab(2.86, 0.24, 1.50, 0.08), PLATE, { at: [0, 1.58, 0] }), ...[-1, 1].map(x => part(slab(0.08, 0.10, 1.24, 0.03), FRAME, { at: [x * 1.28, -0.55, 0] })), part(slab(2.5, 0.10, 0.08, 0.03), FRAME, { at: [0, -0.55, -0.62] }), ...Array.from({ length: 9 }, (_, i) => part(new CylinderGeometry(0.018, 0.018, 1.0, 6), RAIL, { at: [-1.0 + i * 0.25, -1.05, -0.62] })), ...LANES.map((lane, i) => part(slab(0.30, 0.055, 0.02, 0.01), lane, { at: [-0.90 + i * 0.34, 1.58, 0.76] })), ...[-1, 1].map(x => part(new CylinderGeometry(0.17, 0.17, 0.12, 20).rotateX(deep), RAIL, { at: [x * 0.5, 1.84, -0.2] }))];
  all.add(solid(weld(bars), skin), solid(weld([part(new SphereGeometry(0.10, 16, 12), '#ffd98a', { at: [0, 1.40, 0.30] })]), lit));
  return all;
}
/** 赤い発煙筒の煙。迎えを呼ぶ合図 */
export function smoke() {
  // 1 色で平らに塗る。重なっても境目が見えないので、版画の煙のような、ひとつの形になる
  const all = new Group(), flat = gel({ chapter: 4, lamp: true }), shape = part(new IcosahedronGeometry(1, 3), '#ff3b26'), puffs = Array.from({ length: 34 }, () => { const one = solid(shape, flat); all.add(one); return one; }), stick = solid(part(new CylinderGeometry(0.035, 0.035, 0.34, 10), '#f3ead6', { turn: [0, 0, 1.2] }), gel({ chapter: 4 })); all.add(stick);
  return { all, tick(time: number) { puffs.forEach((one, i) => { const k = (time * 0.085 + i / puffs.length) % 1, wide = 0.05 + 0.62 * k, a = dice(i, 1) * 2 - 1, b = dice(i, 2); one.position.set(-0.14 + k * k * 2.1 + a * wide * 0.9 + 0.10 * Math.sin(time * 0.6 + k * 7), 0.14 + k * 2.9, -0.3 * b); one.scale.setScalar((0.07 + (0.24 + 0.22 * b) * ramp(0, 0.55, k)) * (1 - ramp(0.62, 1, k))); }); } };
}
