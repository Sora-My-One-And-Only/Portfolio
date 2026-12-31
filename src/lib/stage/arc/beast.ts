import { BoxGeometry, CylinderGeometry, DoubleSide, Group, Mesh, ShaderMaterial, SphereGeometry, Vector3, type Vector3Tuple, type Vector4 } from 'three';
import { mix } from '../maths';
import { band, bit, fuse, lathe, slab, taper } from '../parts';
import { page, PAGE } from './ground';
import type { Looks } from './looks';
import { METAL, ORANGE, PAINT, RUBBER, STEEL } from './stock';
import { halos, type Print, solid } from './tone';

const TAU = Math.PI * 2, HALF = Math.PI / 2, [PLATE, SHADE, IRON] = ['#c9b8a4', '#6a5a60', '#3a2c38'], DOWN = new Vector3(0, -1, 0);
type Place = { at: Vector3Tuple; turn: Vector3Tuple };
/** 脚の面（x と y）の中で、a から b へ渡す部品の、場所と向き（形は、+y へのびる） */
const link = ([ax, ay]: [number, number], [bx, by]: [number, number], z = 0): Place & { long: number } => ({ at: [ax, ay, z], turn: [0, 0, Math.atan2(-(bx - ax), by - ay)], long: Math.hypot(bx - ax, by - ay) });
/** 油圧の筒と、光る棒 */
const piston = (a: [number, number], b: [number, number], z: number, r: number) => { const { long, ...place } = link(a, b, z); return [bit(lathe([[0.001, 0], [r, 0.02], [r, long * 0.52], [r * 1.18, long * 0.53], [r * 1.18, long * 0.58], [r * 0.6, long * 0.59], [0.001, long * 0.59]], 18), SHADE, place, 0.45, PAINT), bit(new CylinderGeometry(r * 0.5, r * 0.5, long * 0.46, 14).translate(0, long * 0.77, 0), '#e6e2dc', place, 0.86, METAL), bit(new SphereGeometry(r * 1.05, 14, 10), IRON, { at: [a[0], a[1], z] }, 0.5, METAL), bit(new SphereGeometry(r * 1.05, 14, 10), IRON, { at: [b[0], b[1], z] }, 0.5, METAL)]; };
/** 軸受け：円盤・ふた・まわりのねじ */
const joint = (x: number, y: number, r: number, wide: number, tint: string) => [bit(lathe([[0.001, -wide / 2], [r * 0.90, -wide / 2], [r, -wide / 2 + 0.03], [r, wide / 2 - 0.03], [r * 0.90, wide / 2], [0.001, wide / 2]], 36).rotateX(HALF), tint, { at: [x, y, 0] }, 0.44, PAINT), ...[-1, 1].flatMap(s => [bit(lathe([[0.001, 0], [r * 0.62, 0], [r * 0.62, 0.035], [r * 0.52, 0.055], [0.001, 0.060]], 30).rotateX(s * HALF), PLATE, { at: [x, y, s * wide / 2] }, 0.44, PAINT), ...Array.from({ length: 8 }, (_, i) => bit(new SphereGeometry(r * 0.075, 8, 6), STEEL, { at: [x + Math.cos(i / 8 * TAU) * r * 0.78, y + Math.sin(i / 8 * TAU) * r * 0.78, s * (wide / 2 + 0.004)] }, 0.6, METAL))])];

