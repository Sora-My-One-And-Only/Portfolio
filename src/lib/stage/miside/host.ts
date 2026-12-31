import { BufferAttribute, BufferGeometry, CapsuleGeometry, Group, LatheGeometry, type Material, Quaternion, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three';
import { clays, doll, face, shadowed, type Stance } from '../doll';
import { furs, groom } from '../furs';
import { limb } from '../limb';
import { clamp, mix, ramp } from '../maths';
import { bit, fuse, lathe, leaf, sole } from '../parts';
import { peltOn } from '../pelt';
import { stuff } from '../stuff';
import { KIND } from '../weave';
import { posy } from './curtain';
import type { Looks } from './looks';
import { C, glsl } from './tones';

const [THIGH, SHIN, UPPER, FORE] = [0.33, 0.33, 0.235, 0.225], { knit: KNIT, wool: WOOL, canvas: CLOTH, fur: FUR } = KIND;
/** 頬の、うすい桃色 */
const BLUSH = 'if (vSpot.z < -0.06) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.26, 0.27), 0.62 * smoothstep(0.062, 0.022, length((vec2(abs(vSpot.x) - 0.160, vSpot.y + 0.058)) * vec2(0.82, 1.15))));';
/** みんなで使い回す、粘土の形と、材料 */
export async function makings(rest: () => Promise<void>, looks: Looks, small: boolean) {
  const { skull, trunk } = await clays(rest), { wear } = looks, fur = furs(wear, small, '#ffe6da', { tint: `diffuseColor.rgb *= vec3(1.03, 0.985, 0.95); ${BLUSH}` });
  return { skull, trunk, looks, ...fur,
    /** 胴：編んだ上着と、その下 */
    suit: stuff({ wear, fine: '1.25', paint: `kind = 4; gloss = 0.1; bool low = vSpot.y < 0.045; diffuseColor.rgb = low ? ${glsl(C.navy)} : ${glsl(C.knit)}; if (low) kind = 2; float cable = smoothstep(0.022, 0.014, abs(abs(vSpot.x) - 0.062)); if (!low && vSpot.z < 0.0) diffuseColor.rgb *= 1.0 - 0.22 * cable + 0.40 * cable * smoothstep(-0.2, 0.9, sin(vSpot.y * 210.0 + sign(abs(vSpot.x) - 0.062) * 1.2));` }),
    kit: stuff({ wear, crumple: '0.35', fine: '1.35' }), pleat: stuff({ wear, crumple: '0.0', fine: '1.6', side: 2 }),
  };
}
export type Makings = Awaited<ReturnType<typeof makings>>;
type Pair = [ReturnType<typeof limb>, ReturnType<typeof limb>];
const pipe = (rows: [number, number][], tint: string, gloss = 0.12, kind = 0) => bit(new LatheGeometry(rows.map(([x, y]) => new Vector2(x, y)).reverse(), 24), tint, {}, gloss, kind);
/** ゴム編みの縁：細い輪を、縦の筋の付いた帯にする */
const ribbed = (r: number, h: number, y: number, tint: string) => bit(lathe([[r * 0.92, -h / 2], [r * 1.02, -h / 2 + 0.004], [r * 1.05, 0], [r * 1.02, h / 2 - 0.004], [r * 0.92, h / 2]], 26), tint, { at: [0, y, 0] }, 0.12, KNIT);

/** ひだのある、短いスカート。腰かけると（sit）、座面とももの上に広がる */
function skirt(look: Material) {
  const [rows, round, pleats] = [8, 132, 22], spot = new Float32Array((rows + 1) * (round + 1) * 3), colour = new Float32Array(spot.length), uv = new Float32Array((rows + 1) * (round + 1) * 2), index: number[] = [], shape = new BufferGeometry(), dark = [0.024, 0.036, 0.133], line = [0.86, 0.82, 0.80];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= round; i++) { const o = j * (round + 1) + i, fold = Math.abs((i / round * pleats) % 1 - 0.5) * 2, k = 0.72 + 0.46 * fold, trim = j === rows - 1 ? line : dark; colour.set(trim.map(c => c * k), o * 3); uv.set([0.12, CLOTH], o * 2); if (j < rows && i < round) { const a = o, b = o + round + 1; index.push(a, b, a + 1, a + 1, b, b + 1); } }
  shape.setAttribute('position', new BufferAttribute(spot, 3)); shape.setAttribute('color', new BufferAttribute(colour, 3)); shape.setAttribute('uv', new BufferAttribute(uv, 2)); shape.setIndex(index); const one = shadowed(shape, look), p = new Vector3(), lap = new Vector3(), off = new Vector3(); let was = '';
  return { one, /** ways は、左右のももの向き（胴から見た）。ももが当たる所は、布を外へ押し出す */ sit(bend: number, ways: Vector3[]) {
    const now = `${bend.toFixed(3)}/${ways.map(d => `${d.x.toFixed(3)},${d.y.toFixed(3)},${d.z.toFixed(3)}`).join('/')}`; if (now === was) return; was = now;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= round; i++) {
      const t = j / rows, a = i / round * Math.PI * 2, [s, c] = [Math.sin(a), Math.cos(a)], fold = Math.abs((i / round * pleats) % 1 - 0.5) * 2, long = 0.235 * t, flare = 0.115 * t ** 0.85 + (fold - 0.5) * 0.030 * t; p.set(s * (0.157 + flare), 0.052 - long, -c * (0.143 + flare));
      // 立っているとき：ももが当たる所は、布が外へ押し出される
      if (j) for (let n = 0; n < 2; n++) { const x = (n ? 1 : -1) * 0.086, d = ways[n], far = clamp((p.x - x) * d.x + (p.y + 0.02) * d.y + p.z * d.z, 0, THIGH), thick = 0.070 + 0.054 * ramp(0, 0.10, far) + (fold - 0.5) * 0.010; off.set(p.x - x - d.x * far, p.y + 0.02 - d.y * far, p.z - d.z * far); const l = off.length(); if (l < thick && l > 1e-4) p.addScaledVector(off, (thick - l) / l); }
      // 腰かけたとき：布は座面まで落ちて広がり、ももの上だけ、ふわりと盛り上がる
      if (bend > 0.001) {
        lap.set(s * (0.157 + long * 0.80), 0.052 - 0.108 * ramp(0, 0.42, t) + (fold - 0.5) * 0.014 * t, -c * (0.143 + long * (c > 0 ? 1.12 : 0.42)));
        for (let n = 0; n < 2; n++) { const x = (n ? 1 : -1) * 0.086, d = ways[n], flat = d.x * d.x + d.z * d.z + 1e-4, far = clamp(((lap.x - x) * d.x + lap.z * d.z) / flat, 0, THIGH), side = Math.hypot(lap.x - x - d.x * far, lap.z - d.z * far) / 0.175; if (side < 1) lap.y = Math.max(lap.y, -0.02 + d.y * far + 0.116 - 0.150 * side * side + (fold - 0.5) * 0.010); }
        lap.y -= Math.max(0, -lap.z - 0.335) * 1.3; p.lerp(lap, bend);
      }
      p.toArray(spot, (j * (round + 1) + i) * 3);
    }
    shape.getAttribute('position').needsUpdate = true; shape.computeVertexNormals();
  } };
}

