import { BufferAttribute, type BufferGeometry, Color, Group, Mesh, SphereGeometry, type Vector3Tuple } from 'three';
import { clay } from '../clay';
import { dice, mix, ramp } from '../maths';
import { band, bit, fuse, leaf, lump, solid, taper } from '../parts';
import { type Hair, peltOn } from '../pelt';
import { KIND, type Wear } from '../weave';
import { NEAR, skin } from './look';
import { pelt } from './pelt';

export interface Hound { /** 立ち上がる・しっぽを振る・首をかしげる（0〜1） */ up: number; wag: number; tilt: number; look: number }
/** 銀の毛・明るい毛（胸・頬・脚）・背すじの濃い毛・鼻先 */
const [SILVER, LIGHT, SADDLE, NIGHT] = ['#8d929b', '#d9d6cf', '#3a3f4a', '#1c1e24'].map(one => new Color(one));
const c = new Color();
/** 場所ごとの、毛の色と長さ。色は頂点に、長さは uv の x に入れる */
function dress(shape: BufferGeometry, fur: (x: number, y: number, z: number, up: number) => [tone: Color, long: number]) {
  if (!shape.getAttribute('color')) shape.setAttribute('color', new BufferAttribute(new Float32Array(shape.getAttribute('position').count * 3), 3));
  const [spot, normal, tint, uv] = ['position', 'normal', 'color', 'uv'].map(name => shape.getAttribute(name));
  for (let i = 0; i < spot.count; i++) { const [x, y, z] = [spot.getX(i), spot.getY(i), spot.getZ(i)], [tone, long] = fur(x, y, z, normal.getY(i)); tint.setXYZ(i, tone.r, tone.g, tone.b); uv.setXY(i, long, KIND.fur); }
  return shape;
}
const blend = (...list: [Color, number][]) => { c.copy(SILVER); list.forEach(([tone, k]) => c.lerp(tone, Math.min(1, Math.max(0, k)))); return c; };
/** 毛のむら。同じ色が、広く続かないようにする */
const patch = (x: number, y: number, z: number) => 0.5 + 0.25 * Math.sin(x * 23 + y * 9) * Math.sin(y * 17 - z * 21) + 0.25 * Math.sin(z * 31 + x * 13 + y * 5);