/** 1 本の脚：付け根・太い腕・ひざ・長いすね・三つ又の足 */
function leg() {
  const [hip, knee, foot] = [[1.36, 0.30], [2.94, 1.26], [4.10, -4.42]] as [number, number][], arm = link(hip, knee), shin = link(knee, foot), box = (long: number, w: number, d: number, from: number) => slab(w, long, d, Math.min(w, d) * 0.22).translate(0, from + long / 2, 0);
  return fuse([...joint(...hip, 0.36, 0.62, SHADE), ...joint(...knee, 0.38, 0.52, ORANGE),
    // 腕：2 枚の梁の間に、筋交い
    ...[-0.17, 0.17].map(z => bit(box(arm.long - 0.30, 0.34, 0.075, 0.15).translate(0, 0, z), PLATE, arm, 0.42, PAINT)), ...[0.34, 0.62, 0.90, 1.18, 1.46].map((y, i) => bit(new CylinderGeometry(0.030, 0.030, 0.34, 10).rotateX(HALF).translate(i % 2 ? 0.09 : -0.09, y, 0), STEEL, arm, 0.6, METAL)), bit(box(arm.long * 0.62, 0.16, 0.24, 0.34).translate(0.02, 0, 0), IRON, arm, 0.4, METAL), ...piston([1.52, -0.18], [2.70, 0.86], 0, 0.085),
    // すね：先へ細くなる骨組みと、上半分の装甲・配管・輪
    bit(lathe([[0.001, 0], [0.150, 0.02], [0.165, 0.6], [0.135, 2.6], [0.092, 4.6], [0.080, shin.long - 0.12], [0.001, shin.long - 0.10]], 14), SHADE, shin, 0.42, PAINT), bit(lathe([[0.180, 0.34], [0.262, 0.40], [0.272, 0.62], [0.236, 1.72], [0.176, 2.52], [0.150, 2.54], [0.170, 1.72], [0.200, 0.6]], 20, 0.35, 3.0), PLATE, shin, 0.42, PAINT), bit(lathe([[0.150, 2.72], [0.198, 2.76], [0.192, 3.10], [0.152, 3.92], [0.128, 3.94], [0.140, 3.1]], 18, 0.35, 3.0), PLATE, shin, 0.42, PAINT),
    ...[0.30, 2.62, 4.02, 4.98].map((y, i) => bit(band([0.190, 0.170, 0.128, 0.104][i], 0.075, 0.034, 24).translate(0, y, 0), i % 2 ? ORANGE : IRON, shin, 0.44, i % 2 ? PAINT : METAL)), bit(taper([[-0.20, 0.10, 0.16], [-0.27, 0.90, 0.12], [-0.22, 2.0, 0.10], [-0.16, 3.2, 0.06], [-0.12, 4.1, 0.0]], () => 0.034, 44, 8), RUBBER, shin, 0.3), ...piston([2.78, 0.62], [3.34, -1.55], 0.30, 0.060),
    // 足：開いた爪
    ...joint(foot[0], foot[1], 0.17, 0.26, IRON), ...[0.2, 2.3, 4.4].map(a => bit(taper([[foot[0], foot[1] - 0.02, 0], [foot[0] + Math.cos(a) * 0.34, foot[1] - 0.08, Math.sin(a) * 0.34], [foot[0] + Math.cos(a) * 0.62, foot[1] - 0.44, Math.sin(a) * 0.62]], t => 0.115 * (1 - 0.72 * t), 16, 8, 0.7), PLATE, {}, 0.42, PAINT))]);
}
/** 胴：分かれた装甲を並べた円盤・上の観測の塔・下の眼の台 */
function hull() {
  const ring = (rows: [number, number][], many: number, gap: number, from: number, tint: string) => Array.from({ length: many }, (_, i) => bit(lathe(rows, 8, from + (i + gap / 2) / many * TAU, TAU / many * (1 - gap)), tint, {}, 0.42, PAINT));
  return fuse([
    // 地：下の鉢と、上の丸屋根
    bit(lathe([[0.001, -0.74], [0.62, -0.74], [0.70, -0.66], [1.10, -0.56], [1.62, -0.34], [2.02, -0.10], [2.06, 0.02], [1.96, 0.10], [1.56, 0.30], [1.02, 0.56], [0.66, 0.70], [0.001, 0.72]], 72), IRON, {}, 0.40, METAL),
    ...ring([[1.70, 0.18], [2.12, 0.08], [2.26, -0.02], [2.24, -0.12], [2.02, -0.22], [1.98, -0.16], [2.10, -0.06], [2.04, 0.02], [1.68, 0.12]], 14, 0.10, 0, PLATE), ...ring([[1.02, 0.58], [1.10, 0.64], [1.62, 0.36], [1.68, 0.26], [1.60, 0.26], [1.04, 0.54]], 10, 0.12, 0.2, PLATE), ...ring([[1.96, -0.24], [1.90, -0.32], [1.42, -0.54], [1.34, -0.52], [1.40, -0.44], [1.90, -0.20]], 14, 0.14, 0.1, SHADE),
    ...Array.from({ length: 28 }, (_, i) => bit(new SphereGeometry(0.026, 8, 6), STEEL, { at: [Math.cos((i + 0.5) / 28 * TAU) * 1.90, 0.150, Math.sin((i + 0.5) / 28 * TAU) * 1.90] }, 0.6, METAL)), bit(band(0.90, 0.10, 0.05, 48), ORANGE, { at: [0, 0.66, 0] }, 0.44, PAINT),
    // 上：塔・皿・棒の群れ
    bit(lathe([[0.001, 0.66], [0.56, 0.66], [0.58, 0.72], [0.52, 0.92], [0.44, 1.00], [0.001, 1.02]], 36), PLATE, {}, 0.42, PAINT), ...Array.from({ length: 10 }, (_, i) => bit(slab(0.035, 0.18, 0.05, 0.010), RUBBER, { at: [Math.cos(i / 10 * TAU) * 0.545, 0.81, Math.sin(i / 10 * TAU) * 0.545], turn: [0, -i / 10 * TAU, 0] }, 0.3)), ...([[-0.22, 0.10, 1.50], [0.02, -0.16, 1.95], [0.20, 0.14, 1.25]] as const).flatMap(([x, z, h]) => [bit(new CylinderGeometry(0.016, 0.026, h, 8), STEEL, { at: [x, 1.0 + h / 2, z] }, 0.6, METAL), bit(new SphereGeometry(0.045, 12, 8), ORANGE, { at: [x, 1.0 + h, z] }, 0.4), ...[0.45, 0.62, 0.78].map((k, i) => bit(new BoxGeometry(0.30 - i * 0.07, 0.014, 0.014), STEEL, { at: [x, 1.0 + h * k, z] }, 0.6, METAL))]),
    bit(lathe([[0.02, 0], [0.16, 0.02], [0.32, 0.10], [0.42, 0.22], [0.40, 0.22], [0.30, 0.12], [0.15, 0.045], [0.02, 0.03]], 34), PLATE, { at: [-0.62, 1.10, 0.05], turn: [0.35, 0, 0.75] }, 0.42, PAINT), bit(new CylinderGeometry(0.03, 0.04, 0.46, 10), STEEL, { at: [-0.50, 0.92, 0.05], turn: [0, 0, 0.35] }, 0.6, METAL), bit(new CylinderGeometry(0.010, 0.010, 0.30, 6), STEEL, { at: [-0.72, 1.24, 0.12], turn: [0.35, 0, 0.75] }, 0.6, METAL),
    // 下：回る台と、眼の筒を抱える腕
    bit(lathe([[0.001, -0.98], [0.40, -0.98], [0.46, -0.92], [0.50, -0.74], [0.001, -0.72]], 36), SHADE, {}, 0.42, PAINT), ...Array.from({ length: 5 }, (_, i) => { const a = i * 1.257 + 0.4; return bit(taper([[Math.cos(a) * 0.9, -0.55, Math.sin(a) * 0.9], [Math.cos(a) * 0.80, -0.98 - 0.14 * (i % 3), Math.sin(a) * 0.80], [Math.cos(a) * 0.42, -0.90, Math.sin(a) * 0.42]], () => 0.030, 20, 8), RUBBER, {}, 0.3); }),
  ]);
}
/** 眼の筒：重なった輪の奥の、明かり。前は +z */
const barrel = () => { const face = (rows: [number, number][]) => lathe(rows, 40).rotateX(HALF); return fuse([bit(face([[0.001, -0.34], [0.30, -0.34], [0.36, -0.28], [0.38, 0.10], [0.44, 0.12], [0.44, 0.24], [0.40, 0.27], [0.34, 0.25], [0.34, 0.12], [0.001, 0.10]]), SHADE, {}, 0.44, PAINT), bit(face([[0.44, 0.13], [0.475, 0.15], [0.475, 0.21], [0.44, 0.23]]), ORANGE, {}, 0.44, PAINT), ...Array.from({ length: 12 }, (_, i) => bit(slab(0.035, 0.050, 0.30, 0.008), IRON, { at: [Math.cos(i / 12 * TAU) * 0.385, Math.sin(i / 12 * TAU) * 0.385, -0.10], turn: [0, 0, i / 12 * TAU] }, 0.5, METAL)), ...[-1, 1].map(s => bit(slab(0.09, 0.62, 0.16, 0.03), PLATE, { at: [s * 0.50, 0.18, -0.06] }, 0.42, PAINT))]); };