/** 待っている子。珊瑚色の編んだ上着・紺のひだスカート・しまの長い靴下・うさぎの室内履き。長い耳は、水色の花で結んで、ふたつに垂らす。前は -z、足もとが原点、背は 1.6 m（耳は別） */
export function host(make: Makings) {
  const { skull, trunk, fur, hair, paw, down, ear, suit, kit } = make, body = new Group(), head = new Group(), put = (home: Group, look: Material, ...parts: BufferGeometry[]) => { const one = shadowed(fuse(parts), look); home.add(one); return one; }, frock = skirt(make.pleat);
  body.add(shadowed(trunk, suit), frock.one);
  put(body, kit, bit(new TorusGeometry(0.100, 0.031, 12, 40).rotateX(Math.PI / 2 - 0.12), C.knit, { at: [0, 0.418, -0.006], size: [1.08, 1.05, 1.04] }, 0.12, KNIT), bit(lathe([[0.150, -0.026], [0.164, -0.022], [0.168, 0], [0.164, 0.022], [0.150, 0.026]], 44), C.knit, { at: [0, 0.064, 0.002], size: [1.0, 1, 0.92] }, 0.12, KNIT));
  const mug = shadowed(skull, fur); head.add(mug); peltOn(mug, hair); const looksOut = face('#c4475f'); for (const one of looksOut) { const uv = one.getAttribute('uv'); for (let k = 0; k < uv.count; k++) if (uv.getX(k) > 0.8) uv.setX(k, 0.44); } put(head, kit, ...looksOut,
    // 珊瑚色の髪留めの輪と、左の額の、橙色のピン 2 本
    bit(new TorusGeometry(0.266, 0.017, 10, 60, Math.PI * 0.96).rotateZ(Math.PI * 0.02), C.coral, { at: [0, -0.002, -0.046], turn: [-0.20, 0, 0], size: [1.0, 0.985, 1.5] }, 0.62), ...[0, 1].map(i => bit(new CapsuleGeometry(0.0095, 0.062, 5, 10), C.orange, { at: [-0.142 - i * 0.020, 0.132 - i * 0.034, -0.196 + i * 0.012], turn: [0.55, -0.5, 1.02 + i * 0.16] }, 0.66)));
  const sleeve = pipe([[0.001, 0.076], [0.036, 0.070], [0.061, 0.050], [0.080, 0.018], [0.087, -0.018], [0.085, -0.07], [0.084, -0.16], [0.086, -UPPER - 0.02]], C.knit, 0.12, KNIT), sleeve2 = sleeve.clone();
  const fore = () => fuse([pipe([[0.086, 0.02], [0.088, -0.05], [0.085, -0.11], [0.066, -0.150], [0.060, -0.154]], C.knit, 0.12, KNIT), ribbed(0.058, 0.040, -0.168, '#f2694a'), pipe([[0.050, -0.12], [0.047, -FORE - 0.01]], C.fur, 0.12, FUR)]);
  const hand = (s: number) => fuse([bit(new SphereGeometry(0.056, 18, 14), C.fur, { at: [0, -0.022, -0.002], size: [0.98, 1.06, 0.92] }, 0.12, FUR), bit(new SphereGeometry(0.047, 16, 12), C.fur, { at: [0, -0.066, -0.008], size: [1.02, 0.86, 0.92] }, 0.12, FUR), bit(new CapsuleGeometry(0.021, 0.030, 6, 12), C.fur, { at: [s * -0.046, -0.040, -0.022], turn: [0.2, 0, s * -0.55] }, 0.12, FUR)]);
  const arms = [-1, 1].map(s => limb(UPPER, FORE, s < 0 ? sleeve : sleeve2, fore(), hand(s), kit as never)) as Pair;
  // 脚：ももの上は毛、長い靴下は、紺に白い 2 本の線
  const leg = () => limb(THIGH, SHIN, fuse([pipe([[0.082, 0.05], [0.097, -0.03], [0.096, -0.095], [0.090, -0.100]], C.navy, 0.12, CLOTH), pipe([[0.091, -0.09], [0.088, -0.14], [0.084, -0.19]], C.fur, 0.12, FUR), ribbed(0.089, 0.034, -0.190, '#f7ece6'), pipe([[0.086, -0.18], [0.085, -0.26], [0.082, -THIGH - 0.02]], C.navy, 0.12, WOOL)]), fuse([bit(new SphereGeometry(0.083, 20, 14), C.navy, {}, 0.12, WOOL), pipe([[0.082, 0.02], [0.081, -0.06], [0.079, -0.12]], C.navy, 0.12, WOOL), ...[0, 1, 2, 3].map(i => pipe([[0.0795 - i * 0.0042, -0.110 - i * 0.050], [0.0755 - i * 0.0042, -0.162 - i * 0.050]], i % 2 ? C.navy : '#f4e6e0', 0.12, WOOL)), pipe([[0.063, -0.300], [0.058, -SHIN - 0.02]], C.navy, 0.12, WOOL)]),
    fuse([bit(new CapsuleGeometry(0.066, 0.100, 6, 18).rotateX(Math.PI / 2), '#ee8fa2', { at: [0, -0.006, -0.050], size: [1.04, 0.86, 1] }, 0.12, WOOL), bit(new SphereGeometry(0.072, 18, 12), '#ee8fa2', { at: [0, -0.004, -0.110], size: [1.04, 0.86, 0.92] }, 0.12, WOOL), bit(new TorusGeometry(0.060, 0.017, 8, 28).rotateX(Math.PI / 2 - 0.30), '#fff1ea', { at: [0, 0.040, -0.010], size: [1.02, 1, 1.05] }, 0.12, WOOL), ...[-1, 1].flatMap(s => [bit(leaf((u, v) => { const w = Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.08)) ** 0.7; return [s * 0.030 + (u - 0.5) * w * 0.040, 0.036 + v * 0.082, -0.112 + 0.030 * v * v - 0.012 * (1 - (2 * u - 1) ** 2)]; }, 8, 10, 0.014), '#ee8fa2', { turn: [0, 0, s * -0.10] }, 0.12, WOOL), bit(new SphereGeometry(0.0075, 8, 6), '#3a1d3c', { at: [s * 0.030, 0.012, -0.174] }, 0.8)]), bit(new SphereGeometry(0.008, 8, 6), '#c4475f', { at: [0, 0.000, -0.180] }, 0.5), bit(sole(0.262, 0.136, 0.022), '#fbe3dc', { at: [0, -0.042, -0.050] }, 0.15)]), kit as never);
  const legs = [leg(), leg()] as Pair; arms.forEach(one => groom(one.root, paw)); legs.forEach(one => groom(one.root, paw));
  // 耳：横へ出て、花で結び、そのあと、髪のように垂れる
  const ties = [-1, 1].map(() => { const one = shadowed(posy(0.076, 7), kit); head.add(one); return one; }), KNOT = 0.135, LONG = 0.86, step = new Vector3(), mid = new Vector3(), fall = new Vector3();
  const base = doll({ body, head, arms, legs, ear, down, fur: [0.90, 0.80, 0.735], hang(one, i, p, time, low, wind) {
    const s = i ? 1 : -1, spread = p.spread ?? 1, way = (t: number, out: Vector3) => { const k = clamp(ramp(KNOT * 0.8, KNOT + 0.20, t)), curl = Math.sin(Math.PI * clamp((t - KNOT) / (1 - KNOT))); out.set(s * 0.86, 0.60, 0.16); fall.copy(low).add(mid.set(s * (0.40 * (1 - t) * spread + 0.10 * curl), 0, 0.10)); fall.x += s * Math.sin(time * 1.5 + i * 1.7 - t * 2.4) * 0.05 * t; fall.addScaledVector(wind, t * 1.3); out.lerp(fall, k * k * (3 - 2 * k)); };
    one.bend([s * 0.100, 0.198, 0.012], LONG, way, (t, side) => side.set(mix(0.9, 1, t), 0.2 * s * (1 - t), 0.55 * s), t => (t < KNOT ? mix(0.092, 0.040, t / KNOT) : 0.040 + 0.128 * Math.sin(Math.PI * Math.min(1, ramp(KNOT, 1, t) ** 0.72 * 0.93)) ** 0.85) * (t > 0.985 ? 0.4 : 1), t => (t < KNOT ? 0.018 : 0.034) * (1 - 0.55 * t));
    // 結び目の場所を、同じ道をたどって求める
    mid.set(s * 0.100, 0.198, 0.012); for (let k = 0; k < 4; k++) { way(k / 4 * KNOT, step); const keep = mid.clone(); step.normalize(); mid.copy(keep).addScaledVector(step, KNOT * LONG / 4); } ties[i].position.copy(mid).addScaledVector(step, 0.010); ties[i].position.z -= 0.046; ties[i].rotation.set(0.10, Math.PI - s * 0.40, s * 0.2);
  } });
  const ways = [new Vector3(), new Vector3()], back = new Quaternion();
  return { ...base, frock, ties,
    /** sit は、スカートの前の持ち上がり方（0 で立ち、1 で腰かけ） */
    pose(p: Stance & { sit?: number }, time: number) { base.pose(p, time); back.copy(body.quaternion).invert(); legs.forEach((one, i) => ways[i].set(0, -1, 0).applyQuaternion(one.root.quaternion).applyQuaternion(back)); frock.sit(p.sit ?? 0, ways); },
    drop() { base.drop([skull, trunk]); } };
}
export type Host = ReturnType<typeof host>;
