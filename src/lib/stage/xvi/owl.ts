import { Color, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, SphereGeometry, Vector3, type Vector3Tuple } from 'three';
import { clay } from '../clay';
import { dice, mix, ramp } from '../maths';
import { bit, fuse, leaf, lump, solid, taper } from '../parts';
import { peltOn } from '../pelt';
import { NEAR, skin } from './look';
import { pelt } from './pelt';

/** 羽 1 枚の形：軸が +y の根もとから -y の先へ走る。長さと幅は、どちらも 1 */
const plume = () => { const one = leaf((u, v) => { const w = 0.5 * Math.sin(Math.min(1, v * 0.86 + 0.14) * Math.PI) ** 0.55 * (1 - 0.25 * v) * (v > 0.98 ? 0.4 : 1); return [(u - 0.5) * 2 * w, -v, 0.10 * Math.sin(v * Math.PI) * 0.5 + 0.10 * (1 - (2 * u - 1) ** 2) - 0.10 * v * v]; }, 6, 9, 0.02), spot = one.getAttribute('position'); const uv = new Float32Array(spot.count * 2); for (let i = 0; i < spot.count; i++) uv.set([spot.getX(i) + 0.5, -spot.getY(i)], i * 2); return fuse([bit(one, '#ffffff')]).setAttribute('uv', new (spot.constructor as never as new (a: Float32Array, n: number) => typeof spot)(uv, 2)); };
interface Place { at: Vector3; out: Vector3; long: number; wide: number; tone: Color; lift: number; /** 羽の先の向き（なければ、下） */ to?: Vector3 }
/** だ円の球の面に、羽を下から順に並べる。at は、向きから、羽の長さ・幅・色を決める（null なら、置かない） */
function rows(mid: Vector3Tuple, size: Vector3Tuple, many: number, from: number, to: number, wide: number, feather: (side: Vector3, k: number, id: number) => Pick<Place, 'long' | 'wide' | 'tone' | 'lift'> | null) {
  const out: Place[] = [];
  for (let j = 0; j < many; j++) {
    const k = j / (many - 1), up = mix(from, to, k), r = Math.sqrt(Math.max(0, 1 - up * up)), count = Math.max(4, Math.round(Math.PI * 2 * r * (size[0] + size[2]) / 2 / wide));
    for (let i = 0; i < count; i++) {
      const a = (i + (j % 2) * 0.5 + (dice(i, j, 5) - 0.5) * 0.3) / count * Math.PI * 2, side = new Vector3(Math.sin(a) * r, up, Math.cos(a) * r), one = feather(side, k, i + j * 97); if (!one) continue;
      out.push({ ...one, at: new Vector3(mid[0] + side.x * size[0], mid[1] + side.y * size[1], mid[2] + side.z * size[2]), out: new Vector3(side.x / size[0], side.y / size[1], side.z / size[2]).normalize() });
    }
  }
  return out;
}