/** 大きな銀の狼。うさぎのとなりに、すわっている。前は -z、足もとが原点、座った高さは 1.25 m */
export async function wolf(rest: () => Promise<void>, wear: Wear, small = false) {
  const W = '#ffffff', all = new Group(), trunk = new Group(), head = new Group(), tail = new Group();
  const body = dress(lump(await clay([
    { a: [0, 0.250, 0.190], r: 0.215, size: [1.02, 0.96, 1.06], color: W }, { a: [0, 0.36, 0.10], b: [0, 0.74, -0.09], r: 0.200, r2: 0.170, color: W, k: 0.12 }, { a: [0, 0.60, -0.185], r: 0.150, size: [0.95, 1.40, 0.90], color: W, k: 0.08 }, { a: [0.075, 0.70, -0.10], r: 0.120, size: [0.9, 1.25, 1], color: W, twin: true, k: 0.08 }, { a: [0, 0.78, -0.11], b: [0, 0.98, -0.20], r: 0.150, r2: 0.112, color: W, k: 0.09 },
    { a: [0.098, 0.56, -0.17], b: [0.100, 0.075, -0.235], r: 0.066, r2: 0.041, color: W, twin: true, k: 0.06 }, { a: [0.100, 0.036, -0.268], r: 0.050, size: [1, 0.72, 1.45], color: W, twin: true, k: 0.03 }, { a: [0.165, 0.225, 0.075], r: 0.150, size: [0.66, 1.05, 1.22], color: W, twin: true, k: 0.06 }, { a: [0.185, 0.075, 0.120], b: [0.192, 0.042, -0.115], r: 0.050, r2: 0.043, color: W, twin: true, k: 0.05 }], 0.0175, rest)), (x, y, z, up) => {
    const back = ramp(-0.05, 0.12, z + (y - 0.6) * 0.42 + 0.03 * patch(x, y, z)) * ramp(0.24, 0.05, Math.abs(x)) * ramp(0.16, 0.40, y), low = ramp(0.30, 0.10, y), chest = ramp(-0.10, -0.24, z) * ramp(0.35, 0.5, y), neck = ramp(0.66, 0.84, y);
    return [blend([LIGHT, low * 0.75], [LIGHT, chest * 0.85], [SADDLE, back * (0.74 + 0.26 * patch(x * 1.7, y, z))], [LIGHT, 0.14 * patch(z, x, y) * neck]), ramp(0.006, 0.060, Math.abs((y - 0.865) * 0.868 - (z + 0.150) * 0.497)) * mix(0.42, 1, ramp(0.10, 0.34, y)) * (1 + 0.45 * neck) * (1 - 0.72 * ramp(0.12, 0.04, y)) * (1 - 0.2 * Math.max(0, -up))];
  });
  const skull = dress(lump(await clay([{ a: [0, 0.035, 0.0], r: 0.112, size: [1.02, 0.92, 1.10], color: W }, { a: [0, 0.012, -0.095], b: [0, -0.014, -0.232], r: 0.062, r2: 0.036, color: W, k: 0.05 }, { a: [0, -0.034, -0.110], b: [0, -0.046, -0.205], r: 0.040, r2: 0.024, color: W, k: 0.02 }, { a: [0.074, -0.020, 0.010], r: 0.066, size: [0.85, 1.15, 0.95], color: W, twin: true, k: 0.05 }, { a: [0.042, 0.070, -0.075], r: 0.026, size: [1.1, 0.7, 1], color: W, twin: true, k: 0.03 }], 0.0115, rest)), (x, y, z) => {
    const nose = ramp(-0.10, -0.20, z), top = ramp(0.02, 0.09, y + 0.12 * Math.min(0, z + 0.05)), side = ramp(0.045, 0.09, Math.abs(x)), mask = Math.exp(-(((Math.abs(x) - 0.03) / 0.022) ** 2)) * ramp(0.03, -0.06, z);
    return [blend([SADDLE, top * 0.8 * (1 - side * 0.4)], [LIGHT, side * (1 - top) * 0.9 * ramp(0.05, 0.0, z)], [LIGHT, ramp(0.0, -0.03, y) * 0.9 * ramp(0.06, 0.01, z)], [SADDLE, mask * top * 0.5]), (0.34 + 0.75 * side * ramp(0.10, -0.03, z - 0.02) + 0.5 * ramp(0.03, 0.11, z)) * (1 - 0.72 * nose) * (1 - 0.95 * Math.exp(-(((Math.abs(x) - 0.054) ** 2 + (y - 0.050) ** 2 + (z + 0.106) ** 2) / 0.00055)))];
  });
  // しっぽは、地面を回りこんで、足もとへ
  const brush = dress(lump(taper([[0, 0.02, -0.04], [0.09, -0.01, 0.12], [0.26, -0.035, 0.20], [0.44, -0.045, 0.13], [0.53, -0.050, 0.00]], t => (0.050 + 0.040 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.72) * (1 - t * 0.45)) * Math.sqrt(Math.max(0.0004, 1 - ramp(0.80, 1, t) ** 2)), 44, 18)), (x, y, z, up) => [blend([SADDLE, up * 0.7 * (0.5 + 0.5 * patch(x, y, z))], [NIGHT, ramp(0.44, 0.52, x) * 0.8], [LIGHT, ramp(0, -0.8, up) * 0.6]), 1.15 - 0.3 * ramp(0.1, 0, x)]);
  const ear = (s: number) => dress(lump(leaf((u, v) => { const w = (u - 0.5) * 0.098 * Math.sqrt(Math.max(0, 1 - v)) * (1 + 0.35 * v), k = 1 - (2 * u - 1) ** 2; return [s * (0.066 + 0.030 * v) + w, 0.092 + 0.130 * v, 0.022 + 0.020 * v + 0.030 * k * (1 - v * 0.6)]; }, 12, 12, 0.012)), (x, y) => [blend([SADDLE, 0.85 * ramp(0.10, 0.17, y)]), 0.26 + 0.2 * dice(Math.round(x * 90), Math.round(y * 90))]);
  await rest();
  const under = skin({ ...NEAR, shade: true, paint: 'base *= 0.42;' }), coat = pelt({ shade: true, every: true, long: 0.058, grow: 'uv.x', layers: small ? 8 : 18, thick: 0.50, streak: 5.2, lie: 1.35, root: 0.36, comb: 'vec3(position.x * 0.8, -1.0, 0.75)', paint: 'diffuseColor.rgb *= 0.80 + 0.40 * texture(grain, vSpot * 0.7).r;' }), short = pelt({ shade: true, every: true, long: 0.040, grow: 'uv.x', layers: small ? 6 : 13, thick: 0.42, streak: 4.2, lie: 1.3, root: 0.42, comb: 'vec3(position.x * 1.2, -0.55, 1.0)', paint: 'diffuseColor.rgb *= 0.84 + 0.34 * texture(grain, vSpot * 0.9).r;' });
  const furry = (home: Group, shape: BufferGeometry, hair: Hair) => { const one = solid(shape, under); peltOn(one, hair); home.add(one); };
  furry(trunk, body, coat); furry(head, fuse([skull, ear(-1), ear(1)]), short); furry(tail, brush, coat);
  // 目・鼻・口の線と、古い革の首輪
  const gear = skin({ ...NEAR, shade: true, parts: true, wear, fine: 1.4 }), eyes = skin({ ...NEAR, parts: true, paint: 'vec2 q = vUv; float r = length(vSpot.xy - vec2(sign(vSpot.x) * 0.055, 0.050)) / 0.0145; base = mix(vec3(0.62, 0.30, 0.05), vec3(0.006), smoothstep(0.52, 0.42, r) + smoothstep(0.86, 0.98, r)); gloss = 0.92; metal = 0.0;' });
  head.add(solid(fuse([bit(new SphereGeometry(0.0215, 18, 14), '#0c0d10', { at: [0, -0.004, -0.266], size: [1.15, 0.82, 0.8] }, 0.62), bit(taper([[-0.030, -0.040, -0.190], [-0.016, -0.036, -0.248], [0, -0.030, -0.262], [0.016, -0.036, -0.248], [0.030, -0.040, -0.190]], () => 0.0030, 20, 6), '#0c0d10', {}, 0.4)]), gear), solid(fuse([-1, 1].map(s => bit(new SphereGeometry(0.0150, 18, 14), '#ffffff', { at: [s * 0.055, 0.050, -0.106] as Vector3Tuple }, 0.92))), eyes));
  const collar = new Group(); collar.add(solid(fuse([bit(band(0.166, 0.044, 0.011, 44), '#3a2018', {}, 0.36, KIND.leather), ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return bit(new SphereGeometry(0.0085, 10, 8), '#8f7440', { at: [Math.sin(a) * 0.178, 0, Math.cos(a) * 0.178] }, 0.62, 0.92 + KIND.steel); })]), gear)); collar.position.set(0, 0.865, -0.150); collar.rotation.x = -0.52;
  head.position.set(0, 1.045, -0.215); tail.position.set(0, 0.105, 0.36); trunk.add(collar, head, tail); all.add(trunk);
  return {
    all, head,
    pose({ up, wag, tilt, look }: Hound, time: number) {
      const breath = Math.sin(time * 1.9); trunk.scale.set(1 + 0.007 * breath, 1 + 0.045 * up, 1 + 0.004 * breath); trunk.rotation.x = -0.09 * up; trunk.position.y = 0.025 * up;
      head.rotation.set(0.04 + 0.022 * breath + 0.20 * up, look, 0.34 * tilt); tail.rotation.set(0, 0.26 * Math.sin(time * (0.9 + 11 * wag)) * (0.22 + 1.5 * wag), 0.10 * wag);
    },
    drop() { all.traverse(one => { if (one instanceof Mesh) one.geometry.dispose(); }); [under, coat, short, gear, eyes].forEach(one => one.dispose()); },
  };
}
