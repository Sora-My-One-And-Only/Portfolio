import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, Matrix4, Mesh, Quaternion, SphereGeometry, Vector3 } from 'three';
import { clamp, dice, fbm, mix, noise, ramp } from '../maths';
import { bit, fuse, leaf, solid, taper } from '../parts';
import { type Dress, per, worn } from '../skins';
import { TRIPLANAR } from '../triplanar';
import { NEAR, skin } from './look';

/** 崖の上の、うさぎが立つ所（表紙と、お礼）。下の形は、ここを原点にして決める */
export const LEDGE = new Vector3(-13.3, 2.3, 57);
/** 平らにしておく所：うさぎと狼の足もと（1 が、真ん中） */
const flat = (x: number, z: number) => ramp(1.25, 0.75, Math.hypot((x - 0.55) / 1.75, (z - 0.12) / 1.0));
/** 崖の、おおまかな高さ：右の奥へ高くなり、左・手前・海の側へ落ちる */
function bulk(x: number, z: number) {
  const front = 1.30 + 0.30 * Math.sin(x * 1.15 + 0.6) + 0.18 * Math.sin(x * 2.7) + 0.7 * ramp(2.4, 6, x), back = -1.30 - 0.30 * Math.sin(x * 0.9 + 1), left = -1.75 - 0.35 * Math.sin(z * 1.4);
  const rise = 0.34 * ramp(2.2, 3.4, x) + 0.42 * ramp(3.8, 5.2, x) + 0.75 * ramp(5.6, 8, x) + 1.1 * ramp(8, 11, x) + 0.42 * Math.exp(-(((x - 3.3) / 0.8) ** 2 + ((z + 0.8) / 0.6) ** 2));
  return rise - 0.95 * Math.max(0, z - front) ** 1.15 - 2.0 * Math.max(0, back - z) - 1.05 * Math.max(0, left - x);
}
/** 割れ目で区切られた、平たい石 1 枚。高さは段にそろえ、少しずつ傾ける */
interface Slab { x: number; z: number; y: number; a: number; b: number }
const [WIDE, DEEP, STEP] = [0.88, 0.62, 0.155], known = new Map<number, Slab>();
function slab(i: number, j: number): Slab {
  const key = (i + 512) * 1024 + j + 512, have = known.get(key); if (have) return have;
  const x = (i + 0.5 + (dice(i, j, 81) - 0.5) * 0.9) * WIDE, z = (j + 0.5 + (dice(i, j, 82) - 0.5) * 0.9) * DEEP, k = 1 - flat(x, z);
  const one = { x, z, y: Math.round(bulk(x, z) / STEP) * STEP + (dice(i, j, 83) - 0.5) * 0.13 * k, a: (dice(i, j, 84) - 0.5) * 0.26 * k, b: (dice(i, j, 85) - 0.5) * 0.26 * k }; known.set(key, one); return one;
}
/** その場所の地面の高さと、石の縁までの近さ（1 が縁） */
function ground(x0: number, z0: number): [high: number, crack: number] {
  // 割れ目が、まっすぐな線にそろわないように、場所をゆがめてから探す
  const x = x0 + 0.17 * (noise(x0 * 2.1, z0 * 2.1, 86) - 0.5) + 0.05 * (noise(x0 * 7, z0 * 7, 87) - 0.5), z = z0 + 0.17 * (noise(x0 * 2.1 + 9, z0 * 2.1, 88) - 0.5) + 0.05 * (noise(x0 * 7, z0 * 7 + 5, 89) - 0.5), [i, j] = [Math.floor(x / WIDE), Math.floor(z / DEEP)];
  let [one, two, d1, d2]: [Slab | null, Slab | null, number, number] = [null, null, 1e9, 1e9];
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const s = slab(i + a, j + b), d = (s.x - x) ** 2 + ((s.z - z) * 1.25) ** 2; if (d < d1) { [two, d2] = [one, d1]; [one, d1] = [s, d]; } else if (d < d2) { two = s; d2 = d; } }
  const s = one!, t = two!, e = (d2 - d1) / (2 * Math.hypot(t.x - s.x, (t.z - s.z) * 1.25)), drop = clamp((s.y - t.y) / 0.3), chip = dice(Math.floor(x * 6.1 + 0.8 * noise(x * 5, z * 5, 90)), Math.floor(z * 6.1), 91);
  // 縁は欠け、割れ目は細い溝になる
  const lost = chip > 0.55 ? 0.085 * chip * drop * ramp(0.17, 0.06, e) : 0;
  return [s.y + s.a * (x - s.x) + s.b * (z - s.z) - 0.055 * Math.exp(-((e / 0.026) ** 2)) - 0.030 * Math.exp(-e / 0.045) - lost + 0.050 * (fbm(x0 * 3.2, z0 * 3.2, 3, 92) - 0.5) * (1 - 0.6 * flat(x0, z0)), Math.exp(-((e / 0.06) ** 2))];
}
/** 土のたまる所：割れ目と、風の当たらないくぼみ */
const soil = (x: number, z: number, crack: number, dip: number) => clamp(ramp(0.50, 0.68, fbm(x * 0.9 + 3, z * 0.9, 3, 93)) * (0.35 + 0.65 * crack) + 0.7 * dip * crack) * (1 - 0.92 * ramp(1.05, 0.6, Math.hypot((x - 0.55) / 1.5, (z - 0.1) / 0.75)));