const VEIL = `${PAGE}\nuniform vec3 glow; uniform float power, open; varying float vAt; varying vec3 vN, vE; varying vec2 vC;`;
/** 遠くを歩く、3 本脚の大きな機械。pool に、探す光が落ちる場所と強さを書く */
export function beast(looks: Looks, print: Print, pool: { value: Vector4 }) {
  const all = new Group(), body = new Group(), top = new Group(), legs = [0, 1, 2].map(() => new Group()), iron = looks.tool(print), glow = { value: new Vector3(0.45, 0.72, 1.0) }, inside = 'vec2 p = paper(); if (p.y > brim(4, p.x) || p.y < brim(5, p.x)) discard;';
  // 眼：奥ほど白い、重なった輪
  const eye = new Mesh(new CylinderGeometry(0.36, 0.36, 0.02, 40).rotateX(HALF), new ShaderMaterial({ uniforms: { ...page, glow }, vertexShader: 'varying vec2 vC; void main() { vC = position.xy / 0.36; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `${PAGE}\nuniform vec3 glow; varying vec2 vC; void main() { ${inside} float r = length(vC), a = atan(vC.y, vC.x), line = smoothstep(0.03, 0.0, abs(r - 0.74)) + smoothstep(0.025, 0.0, abs(r - 0.52)), fin = 0.86 + 0.14 * step(0.5, fract(a * 1.9099)); vec3 c = mix(vec3(1.0), glow, smoothstep(0.05, 0.62, r)); c *= mix(1.0, 0.55 * fin, smoothstep(0.50, 0.95, r)); gl_FragColor = vec4(c * (1.0 - 0.45 * line), 1.0); }` })), snout = new Group(); snout.add(solid(barrel(), iron), eye); eye.position.z = 0.15; snout.position.set(0, -1.10, 0.30); snout.rotation.x = 0.55;
  const lens = halos([{ at: [0, 0, 0.30], size: 1.7, hue: '#ffffff', power: 0.75 }], print), hue = lens.geometry.getAttribute('hue'); snout.add(lens);
  const limb = leg(); legs.forEach((one, i) => { one.rotation.y = i * TAU / 3 + 0.55; one.add(solid(limb, iron)); }); top.add(solid(hull(), iron), snout); body.add(top, ...legs); body.scale.setScalar(1.20); all.add(body);
  // 眼からのびる、探す光
  const cone = new CylinderGeometry(0.16, 3.3, 15, 48, 1, true).translate(0, -7.5, 0), beam = new Mesh(cone, new ShaderMaterial({ uniforms: { ...page, glow, power: { value: 1 }, open: { value: 0 } }, side: DoubleSide, transparent: true, depthWrite: false,
    vertexShader: 'varying float vAt; varying vec3 vN, vE; varying vec2 vC; void main() { vec4 e = modelViewMatrix * vec4(position, 1.0); vAt = -position.y / 15.0; vC = position.xz; vN = normalMatrix * normal; vE = -e.xyz; gl_Position = projectionMatrix * e; }',
    fragmentShader: `${VEIL} void main() { ${inside} float f = abs(dot(normalize(vN), normalize(vE))); gl_FragColor = vec4(mix(glow, vec3(1.0), 0.40), power * 0.40 * mix(f * f * f, 0.60 * smoothstep(0.0, 0.16, f), open) * pow(1.0 - vAt, 1.3)); }` }));
  const v = new Vector3(), [BLUE, AMBER, RED] = [new Vector3(0.45, 0.72, 1.0), new Vector3(1.0, 0.72, 0.18), new Vector3(1.0, 0.16, 0.12)];
  return {
    all, body, eye, beam,
    /** alarm：0 はいつもの青、1 で黄、2 で赤。aim：昇降機のほうへ、光を向ける */
    tick(time: number, alarm: number, aim: number, slim: boolean, far: number) {
      const pace = time * 0.55; body.position.set(slim ? far : far + 0.7 * Math.sin(time * 0.10), (slim ? 2.7 : 3.35) + 0.10 * Math.sin(pace * 2), slim ? -25 : -17); body.rotation.y = 0.35 + 0.10 * Math.sin(time * 0.13); top.rotation.set(0.05 * Math.sin(pace), 0.5 * Math.sin(time * 0.23) * (1 - aim), 0.04 * Math.cos(pace));
      legs.forEach((one, i) => { const k = Math.max(0, Math.sin(pace + i * 2.09)); one.position.y = 0.36 * k * k; one.rotation.z = 0.05 * k; });
      if (alarm < 1) glow.value.copy(BLUE).lerp(AMBER, alarm); else glow.value.copy(AMBER).lerp(RED, alarm - 1); const { x, y, z } = glow.value; for (let i = 0; i < 4; i++) hue.setXYZ(i, x * 0.8, y * 0.8, z * 0.8); hue.needsUpdate = true;
      eye.getWorldPosition(beam.position); v.set(mix(-2.5 + 6.5 * Math.sin(time * 0.37), 0.2, aim), mix(-3.4, -1.8, aim), mix(-9 + 3 * Math.cos(time * 0.29), 0.4, aim)); pool.value.set(v.x, v.y, v.z, 0.30 + 0.1 * aim); v.sub(beam.position); beam.quaternion.setFromUnitVectors(DOWN, v.normalize()); beam.material.uniforms.power.value = 1 + 0.5 * aim; beam.material.uniforms.open.value = aim; /* こちらを向くと、筒を真横から見なくなるので、縁の明るさに頼らない */ beam.scale.set(1 - 0.30 * aim, 1 + 0.35 * aim, 1 - 0.30 * aim);
      snout.rotation.set(0.55 + 0.10 * Math.sin(time * 0.29), 0.25 * Math.sin(time * 0.37), 0);
    },
  };
}
