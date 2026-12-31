import { BoxGeometry, BufferAttribute, BufferGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { clamp, dice, fbm, mix, ramp } from '../maths';
import { bit, fuse, lathe, taper } from '../parts';
import { per } from '../skins';
import { stuff } from '../stuff';
import type { Kit } from './kit';
import { printed } from './print';

/** 道の真ん中（奥へ行くほど左へ曲がり、また戻る）。地面のシェーダー（ROAD）と同じ式 */
export const bendOf = (z: number) => { const a = clamp(-z / 34), b = clamp((-z - 34) / 50); return 3.5 - 8.5 * a * a * (3 - 2 * a) + 8 * b * b * (3 - 2 * b); };
const ROAD = 'float bendOf(float z) { float a = clamp(-z / 34.0, 0.0, 1.0), b = clamp((-z - 34.0) / 50.0, 0.0, 1.0); return 3.5 - 8.5 * a * a * (3.0 - 2.0 * a) + 8.0 * b * b * (3.0 - 2.0 * b); }';
export const HALF_ROAD = 2.75;
/** 地面の高さ。道の上は平らで、離れるほど起伏があり、奥は丘になる */
export function highAt(x: number, z: number) { const off = Math.abs(x - bendOf(z)), wild = ramp(HALF_ROAD + 0.2, HALF_ROAD + 7, off); return wild * (fbm(x * 0.21 + 7, z * 0.21, 3, 5) - 0.42) * 0.9 + ramp(26, 92, -z) * wild * (fbm(x * 0.022 + 3, z * 0.022, 3, 9) * 11 - 2.6) - 0.05 * (1 - wild); }

/** 道と原っぱ。広告では平らな緑と灰色、ほんとうは、ひび割れた舗装と、乾いた土 */
function ground(kit: Kit) {
  const [cols, rows] = [170, 130], spot: number[] = [], index: number[] = [], { make } = kit;
  for (let j = 0; j <= rows; j++) { const z = 7.5 - 118 * (j / rows) ** 2.2; for (let i = 0; i <= cols; i++) { const k = i / cols * 2 - 1, x = bendOf(z) + Math.sign(k) * Math.abs(k) ** 1.9 * mix(26, 120, (j / rows) ** 1.2); spot.push(x, highAt(x, z), z); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, [b, c, d] = [a + 1, a + cols + 1, a + cols + 2]; index.push(a, b, c, b, d, c); }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); shape.setAttribute('uv', new BufferAttribute(new Float32Array(spot.length / 3 * 2), 2)); shape.setIndex(index); shape.computeVertexNormals(); shape.setAttribute('color', new BufferAttribute(new Float32Array(spot.length).fill(1), 3));
  const real = new Mesh(shape, stuff({ own: { ...make.own('road'), ...make.own('earth') }, head: `${ROAD} vec3 gBend = vec3(0.0); vec3 twice(sampler2D t, vec2 q, vec2 k) { return texture2D(t, q * k).rgb; }`, paint: `
    vec2 q = vWorld.xz; float off = q.x - bendOf(q.y), side = abs(off), rag = (n3(vec3(q * 0.9, 1.0)) - 0.5) * 1.5 + (n3(vec3(q * 3.7, 4.0)) - 0.5) * 0.5, pave = smoothstep(${HALF_ROAD.toFixed(2)} + 0.10, ${HALF_ROAD.toFixed(2)} - 0.05, side + rag * 0.75), drift = smoothstep(0.54, 0.74, n3(vec3(q * vec2(0.34, 0.20), 9.0)) * 0.7 + n3(vec3(q * 1.3, 2.0)) * 0.3);
    vec3 a = ${make.look('road').replace(/around\((\w+), q, dx, dy, w, (vec2\([^)]*\))\)/, 'twice($1, q, $2)')}, e = ${make.look('earth').replace(/around\((\w+), q, dx, dy, w, (vec2\([^)]*\))\)/, 'twice($1, q, $2)')}, e2 = ${make.look('earth').replace(/around\((\w+), q, dx, dy, w, (vec2\([^)]*\))\)/, 'twice($1, q.yx * 0.23 + 0.4, $2)')};
    e = mix(e, e2, 0.45) * mix(vec3(0.92, 0.86, 0.78), vec3(1.02, 1.0, 0.92), n3(vec3(q * 0.16, 3.0))); float line = max(smoothstep(0.075, 0.055, abs(off)) * step(0.42, fract(q.y / 5.2)), smoothstep(0.065, 0.045, abs(side - 2.42))), kept = smoothstep(0.40, 0.62, n3(vec3(q * 2.6, 7.0)) + 0.16); a = mix(a, vec3(0.72, 0.64, 0.46), line * kept * 0.72);
    float on = pave * (1.0 - drift * 0.86); diffuseColor.rgb = mix(e, a, on); vec2 b1 = twice(roadNor, q, ${per(make.sets.road)}).xy - 0.5, b2 = twice(earthNor, q, ${per(make.sets.earth)}).xy - 0.5, b = mix(b2, b1, on) * 2.0; gBend = vec3(b.x, 0.0, b.y) * exp(-length(vWorld - cameraPosition) * 0.05); gloss = 0.08; metal = 0.0;`, lean: 'gBend' }));
  real.receiveShadow = true; const flat = new Mesh(shape, printed({ head: ROAD, paint: `float off = vWorld.x - bendOf(vWorld.z), side = abs(off); gloss = 0.0; tint = vec3(0.215, 0.360, 0.120); if (vWorld.z < -24.0) tint = vec3(0.170, 0.345, 0.190); if (vWorld.z < -52.0) tint = vec3(0.150, 0.345, 0.300); if (side < ${(HALF_ROAD + 0.42).toFixed(2)}) tint = vec3(0.80, 0.70, 0.46); if (side < ${HALF_ROAD.toFixed(2)}) tint = vec3(0.225, 0.245, 0.285); if (side < 0.075 && fract(vWorld.z / 5.2) > 0.42 && vWorld.z > -60.0) tint = vec3(0.90, 0.80, 0.56);` }));
  return { ad: flat, now: real };
}

/** 遠くの街。広告では、ロケットの形の塔と円盤の展望台。ほんとうは、同じ場所に、骨組みだけになった同じ塔 */
function city(kit: Kit) {
  const both = kit.both(), [WHITE, RED, MINT, GOLD, GLASS] = ['#f2ead2', '#d0452e', '#7fbfae', '#dca23a', '#3f7890'], B = '#8d8478';
  const towers: [x: number, z: number, wide: number, high: number, kind: number][] = [[-30, -88, 5, 27, 0], [-22.5, -84, 6.4, 18, 1], [-15.5, -92, 5.2, 34, 2], [-9.5, -86, 6, 15, 1], [-4.5, -93, 4.4, 24, 0], [1.5, -88, 6.6, 13, 3], [7.5, -94, 5, 30, 2], [14, -87, 6.4, 17, 1], [20.5, -92, 4.8, 25, 0], [28, -88, 7, 12, 3], [36, -94, 5, 22, 2], [-39, -92, 7, 14, 3], [46, -90, 6, 16, 1], [-48, -94, 5, 21, 2]];
  towers.forEach(([x, z, w, h, kind], i) => {
    const at = (y: number): Vector3Tuple => [x, y, z], r = w / 2;
    if (kind === 0) both.ad.push(bit(lathe([[r * 0.62, 0], [r * 0.86, h * 0.20], [r * 0.90, h * 0.42], [r * 0.70, h * 0.70], [r * 0.42, h * 0.84]], 26), WHITE, { at: at(0) }), bit(new ConeGeometry(r * 0.44, h * 0.22, 26), RED, { at: at(h * 0.95) }), ...[0, 1, 2].map(k => bit(new BoxGeometry(r * 1.0, h * 0.26, 0.4), RED, { at: [x + Math.cos(k * 2.1 + 0.5) * r * 0.9, h * 0.10, z + Math.sin(k * 2.1 + 0.5) * r * 0.9], turn: [0, -k * 2.1 - 0.5, 0] })), ...[0.34, 0.48, 0.60].map(k => bit(new CylinderGeometry(r * 0.90, r * 0.90, h * 0.03, 26), GLASS, { at: at(h * k) })));
    else if (kind === 1) both.ad.push(bit(new BoxGeometry(w, h, w * 0.8), MINT, { at: at(h / 2) }), bit(new BoxGeometry(w * 0.7, h * 0.24, w * 0.6), WHITE, { at: at(h * 1.10) }), ...[0.2, 0.4, 0.6, 0.8].map(k => bit(new BoxGeometry(w * 1.02, h * 0.05, w * 0.82), GLASS, { at: at(h * k) })), bit(new CylinderGeometry(0.12, 0.20, h * 0.34, 8), WHITE, { at: at(h * 1.36) }));
    else if (kind === 2) both.ad.push(bit(lathe([[r * 0.46, 0], [r * 0.24, h * 0.30], [r * 0.20, h * 0.80]], 20), WHITE, { at: at(0) }), bit(lathe([[0, 0], [r * 1.02, h * 0.028], [r * 1.10, h * 0.05], [r * 0.80, h * 0.082], [r * 0.34, h * 0.10], [0, h * 0.106]], 34), GOLD, { at: at(h * 0.76) }), bit(new CylinderGeometry(r * 0.86, r * 0.98, h * 0.022, 34), GLASS, { at: at(h * 0.832) }), bit(new CylinderGeometry(0.05, 0.22, h * 0.24, 8), RED, { at: at(h * 0.98) }));
    else both.ad.push(bit(new SphereGeometry(r * 1.05, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2), WHITE, { at: at(h * 0.42), size: [1, 0.86, 1] }), bit(new CylinderGeometry(r * 1.05, r * 1.12, h * 0.42, 30), MINT, { at: at(h * 0.21) }), bit(new TorusGeometry(r * 1.07, 0.28, 8, 36).rotateX(Math.PI / 2), RED, { at: at(h * 0.42) }));
    // いまの姿：階ごとの床と柱。上へ行くほど、欠けている
    const floors = Math.max(4, Math.round(h * (0.46 + 0.36 * dice(i, 3, 2)) / 2.1)), broad = w * (kind === 2 ? 0.62 : 0.92);
    for (let f = 0; f < floors; f++) { const lost = ramp(0.45, 1.05, f / floors), cut = 1 - lost * (0.25 + 0.75 * dice(i, f, 5)), shift = (dice(i, f, 8) - 0.5) * broad * (1 - cut), y = f * 2.1; if (cut < 0.12) continue; both.now('stone', bit(new BoxGeometry(broad * cut, 0.42, broad * 0.8), B, { at: [x + shift, y + 1.9, z] })); for (let c = 0; c < 4; c++) { const px = x + shift + (c / 3 - 0.5) * broad * cut * 0.92; if (dice(i * 7 + c, f, 4) > lost * 0.7) both.now('stone', bit(new BoxGeometry(0.42, 1.8, 0.5), B, { at: [px, y + 0.9, z + broad * 0.36] })); } if (dice(i, f, 11) > 0.34 + lost * 0.6) both.now('stone', bit(new BoxGeometry(broad * cut * (0.35 + 0.5 * dice(i, f, 12)), 1.7, broad * 0.5), '#6d675f', { at: [x + shift + (dice(i, f, 13) - 0.5) * broad * 0.3, y + 0.9, z] })); }
    both.now('stone', bit(new ConeGeometry(w * 0.9, 1.8, 7), '#7b7266', { at: [x + w * 0.2, 0.5, z + w * 0.6], size: [1.3, 1, 0.8] }));
  });
  return both.done();
}
/** 広告の空に浮かぶ、底の平らな雲：半分に切った玉を、同じ高さに並べる */
function clouds(kit: Kit) {
  const spots: [number, number, number, number][] = [[-34, 31, -100, 1.25], [-6, 40, -104, 1.0], [27, 34, -100, 1.35], [50, 26, -98, 0.9]], puffs: [x: number, r: number, h: number][] = [[-5.6, 1.7, 1.3], [-3.2, 2.7, 2.9], [0.2, 3.4, 4.3], [3.4, 2.6, 2.7], [5.7, 1.6, 1.2]];
  return new Mesh(fuse(spots.flatMap(([x, y, z, k], n) => puffs.map(([dx, r, h], i) => bit(new SphereGeometry(1, 30, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#fbf5e4', { at: [x + (n % 2 ? -dx : dx) * k, y, z + (i % 2) * 0.5], size: [r * k, h * k * (0.92 + 0.16 * dice(n, i, 3)), 1.4 * k] })))), kit.ink);
}

/** 最後の章で、小屋が建つ所（草を刈っておく） */
const cleared = (x: number, z: number) => x > -0.35 && x < 3.7 && z > -3.6 && z < 1.9;
/** 乾いた草。1 枚ずつ、曲がった葉の面でできている。place は、i 番目の置き場所（null なら、置かない） */
export function tufts(many: number, place: (i: number) => [x: number, y: number, z: number] | null) {
  const blades: number[] = [], tint: number[] = [], index: number[] = []; for (let b = 0; b < 11; b++) { const a = b * 2.4, r = 0.02 + 0.05 * dice(b, 1), h = 0.20 + 0.20 * dice(b, 2), out = 0.05 + 0.15 * dice(b, 3), n = blades.length / 3; for (let j = 0; j <= 4; j++) { const t = j / 4, w = 0.011 * (1 - t) ** 0.7, [cx, cz] = [Math.cos(a) * (r + out * t * t), Math.sin(a) * (r + out * t * t)]; for (const s of [-1, 1]) { blades.push(cx - Math.sin(a) * w * s, h * t * (1 - 0.18 * t), cz + Math.cos(a) * w * s); const k = 0.55 + 0.6 * t; tint.push(0.42 * k, 0.33 * k, 0.13 * k); } if (j) index.push(n + j * 2 - 2, n + j * 2 - 1, n + j * 2, n + j * 2 - 1, n + j * 2 + 1, n + j * 2); } }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(new Float32Array(blades), 3)); shape.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)); shape.setIndex(index); shape.computeVertexNormals();
  const one = new InstancedMesh(shape, new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.95 }), many), m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0); one.receiveShadow = true; one.frustumCulled = false; let n = 0;
  for (let i = 0; n < many && i < 9000; i++) { const at = place(i); if (!at) continue; const s = 0.7 + 1.0 * dice(i, 4, 7); m.compose(new Vector3(at[0], at[1] - 0.01, at[2]), q.setFromAxisAngle(up, dice(i, 5, 7) * 6.3), new Vector3(s, s * (0.8 + 0.6 * dice(i, 6, 7)), s)); one.setMatrixAt(n++, m); } one.count = n; return one;
}
/** 道ばたの物：電柱と、垂れた電線・木の柵。広告では、まっすぐ立っている */
function roadside(kit: Kit) {
  const both = kit.both(), W = '#8f7a60', WHITE = '#f6efda', poles: [number, number][] = [[-3.4, -6.5], [-7.4, -19], [-10.4, -33], [-9.4, -49]], tops: Vector3Tuple[][] = [[], []];
  poles.forEach(([x, z], i) => { const y = highAt(x, z), lean = (dice(i, 4, 1) - 0.42) * 0.34, h = 6.4, tip: Vector3Tuple = [x + Math.sin(-lean) * h * 0.93, y + Math.cos(lean) * h * 0.93, z]; both.now('planks', bit(new CylinderGeometry(0.085, 0.13, h, 12), W, { at: [x + Math.sin(-lean) * h / 2, y + Math.cos(lean) * h / 2 - 0.1, z], turn: [0, 0, lean] }, 0.21 + i * 0.13), bit(new BoxGeometry(1.7, 0.11, 0.11), W, { at: tip, turn: [0, 0.2, lean + (i === 0 ? 0.22 : 0)] }, 0.4 + i * 0.1, 1)); both.ad.push(bit(new CylinderGeometry(0.085, 0.13, h, 12), '#a2673a', { at: [x, y + h / 2, z] }), bit(new BoxGeometry(1.7, 0.13, 0.13), '#a2673a', { at: [x, y + h * 0.93, z] })); tops[0].push([x, y + h * 0.95, z]); tops[1].push([tip[0], tip[1] + 0.1, tip[2]]); });
  for (let i = 0; i < 3; i++) for (const s of [-0.7, 0.7]) { const wire = (a: Vector3Tuple, b: Vector3Tuple, sag: number, r: number) => bit(taper([[a[0] + s, a[1], a[2]], [(a[0] + b[0]) / 2 + s, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2], [b[0] + s, b[1], b[2]]], () => r, 16, 5), '#26221f'); both.ad.push(wire(tops[0][i], tops[0][i + 1], 0.32, 0.014)); if (!(i === 1 && s > 0)) both.now('plain', wire(tops[1][i], tops[1][i + 1], 1.5 + dice(i, 2) * 0.8, 0.014)); }
  // 広告だけの白い柵。いまは、折れた数本だけが残る
  for (let i = 0; i < 26; i++) { const z = 1.2 - i * 0.62, x = -4.3 - 0.10 * i, y = highAt(x, z); both.ad.push(bit(new BoxGeometry(0.06, 0.86, 0.17), WHITE, { at: [x, y + 0.43, z] }), bit(new ConeGeometry(0.12, 0.14, 4).rotateY(Math.PI / 4), WHITE, { at: [x, y + 0.92, z], size: [0.36, 1, 1] })); if (dice(i, 6, 6) > 0.50) both.now('planks', bit(new BoxGeometry(0.05, 0.86 * (0.4 + 0.6 * dice(i, 7, 6)), 0.15), '#a29a8a', { at: [x + dice(i, 9) * 0.1, y + 0.30, z], turn: [(dice(i, 8, 6) - 0.5) * 0.7, 0, (dice(i, 5, 6) - 0.4) * 0.6] }, i * 0.037)); }
  for (const y of [0.30, 0.66]) both.ad.push(bit(new BoxGeometry(0.05, 0.09, 15.8), WHITE, { at: [-5.55, highAt(-5.5, -6) + y, -6.55], turn: [0, 0.16, 0] }));
  return both.done();
}
/** 枯れ木（いま）と、丸く刈った木（広告） */
function trees(kit: Kit) {
  const both = kit.both(), spots: [number, number, number][] = [[8.4, -11, 1.15], [11.5, -21, 1.4], [-15, -14, 1.2], [-19, -29, 1.5], [5.5, -34, 1.3], [16, -36, 1.5]];
  spots.forEach(([x, z, s], i) => { const y = highAt(x, z) - 0.1; both.ad.push(bit(new CylinderGeometry(0.12 * s, 0.17 * s, 1.5 * s, 10), '#8a5a34', { at: [x, y + 0.7 * s, z] }), ...[[0, 2.5, 1.25], [-0.75, 2.0, 0.9], [0.8, 2.1, 0.95]].map(([a, b, r]) => bit(new SphereGeometry(r * s, 24, 16), i % 2 ? '#4f8f5e' : '#6aa552', { at: [x + a * s, y + b * s, z] })));
    const limb = (at: Vector3Tuple, way: Vector3, long: number, r: number, deep: number) => { const mid = new Vector3(...at).addScaledVector(way, long * 0.5).add(new Vector3((dice(i + deep, long * 99, 1) - 0.5) * long * 0.3, 0.06 * long, 0)), end = new Vector3(...at).addScaledVector(way, long); both.now('planks', bit(taper([at, mid.toArray() as Vector3Tuple, end.toArray() as Vector3Tuple], t => r * (1 - 0.55 * t), 8, 8), '#8a7d6c', {}, 0.1 * i + 0.07 * deep)); if (deep < 3) for (let k = 0; k < (deep ? 2 : 4); k++) { const from = new Vector3(...at).lerp(end, deep ? 0.55 + 0.45 * k : 0.45 + 0.18 * k), a = k * 2.3 + i + deep; limb(from.toArray() as Vector3Tuple, way.clone().multiplyScalar(0.7).add(new Vector3(Math.cos(a) * 0.85, 0.25 + 0.3 * dice(i, k, deep), Math.sin(a) * 0.5)).normalize(), long * (0.52 + 0.14 * dice(k, i, deep)), r * 0.46, deep + 1); } }; limb([x, y, z], new Vector3((dice(i, 3) - 0.5) * 0.3, 1, 0).normalize(), 2.5 * s, 0.15 * s, 0); });
  return both.done();
}

/** 道ばたの丘ぜんぶ。広告の景色 ad と、ほんとうの景色 now は、同じ場所・同じ大きさ。far は、街と雲だけ（街角の章でも使う）。yard は、小屋が建つ所の草 */
export function land(kit: Kit, small: boolean) {
  const near = { ad: new Group(), now: new Group() }, far = { ad: new Group(), now: new Group() }, floor = ground(kit), town = city(kit), sky = clouds(kit), roadsideOf = (yard: boolean) => (i: number): [number, number, number] | null => { const z = 5 - 40 * dice(i, 1, 7) ** 1.5, side = dice(i, 2, 7) < 0.5 ? -1 : 1, x = bendOf(z) + side * (HALF_ROAD - 0.35 + 13 * dice(i, 3, 7) ** 1.7); return fbm(x * 0.5, z * 0.5, 2, 3) < 0.46 || Math.hypot(x, z) < 0.5 || cleared(x, z) !== yard ? null : [x, highAt(x, z), z]; }, grass = tufts(small ? 420 : 1100, roadsideOf(false)), yard = tufts(small ? 40 : 90, roadsideOf(true)); for (const one of [floor, roadside(kit), trees(kit)]) { near.ad.add(one.ad); near.now.add(one.now); } far.ad.add(town.ad, sky); far.now.add(town.now); near.now.add(grass, yard);
  return { near, far, yard, drop() { for (const one of [grass, yard]) { one.geometry.dispose(); (one.material as MeshStandardMaterial).dispose(); } floor.ad.geometry.dispose(); sky.geometry.dispose(); } };
}