/** 崖の面。うさぎのまわりは細かく、右の奥は粗く刻む */
async function rock(rest: () => Promise<void>, small: boolean) {
  const [cols, rows] = small ? [190, 100] : [330, 170], across = (t: number) => { const u = t * 2 - 0.86; return u < 0 ? mix(0, -6.2, (-u / 0.86) ** 1.25) : mix(0, 11.5, (u / 1.14) ** 1.75); }, along = (t: number) => mix(-3.4, 5.4, t);
  const many = (cols + 1) * (rows + 1), spot = new Float32Array(many * 3), uv = new Float32Array(many * 2), crack = new Float32Array(many), index = new Uint32Array(cols * rows * 6);
  for (let j = 0, n = 0; j <= rows; j++) { if (j % 24 === 23) await rest(); for (let i = 0; i <= cols; i++, n++) { const [x, z] = [across(i / cols), along(j / rows)], [y, c] = ground(x, z); spot.set([x, y, z], n * 3); crack[n] = c; } }
  await rest();
  // くぼみの陰り：まわりの平均より低いほど、暗い
  for (let j = 0, n = 0; j <= rows; j++) for (let i = 0; i <= cols; i++, n++) {
    let [sum, w] = [0, 0]; for (const r of [2, 5, 9]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) { const k = clamp(Math.round(j + b * r), 0, rows) * (cols + 1) + clamp(Math.round(i + a * r), 0, cols); sum += Math.max(0, spot[k * 3 + 1] - spot[n * 3 + 1] - 0.012 * r) / r; w++; }
    const dip = clamp(sum / w * 11); uv.set([soil(spot[n * 3], spot[n * 3 + 2], crack[n], dip), clamp(1 - 0.85 * dip - 0.25 * crack[n])], n * 2);
    if (i < cols && j < rows) index.set([n, n + cols + 1, n + 1, n + 1, n + cols + 1, n + cols + 2], (j * cols + i) * 6);
  }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(spot, 3)); shape.setAttribute('uv', new BufferAttribute(uv, 2)); shape.setAttribute('color', new BufferAttribute(new Float32Array(many * 3).fill(1), 3)); shape.setIndex(new BufferAttribute(index, 1)); shape.computeVertexNormals();
  // 切り立った面は、刻みの列ごとに向きがばらつき、縦じまに見えるので、まわりとならす
  const raw = shape.getAttribute('normal').array.slice(), into = shape.getAttribute('normal').array as Float32Array, v = new Vector3();
  for (let j = 0, n = 0; j <= rows; j++) for (let i = 0; i <= cols; i++, n++) { const steep = ramp(0.92, 0.70, raw[n * 3 + 1]); if (steep < 0.01) continue; v.set(0, 0, 0); for (let b = -1; b < 2; b++) for (let a = -4; a < 5; a++) { const k = (clamp(j + b, 0, rows) * (cols + 1) + clamp(i + a, 0, cols)) * 3; if (raw[k + 1] < 0.92) v.add(new Vector3(raw[k], raw[k + 1], raw[k + 2])); } v.normalize(); into.set([mix(raw[n * 3], v.x, steep), mix(raw[n * 3 + 1], v.y, steep), mix(raw[n * 3 + 2], v.z, steep)], n * 3); }
  return shape;
}