/** 耳の長いふくろう。声を運ぶ。羽は 1 枚ずつ、ほんとうに重ねてある。前は +z */
export async function owl(rest: () => Promise<void>, small = false) {
  const [PALE, SLATE, DEEP, RUST] = ['#cfc8bb', '#5b6373', '#343b4a', '#8b7258'].map(one => new Color(one)), W = '#ffffff', all = new Group(), head = new Group(), eyes = { value: 0 }, tone = (a: Color, b: Color, t: number, id: number) => a.clone().lerp(b, Math.min(1, Math.max(0, t))).multiplyScalar(0.82 + 0.36 * dice(id, 9));
  const places = [
    ...rows([0, 0.27, 0], [0.196, 0.262, 0.180], 15, -0.88, 0.80, 0.050, (side, _k, id) => { const chest = ramp(0.05, 0.45, side.z - Math.abs(side.x) * 0.25); return { long: 0.095 + 0.02 * dice(id, 1), wide: 0.060, lift: 0.16, tone: tone(DEEP, PALE, chest, id) }; }),
    // 尾羽と、たたんだ翼（下から：風切り羽・雨おおい）
    ...Array.from({ length: 7 }, (_, i): Place => ({ at: new Vector3((i - 3) * 0.020, 0.150, -0.140), out: new Vector3((i - 3) * 0.10, 0.25, -1).normalize(), long: 0.30, wide: 0.060, tone: tone(DEEP, SLATE, 0.5, i), lift: 0.02, to: new Vector3((i - 3) * 0.05, -1, -0.42) })),
    ...[-1, 1].flatMap(s => [
      ...Array.from({ length: 9 }, (_, i): Place => { const t = i / 8; return { at: new Vector3(s * (0.208 - 0.030 * t), 0.300 - 0.020 * t, 0.060 - 0.170 * t), out: new Vector3(s * (1 - 0.35 * t), 0.10, 0.25 - 0.95 * t).normalize(), long: 0.250 + 0.07 * t, wide: 0.056, tone: tone(DEEP, SLATE, 0.35 + 0.3 * dice(i, 3), i + 40), lift: 0.01, to: new Vector3(s * -0.10, -1, -0.34) }; }),
      ...rows([s * 0.170, 0.330, -0.018], [0.064, 0.170, 0.140], 7, -0.55, 0.86, 0.050, (side, k, id) => side.x * s < -0.15 ? null : ({ long: mix(0.115, 0.070, k), wide: 0.056, lift: 0.12, tone: tone(SLATE, RUST, 0.55 * dice(id, 4), id) })),
    ]),
  ];
  const quill = skin({ ...NEAR, fill: 3.4, side: DoubleSide, paint: `
    // 羽の軸・細かな羽枝・先の白い縁・横の縞
    float x = abs(vUv.x - 0.5) * 2.0, y = vUv.y, bright = dot(vTint, vec3(0.3, 0.55, 0.15)), barb = sin((y * 1.2 + x * 0.55) * 78.0), e = fwidth(y) * 40.0; base *= 1.0 + 0.16 * barb * clamp(1.4 - e, 0.0, 1.0);
    base = mix(base, base * 0.22, smoothstep(0.60, 0.68, abs(fract(y * 2.2 + 0.12 - x * 0.12) - 0.5) * 2.0) * smoothstep(0.08, 0.35, bright)); base = mix(base, vec3(0.62, 0.58, 0.50) * (0.5 + bright), smoothstep(0.74, 0.95, y + x * 0.10) * 0.55); base = mix(base, base * 0.45, smoothstep(0.09, 0.03, x) * (1.0 - y)); base *= 0.55 + 0.45 * smoothstep(0.0, 0.5, y); gloss = 0.22;` });
  const feathers = new InstancedMesh(plume(), quill, places.length), m = new Matrix4(), [x, y, z] = [new Vector3(), new Vector3(), new Vector3()];
  places.forEach(({ at, out, long, wide, tone: paint, lift, to }, i) => { y.copy(to ?? y.set(0, -1, 0)); y.addScaledVector(out, -y.dot(out)).normalize().addScaledVector(out, lift + 0.05 * (dice(i, 7) - 0.5)).normalize().negate(); x.crossVectors(y, out).normalize(); z.crossVectors(x, y); feathers.setMatrixAt(i, m.makeBasis(x.multiplyScalar(wide), y.multiplyScalar(long), z.multiplyScalar(wide)).setPosition(at)); feathers.setColorAt(i, paint); });
  await rest();
  const skull = lump(await clay([{ a: [0, 0.10, 0], r: 0.172, size: [1.10, 0.94, 0.96], color: W }, { a: [0.076, 0.095, 0.095], r: 0.090, size: [1, 1.08, 0.72], color: W, twin: true, k: 0.03 }], 0.014, rest)), W3 = 'vec3(0.60, 0.57, 0.51)', down = skin({ ...NEAR, paint: 'base = vec3(0.10, 0.11, 0.14);' });
  // 顔：目から外へ向かって生える、細かな羽。ふちが暗く、眉は白い
  const mask = `vec3 q = vSpot - vec3(sign(vSpot.x) * 0.076, 0.100, 0.0); float d = length(q.xy * vec2(1.0, 0.94)), front = smoothstep(0.02, 0.09, vSpot.z), brow = smoothstep(0.026, 0.0, abs(q.y - 0.060 - 0.45 * (abs(vSpot.x) - 0.05))) * smoothstep(0.0, 0.02, vSpot.y - 0.1); vec3 far = mix(vec3(0.075, 0.085, 0.115), vec3(0.21, 0.17, 0.13), texture(grain, vSpot * 1.3).r * 0.8); vec3 disc = mix(${W3}, vec3(0.30, 0.26, 0.22), 0.5 + 0.5 * sin(d * 260.0)); disc = mix(disc, vec3(0.035, 0.035, 0.045), smoothstep(0.074, 0.086, d)); diffuseColor.rgb = mix(far, disc, front * smoothstep(0.100, 0.090, d)); diffuseColor.rgb = mix(diffuseColor.rgb, ${W3} * 1.1, brow * front);`;
  const face = pelt({ every: true, long: 0.020, layers: small ? 5 : 10, thick: 0.46, streak: 3.6, lie: 1.5, root: 0.55, start: 'vec2 off = vec2(abs(position.x) - 0.076, position.y - 0.105); float eye = length(off);', grow: 'smoothstep(0.050, 0.075, eye + step(position.z, 0.05))', comb: 'vec3(off.x * sign(position.x), off.y, 0.0) * 9.0 * step(0.02, position.z) + vec3(position.x, -0.6, -0.4) * step(position.z, 0.02)', paint: mask });
  const skullOn = solid(skull, down); peltOn(skullOn, face); head.add(skullOn);
  const ears = solid(fuse([-1, 1].map(s => bit(leaf((u, v) => { const w = (u - 0.5) * 0.100 * Math.sin(Math.min(1, v * 0.88 + 0.12) * Math.PI) ** 0.6; return [s * (0.066 + 0.085 * v + 0.04 * v * v) + w, 0.215 + 0.330 * v, -0.005 - 0.05 * v * v + 0.020 * (1 - (2 * u - 1) ** 2)]; }, 10, 16, 0.012), '#ffffff'))), down);
  peltOn(ears, pelt({ every: true, long: 0.020, layers: small ? 5 : 9, thick: 0.46, streak: 4.6, lie: 1.2, root: 0.5, comb: 'vec3(position.x * 0.8, 1.0, -0.2)', paint: `float k = smoothstep(0.23, 0.50, vSpot.y); diffuseColor.rgb = mix(vec3(0.20, 0.165, 0.135), vec3(0.055, 0.060, 0.080), k); diffuseColor.rgb = mix(diffuseColor.rgb, ${W3}, smoothstep(0.024, 0.0, abs(abs(vSpot.x) - 0.066 - (vSpot.y - 0.215) * 0.33)) * 0.45 * step(0.0, vSpot.z + 0.03));` })); head.add(ears);
  // 目：丸いガラスの奥に、筋の入った琥珀色
  const glass = skin({ ...NEAR, head: 'uniform float eyes;', uniforms: { eyes }, paint: 'vec2 q = vSpot.xy - vec2(sign(vSpot.x) * 0.076, 0.105); float r = length(q) / 0.047, a = atan(q.y, abs(q.x) + 1e-4), fibre = 0.5 + 0.5 * sin(a * 46.0 + 3.0 * sin(r * 9.0)); vec3 iris = mix(vec3(0.86, 0.40, 0.045), vec3(0.42, 0.13, 0.012), smoothstep(0.55, 0.98, r) * 0.8 + 0.25 * fibre); base = mix(vec3(0.004), iris, smoothstep(0.42, 0.47, r)); base = mix(base, vec3(0.01), smoothstep(0.90, 0.99, r)); gloss = 0.95; add += mix(iris * 0.20, vec3(0.45, 0.85, 1.0) * 3.4, eyes) * smoothstep(0.42, 0.47, r) * smoothstep(1.0, 0.9, r);' });
  head.add(new Mesh(fuse([-1, 1].map(s => bit(new SphereGeometry(0.047, 26, 18), '#ffffff', { at: [s * 0.076, 0.105, 0.146], size: [1, 1, 0.62] }))), glass));
  const horn = skin({ ...NEAR, parts: true, paint: 'base *= 0.8 + 0.4 * texture(grain, vSpot * vec3(9.0, 2.0, 9.0)).r;' });
  head.add(new Mesh(fuse([bit(taper([[0, 0.092, 0.166], [0, 0.076, 0.214], [0, 0.030, 0.224], [0, 0.004, 0.206]], t => 0.024 * (1 - t) ** 0.62 + 0.0015, 18, 14, 0.86), (_x, py) => new Color('#2a2622').lerp(new Color('#a98a4e'), ramp(0.02, 0.07, py)), {}, 0.55)]), horn));
  const toes = fuse([-1, 1].flatMap(s => [-1, 0, 1].flatMap(k => [bit(taper([[s * 0.072, 0.045, 0.040], [s * 0.072 + k * 0.022, 0.030, 0.090], [s * 0.072 + k * 0.032, 0.004, 0.116]], t => 0.016 - 0.003 * t, 10, 9), '#8d7a55', {}, 0.3), bit(taper([[s * 0.072 + k * 0.032, 0.008, 0.112], [s * 0.072 + k * 0.035, 0.004, 0.136], [s * 0.072 + k * 0.036, -0.022, 0.146]], t => 0.0105 * (1 - t) ** 0.7 + 0.001, 9, 8), '#17171a', {}, 0.6)])));
  head.position.y = 0.47; all.add(feathers, new Mesh(toes, horn), head);
  return { all, head, eyes, drop() { all.traverse(one => { if (one instanceof Mesh) { one.geometry.dispose(); (one.material as ReturnType<typeof skin>).dispose(); } }); } };
}
