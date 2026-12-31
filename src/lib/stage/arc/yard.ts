import { DoubleSide, Mesh, PlaneGeometry, Scene, ShaderMaterial, type Vector3Tuple, Vector4 } from 'three';
import { rock } from '../forge';
import { clamp, dice, fbm, noise } from '../maths';
import { bit, fuse, loft } from '../parts';
import { type Dress, worn } from '../skins';
import { stuff } from '../stuff';
import { beast } from './beast';
import { page, PAGE } from './ground';
import type { Looks } from './looks';
import { DARK, METAL, PAINT, STEEL } from './stock';
import { lamps, printed, solid } from './tone';

const TAU = Math.PI * 2, FLOOR = -3.55;
/** 砂丘の高さ。奥ほど、大きくうねる */
function height(x: number, z: number) {
  const far = clamp((6 - z) / 42), dune = fbm(x * 0.075 + 3, z * 0.12, 4) - 0.46, crest = 1 - Math.abs(noise(x * 0.055 + z * 0.02 + 9, z * 0.085, 7) * 2 - 1);
  return FLOOR + dune * (0.9 + 4.6 * far) + crest * crest * (0.25 + 1.5 * far) + 1.7 * far * far;
}
/** 風に削られた岩の塔：段になった地層と、縦の溝。足もとは、くずれた土で広がる。原点は足もと */
const butte = (seed: number, wide: number, high: number) => loft(58, 40, (t, a): Vector3Tuple => {
  const [c, s] = [Math.cos(a * TAU), Math.sin(a * TAU)], up = Math.min(1, t / 0.86), cap = clamp((t - 0.86) / 0.14), wob = noise(c * 1.5 + seed * 7.1 + 40, s * 1.5 + up * 1.4 + 40, seed), flute = noise(c * 4.6 + seed + 40, s * 4.6 + up * 0.5 + 40, seed + 1), fine = noise(c * 11 + seed + 60, s * 11 + up * 6 + 60, seed + 2);
  const layer = Math.floor(up * high * 1.5 + wob * 2.2), step = dice(layer, seed, 3), lean = 1 - 0.30 * up + 1.2 * (1 - up) ** 5, r = wide * lean * (0.60 + 0.20 * step + 0.42 * wob - 0.26 * flute * (1 - 0.4 * step) + 0.06 * fine) * (1 - cap ** 1.6);
  return [c * r, up * high * (0.92 + 0.12 * wob) + 0.10 * high * Math.sin(cap * Math.PI / 2) * (0.3 + 0.5 * wob), -s * r * 0.86];
});

const LAND = `vec3 landBend = vec3(0.0);
/** 砂：風の筋。向きと大きさの違う 2 枚を、むらで混ぜる（1 枚だけだと、畑の畝に見える） */
void dunes(vec3 p, inout vec3 tone, inout float shine) {
  mat2 r = mat2(0.80, 0.60, -0.60, 0.80); vec2 a = p.xz / SAND, b = r * p.xz / SAND * 0.63 + 0.37; float m = smoothstep(0.36, 0.64, n3(vec3(p.xz * 0.16, 4.0)));
  vec3 s = mix(texture2D(sandArt, a).rgb, texture2D(sandArt, b).rgb, m) * SANDGAIN, o = mix(texture2D(sandOrm, a).rgb, texture2D(sandOrm, b).rgb, m); vec2 u = mix(texture2D(sandNor, a).xy - 0.5, (texture2D(sandNor, b).xy - 0.5) * r, m) * 2.0;
  tone *= mix(vec3(1.0), s, 0.7) * (0.80 + 0.36 * o.b) * (0.90 + 0.2 * n3(vec3(p.xz * 0.5, 8.0))); landBend = vec3(u.x, 0.0, u.y) * 0.75; shine = 0.12;
}
/** 岩：三方向から貼った肌に、地層の帯 */
void cliffs(vec3 p, vec3 n, inout vec3 tone, inout float shine) {
  vec3 w = pow(abs(n), vec3(5.0)), q = p / 4.2; w /= w.x + w.y + w.z; vec3 a = texture2D(rockArt, q.zy).rgb * w.x + texture2D(rockArt, q.xz).rgb * w.y + texture2D(rockArt, q.xy).rgb * w.z, o = texture2D(rockOrm, q.zy).rgb * w.x + texture2D(rockOrm, q.xz).rgb * w.y + texture2D(rockOrm, q.xy).rgb * w.z;
  vec2 x = texture2D(rockNor, q.zy).xy - 0.5, y = texture2D(rockNor, q.xz).xy - 0.5, z = texture2D(rockNor, q.xy).xy - 0.5; landBend = (vec3(0.0, x.y, x.x) * w.x + vec3(y.x, 0.0, y.y) * w.y + vec3(z.x, z.y, 0.0) * w.z) * 2.6;
  float k = p.y * 1.25 + 0.7 * n3(p * 0.4), band = 0.6 * n3(vec3(1.0, k * 1.5, 9.0)) + 0.4 * n3(vec3(5.0, k * 4.2, 3.0)); tone *= a * ROCKGAIN * (0.45 + 0.65 * o.r) * (0.52 + 0.95 * band) * mix(0.55, 1.0, smoothstep(-3.8, -0.5, p.y)); shine = 0.10 + 0.10 * o.b;
}`;