/** 風になびく草。1 本ずつの細い葉 */
function grass(many: number) {
  const shape = new InstancedBufferGeometry(), rows = 5, uv: number[] = [], index: number[] = [], root: number[] = [], way: number[] = [];
  for (let j = 0; j <= rows; j++) { uv.push(0, j / rows, 1, j / rows); if (j < rows) index.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 2, j * 2 + 1, j * 2 + 3); }
  shape.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); shape.setAttribute('position', new BufferAttribute(new Float32Array(uv.length / 2 * 3), 3)); shape.setAttribute('normal', new BufferAttribute(new Float32Array(uv.length / 2 * 3), 3)); shape.setAttribute('color', new BufferAttribute(new Float32Array(uv.length / 2 * 3).fill(1), 3)); shape.setIndex(index);
  // 株ごとに、かたまって生える
  for (let i = 0; root.length < many * 4 && i < many * 60; i++) {
    const tuft = Math.floor(i / 14), cx = mix(-3.4, 8.2, dice(tuft, 1, 94) ** 1.25), cz = mix(-1.7, 3.0, dice(tuft, 2, 94)), a = dice(i, 3, 94) * 6.283, r = 0.16 * dice(i, 4, 94) ** 0.7, [x, z] = [cx + Math.sin(a) * r, cz + Math.cos(a) * r], [y, crack] = ground(x, z), rich = soil(cx, cz, 1, 0.4);
    if (rich < 0.42 + 0.3 * dice(tuft, 5, 94) || crack < 0.02 && dice(i, 6, 94) > 0.35) continue;
    const high = (0.10 + 0.17 * dice(i, 7, 94) ** 1.4) * (0.6 + 0.7 * rich) * (1 - 2.2 * r); root.push(x, y - 0.012, z, high); way.push(dice(i, 8, 94) * 6.283, 0.15 + 0.55 * dice(i, 9, 94), 0.0085 + 0.0075 * dice(i, 10, 94), dice(i, 11, 94));
  }
  shape.setAttribute('root', new InstancedBufferAttribute(new Float32Array(root), 4)); shape.setAttribute('way', new InstancedBufferAttribute(new Float32Array(way), 4)); shape.instanceCount = root.length / 4;
  return shape;
}
/** 風のたわみ。草も花も、同じ風で揺れる */
const WIND = 'vec3 breeze(vec3 at) { float k = sin(time * 1.7 - at.x * 1.5 + at.z * 0.8) * 0.5 + sin(time * 3.1 - at.x * 3.7) * 0.22 + sin(time * 5.3 + at.z * 9.0 + at.x * 5.0) * 0.10; return vec3(0.42 + 0.30 * k, 0.0, 0.16 + 0.10 * k); }';

/** 手前の崖：割れた石の段・草・小さな白い花。場所は、LEDGE を原点にして返す */
export async function cliff(rest: () => Promise<void>, stone: Dress, small = false) {
  const all = new Group(), k = per(stone), look = skin({
    ...NEAR, rim: 1.5, fill: 1.15, shade: true, uniforms: { ...worn('stone', stone) }, lib: `uniform sampler2D stoneArt, stoneNor, stoneOrm; ${TRIPLANAR}`,
    paint: `vec3 rest = normalize(vRest), w = weigh(rest, 5.0), dx = dFdx(vSpot), dy = dFdy(vSpot), a = around(stoneArt, vSpot, dx, dy, w, ${k}) * ${stone.gain.toFixed(3)}, o = around(stoneOrm, vSpot, dx, dy, w, ${k}); float l = dot(a, vec3(0.30, 0.55, 0.15));
      n = normalize(n + aroundBend(stoneNor, vSpot, dx, dy, w, ${k}) * 1.25); base = mix(vec3(l), a, 0.55) * vec3(0.92, 0.97, 1.06); base = mix(base, base * vec3(0.72, 0.80, 0.52), smoothstep(0.45, 0.70, texture(grain, vSpot * vec3(0.17, 0.5, 0.17)).r) * smoothstep(0.35, 0.8, rest.y) * 0.8);
      // 割れ目の土と、こけ
      float dirt = smoothstep(0.25, 0.75, vUv.x + 0.5 * (0.5 - o.b)); base = mix(base, mix(vec3(0.026, 0.021, 0.015), vec3(0.030, 0.040, 0.016), texture(grain, vSpot * 0.45).r) * (0.6 + 0.8 * l / 0.12), dirt * 0.85); base *= mix(0.22, 1.0, vUv.y) * mix(0.55, 1.0, o.r); gloss = 0.40 * (1.0 - o.g) * (1.0 - dirt) + 0.06; open *= mix(0.5, 1.0, o.r);
      // 足もとの、やわらかな陰り
      vec2 q = vSpot.xz; base *= 1.0 - 0.55 * exp(-dot(q * vec2(3.4, 3.8), q * vec2(3.4, 3.8))) - 0.60 * exp(-dot((q - vec2(1.24, 0.22)) * vec2(3.0, 2.6), (q - vec2(1.24, 0.22)) * vec2(3.0, 2.6)));`,
  });
  all.add(solid(await rock(rest, small), look)); await rest();
  const blades = new Mesh(grass(small ? 420 : 1500), skin({
    ...NEAR, rim: 0.8, fill: 1.2, shade: true, side: DoubleSide, before: `attribute vec4 root, way; ${WIND}`, head: 'varying float vTone, vUp;',
    move: 'float t = uv.y, a = way.x; vec3 side = vec3(cos(a), 0.0, sin(a)), out_ = vec3(-side.z, 0.0, side.x), lean = out_ * way.y + breeze(root.xyz) * (0.7 + 0.5 * way.w); p = root.xyz + side * (uv.x - 0.5) * way.z * (1.0 - t * t * 0.92) + root.w * (vec3(0.0, t * (1.0 - 0.22 * t * length(lean)), 0.0) + lean * t * t); n = normalize(out_ + vec3(0.0, 0.4, 0.0)); vTone = way.w; vUp = t; vSpot = p;',
    paint: 'base = mix(vec3(0.030, 0.042, 0.016), mix(vec3(0.115, 0.135, 0.045), vec3(0.20, 0.17, 0.075), vTone), vUp) * (0.35 + 0.65 * vUp); gloss = 0.18; open = mix(open, 1.0, 0.35);', after: 'c += through(base, n, vAt) * 1.5;',
  })); blades.frustumCulled = false; blades.layers.set(0); all.add(blades);

  // 花：細い茎の先に、5 枚の花びら。月明かりの中で、ぽつぽつと白い
  const petal = (i: number) => { const a = i / 5 * Math.PI * 2; return bit(leaf((u, v) => { const w = (u - 0.5) * 0.017 * Math.sin(Math.min(1, v * 0.8 + 0.2) * Math.PI) ** 0.6, r = 0.003 + 0.017 * v, y = 0.150 + 0.007 * v - 0.010 * v * v; return [Math.sin(a) * r + Math.cos(a) * w, y, Math.cos(a) * r - Math.sin(a) * w]; }, 4, 4, 0.0012), (_x, y) => new Color('#dfe3ee').lerp(new Color('#b9a3cf'), ramp(0.156, 0.150, y))); };
  const bloom = fuse([...Array.from({ length: 5 }, (_, i) => petal(i)), bit(new SphereGeometry(0.0046, 8, 6), '#e0b048', { at: [0, 0.153, 0] }), bit(taper([[0, -0.01, 0], [0.006, 0.07, 0.003], [0, 0.151, 0]], () => 0.0022, 6, 5), '#33451f')]), beds: Matrix4[] = [], m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0);
  for (let i = 0; beds.length < (small ? 16 : 54) && i < 2600; i++) { const patch = Math.floor(i / 9), x = mix(-2.8, 7, dice(patch, 1, 95)) + 0.5 * (dice(i, 2, 95) - 0.5), z = mix(-1.2, 2.7, dice(patch, 3, 95)) + 0.4 * (dice(i, 4, 95) - 0.5), [y, crack] = ground(x, z); if (soil(x, z, 1, 0.4) < 0.62 || crack < 0.03) continue; const size = 0.75 + 0.7 * dice(i, 5, 95); beds.push(new Matrix4().compose(new Vector3(x, y, z), q.setFromAxisAngle(up, dice(i, 6, 95) * 6.283), new Vector3(size, size * (0.8 + 0.6 * dice(i, 7, 95)), size))); }
  const flowers = new InstancedMesh(bloom, skin({ ...NEAR, rim: 0.8, fill: 1.7, parts: true, side: DoubleSide, before: WIND, move: 'vec3 at_ = (m * vec4(0.0, 0.0, 0.0, 1.0)).xyz; p += transpose(mat3(m)) * breeze(at_) * p.y * p.y * 3.4;', after: 'c += through(base, n, vAt) * 0.8;' }), beds.length); beds.forEach((one, i) => flowers.setMatrixAt(i, m.copy(one))); flowers.frustumCulled = false; all.add(flowers);
  all.position.copy(LEDGE);
  return { all, drop() { [look, blades.material, flowers.material].forEach(one => one.dispose()); all.traverse(one => { if (one instanceof Mesh) one.geometry.dispose(); }); } };
}