/** 地を這う、風に流れる砂ぼこり */
const DUST = `${PAGE}
varying vec2 vU; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main() { vec2 p = paper(); if (p.y > brim(4, p.x) || p.y < brim(5, p.x)) discard; vec2 q = vU * vec2(9.0, 1.6) - vec2(time * 0.10, 0.0); float d = 0.55 * n(q * 1.0) + 0.30 * n(q * 2.3 + 5.0) + 0.15 * n(q * 5.1 - time * 0.05); float a = smoothstep(0.34, 0.86, d) * smoothstep(0.0, 0.30, vU.y) * smoothstep(1.0, 0.35, vU.y) * smoothstep(0.0, 0.12, vU.x) * smoothstep(1.0, 0.88, vU.x); gl_FragColor = vec4(1.0, 0.640, 0.300, a * 0.42); }`;

/** 黄昏の荒れ地：風紋のある砂丘・段になった岩の塔・半分うまった大きな輪と、遠くを歩く機械。場面の原点は、昇降機の真ん中 */
export function yard(looks: Looks, sand: Dress, stone: Dress) {
  const scene = new Scene(), print = { chapter: 4, duo: 1 as const, haze: 0.016 }, pool = { value: new Vector4(0, 0, 0, 0) }; lamps(scene, { from: [-6.5, 3.6, -7], power: 4.4, key: '#fff0d0', rim: 1.0, fill: 1.0, reach: 17, sky: '#b08ad0', earth: '#6a3020' });
  const head = LAND.replaceAll('SANDGAIN', (sand.gain / 0.30).toFixed(3)).replaceAll('ROCKGAIN', (stone.gain / 0.17).toFixed(3)).replaceAll('SAND', '3.1'), own = { ...worn('sand', sand), ...worn('rock', stone), pool };
  // 探す光が当たった所だけ、明るくなる
  const shine = 'vec3 d = (vWorld - pool.xyz) / vec3(1.0, 2.2, 1.6); lit += vec3(0.9) * pool.w * exp(-dot(d, d) * 0.22);';
  const dune = printed(stuff({ own, head, paint: 'dunes(vWorld, diffuseColor.rgb, gloss);', lean: 'landBend', shine }), print), cliff = printed(stuff({ own, head, paint: 'cliffs(vWorld, normalize(vFace), diffuseColor.rgb, gloss);', lean: 'landBend', shine }), print);
  const land = new PlaneGeometry(96, 64, 150, 110).rotateX(-Math.PI / 2).translate(0, 0, -25), spot = land.getAttribute('position'); for (let i = 0; i < spot.count; i++) spot.setY(i, height(spot.getX(i), spot.getZ(i))); land.computeVertexNormals(); const floor = solid(bit(land, '#d49a64', {}, 0.1), dune); floor.castShadow = false;
  const towers = ([[-25, -34, 3.0, 5.4], [-21.5, -31, 1.9, 3.6], [-18, -35, 2.4, 6.4], [-13.2, -32, 1.5, 3.2], [-9.6, -38, 2.6, 8.6], [-7.2, -33, 1.3, 3.4], [-3.4, -42, 2.2, 5.0], [0.6, -36, 1.7, 5.6], [2.7, -33, 1.2, 2.8], [6.4, -41, 2.8, 7.4], [10.6, -35, 1.6, 4.0], [14.8, -39, 2.6, 6.2], [19.5, -33, 1.9, 3.8], [23, -37, 2.8, 7.0], [27, -34, 2.0, 4.4]] as const).map(([x, z, wide, high], i) => butte(i + 3, wide, high).rotateY(dice(i, 5) * 6).translate(x, height(x, z) - 0.35, z));
  const stones = Array.from({ length: 44 }, (_, i) => { const x = -17 + 34 * dice(i, 7), z = 1 - 21 * dice(i, 8), size = 0.09 + 0.55 * dice(i, 9) ** 4; return bit(rock(i, 2, 0.72, 0.30), '#a5785a', { at: [x, height(x, z) + size * 0.16, z], turn: [0, dice(i, 3) * 6, 0], size }, 0.12); });
  const cliffsOf = solid(fuse([...towers.map(one => bit(one, '#a07a66', {}, 0.12)), ...stones]), cliff);
  // 半分うまった、大きな輪の跡：四角い筒の輪に、継ぎ目の帯
  const hoop = (t: number, a: number, r: number, w: number, d: number): Vector3Tuple => { const k = t * Math.PI * 1.15, [u, v] = [Math.max(-1, Math.min(1, 1.5 * Math.cos(a * TAU))), Math.max(-1, Math.min(1, -1.5 * Math.sin(a * TAU)))], q = r + u * w; return [Math.cos(k) * q, Math.sin(k) * q, v * d]; };
  const wreck = solid(fuse([loft(80, 12, (t, a) => hoop(t, a, 5.2, 0.36, 0.52)), ...Array.from({ length: 13 }, (_, i) => loft(3, 12, (t, a) => hoop((i + 0.5 + (t - 0.5) * 0.16) / 13, a, 5.2, 0.44, 0.60)))].map((one, i) => bit(one, i ? DARK : STEEL, {}, 0.4, i ? METAL : PAINT))), looks.tool(print)); wreck.position.set(11.4, -4.0, -27); wreck.rotation.set(0, -0.5, 0.20);
  const veil = new Mesh(new PlaneGeometry(64, 7, 1, 1), new ShaderMaterial({ uniforms: page, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: DUST, transparent: true, depthWrite: false, side: DoubleSide })); veil.position.set(0, -1.3, -23);
  const walker = beast(looks, print, pool); scene.add(floor, cliffsOf, wreck, veil, walker.all, walker.beam);
  return { scene, eye: walker.eye, beast: walker.body, tick: walker.tick };
}
