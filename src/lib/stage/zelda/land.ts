import { BufferAttribute, BufferGeometry, Color, DataTexture, FloatType, LinearFilter, NearestFilter, RGBAFormat, Vector2, Vector3 } from 'three';
import { clamp, dice, fbm, mix, noise, ramp } from '../maths';
export { clamp, dice, fbm, mix, noise, ramp };

/** 池と川の水面 */
export const WATER = 5;
/** 章ごとの場所（x, z）：崖の先・分かれ道・池・丘・塔。表紙から見える景色の中に、ほんとうに、ある */
export const PLACE = { cliff: [8, -10], fork: [-52, -204], pond: [70, -400], hill: [-84, -596], tower: [-30, -842] } as const;
/** 真ん中で 2 つに裂けた岩山の場所。山そのものは peaks.ts のモデルで、地面は、そのふもとの丘だけを作る */
export const PEAKS = [-420, -1560] as const;
/** 表紙の、ずれている小石の場所。まわりの草は、少しだけ薄い */
export const PEBBLE = [5.9, -10.0] as const;
const PATH = [[-30, -60], [-34, -130], [-52, -204], [-20, -270], [16, -330], [6, -400], [-20, -470], [-70, -540], [-84, -596], [-76, -680], [-50, -760], [-30, -842]] as const;
const riverAt = (z: number) => 95 + 75 * Math.sin((z + 400) / 190) + 22 * Math.sin((z + 400) / 67);
function wayFrom(x: number, z: number) {
  let near = 1e9;
  for (let i = 1; i < PATH.length; i++) {
    const [ax, az] = PATH[i - 1], [bx, bz] = PATH[i], [dx, dz] = [bx - ax, bz - az], t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    near = Math.min(near, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return near + (noise(x / 7, z / 7, 9) - 0.5) * 3;
}
const from = ([a, b]: readonly [number, number], x: number, z: number) => Math.hypot(x - a, z - b);
const edgeAt = (x: number) => -17 + Math.min(130, 0.012 * (x - 8) ** 2) + (noise(x / 6, 3) - 0.5) * 5;

/** 火の山の場所と、溶岩が流れ下りる道（ふもとへの向き・長さ m）。光は soil.ts が同じ式で描く */
export const CONE = [330, -2950], LAVA = [[-0.42, 430], [0.16, 300], [0.62, 520]];
function mountains(x: number, z: number) {
  const back = ramp(-1150, -2300, z), ridge = (s: number, k: number) => { const n = fbm(x / s, z / s, 5, k); return 1 - Math.abs(n * 2 - 1); };
  let h = back * (ridge(620, 3) ** 2.4 * 330 + 40);
  // 右の奥の、雪の山
  h = Math.max(h, ramp(420, 1500, x) * ramp(-1700, -2600, z) * (ridge(760, 5) ** 1.7 * 760));
  // 2 つに裂けた岩山の、ふもとの丘
  h = Math.max(h, 92 * (1 - ramp(150, 560, Math.hypot(x - PEAKS[0], (z - PEAKS[1]) * 0.9) + (fbm(x / 130, z / 130, 4, 7) - 0.5) * 260)) * (0.72 + 0.28 * ridge(170, 8)));
  return Math.max(h, volcano(x, z) + (fbm(x / 120, z / 120, 3, 11) - 0.5) * 90 * back);
}
/** 煙を上げる山：ふもとへ走る尾根と谷が、円い斜面を刻む。火口の縁は高さがそろわず、溶岩の道（LAVA）だけ、深くえぐれる */
function volcano(x: number, z: number) {
  const [dx, dz] = [x - CONE[0], z - CONE[1]], v = Math.hypot(dx, dz);
  if (v > 1500) return 0;
  const [cx, cz] = [dx / (v + 1), dz / (v + 1)], rib = (k: number, n: number) => 1 - Math.abs(fbm(cx * k + 9 + v / 2600, cz * k + 4 - v / 2100, 3, n) * 2 - 1);
  const slope = ramp(70, 260, v) * Math.exp(-v / 620), rim = Math.exp(-(((v - 130) / 90) ** 2));
  let h = 1120 * Math.exp(-v / 400) - 520 * Math.exp(-((v / 105) ** 2)) - slope * (150 * rib(2.2, 31) ** 1.4 + 62 * rib(5.5, 32)) + 40 * slope + rim * ((noise(cx * 2.3 + 20, cz * 2.3 + 20, 33) - 0.5) * 84 + (noise(cx * 7 + 20, cz * 7 + 20, 34) - 0.5) * 66 - 20);
  LAVA.forEach(([a, far], i) => { const off = Math.atan2(dx, dz) - a - 0.11 * Math.sin(v / 85 + i * 2.1), wide = Math.atan2(Math.sin(off), Math.cos(off)) * v; h -= 46 * Math.exp(-((wide / 34) ** 2)) * ramp(far * 1.3, far * 0.7, v) * ramp(60, 130, v); });
  return h;
}

/** ある地点の高さ */
export function height(x: number, z: number) {
  let h = 8 + fbm(x / 170, z / 170, 3, 1) * 22 + (fbm(x / 42, z / 42, 3, 2) - 0.5) * 5;
  h = Math.max(h, WATER + 1.4);
  h = mix(h, 15 + (noise(x / 9, z / 9, 4) - 0.5) * 0.8, 1 - ramp(22, 74, from(PLACE.fork, x, z)));
  h += 34 * Math.exp(-((from(PLACE.hill, x, z) / 78) ** 2)); h = mix(h, 46 + (noise(x / 8, z / 8, 14) - 0.5) * 0.5, 1 - ramp(13, 40, from(PLACE.hill, x, z)));
  h += 9 * Math.exp(-((from(PLACE.tower, x, z) / 46) ** 2));
  const e = Math.hypot((x - 70) / 62, (z + 400) / 42) + (noise(x / 15, z / 15, 5) - 0.5) * 0.22;
  h = mix(h, WATER - 1.7 * Math.max(0, 1 - e) - 0.1, 1 - ramp(0.84, 1.3, e));
  h = mix(h, WATER - 1.6, 1 - ramp(7, 30, Math.abs(x - riverAt(z)) + (noise(z / 13, x / 13, 6) - 0.5) * 8));
  if (z < -1000) h += mountains(x, z) * ramp(-1000, -1300, z);
  // 崖：壁は、岩の層ごとに、少しずつ段になる
  const k = clamp((z - edgeAt(x)) / 17 + 1);
  if (k > 0) { const top = 78 + (fbm(x / 13, z / 13, 3, 12) - 0.5) * 3.2 + 1.6 * Math.exp(-(from(PLACE.cliff, x, z) ** 2) / 50); h = mix(h, top, clamp(ramp(0, 1, k) + 0.035 * Math.sin(k * 31) * (1 - k) * 4 * k)); }
  return h;
}

/** 近くの地面の範囲と、升の大きさ（m） */
const [X0, Z0, NX, NZ, STEP] = [-400, -1060, 401, 581, 2];
const GRASS = [new Color('#83ab57'), new Color('#588f48'), new Color('#b4b45c')], ROCK = [new Color('#a08f78'), new Color('#6d6255')], SOIL = new Color('#b39a72'), SAND = new Color('#d6c795'), WOOD = new Color('#4d7a4b'), ASH = new Color('#5a4a4c');

/** 地面の色と、草の生え方（0〜1）。遠くの山（far）の岩と雪は、画素ごとに塗る（soil.ts） */
function paint(x: number, z: number, y: number, up: number, out: Color, far: boolean): number {
  const wide = fbm(x / 95, z / 95, 3, 21), fine = noise(x / 11, z / 11, 22);
  out.copy(GRASS[0]).lerp(GRASS[1], ramp(0.35, 0.72, wide)).lerp(GRASS[2], ramp(0.55, 0.95, fine) * 0.5);
  if (z < -900 || Math.abs(x) > 380) out.lerp(WOOD, ramp(0.52, 0.6, fbm(x / 210, z / 210, 4, 24)) * 0.8);
  let grow = 1;
  const lay = (tint: Color, k: number) => { out.lerp(tint, k); grow *= 1 - k; };
  if (z > -1000 && y < 60) lay(SOIL, (1 - ramp(0.5, 2.7, wayFrom(x, z))) * 0.86);
  if (y > 60) lay(SOIL, (1 - ramp(0.35, 1.25, Math.hypot(x - PEBBLE[0], z - PEBBLE[1]))) * 0.8);
  lay(SAND, 1 - ramp(WATER + 0.3, WATER + 1.5, y));
  const steep = far ? 0 : 1 - ramp(0.66, 0.8, up + (fine - 0.5) * 0.08);
  if (steep) { const band = 0.5 + 0.5 * Math.sin(y * 0.9 + noise(x / 9, z / 9, 23) * 5); out.lerp(new Color().copy(ROCK[0]).lerp(ROCK[1], band * 0.55), steep); grow *= 1 - steep; }
  const cone = Math.hypot(x - CONE[0], z - CONE[1]);
  if (cone < 900) lay(ASH, 1 - ramp(420, 900, cone));
  return grow;
}

/** 四角い升目の地面。at が高さを返し、低い所（隠す所）は、そのまま沈める。升が多いので、入るときの絵が止まらないよう、休みながら作る */
async function sheet(rest: () => Promise<void>, xs: number[], zs: number[], at: (x: number, z: number, i: number) => number, tone?: (i: number, grow: number) => number) {
  const [nx, nz] = [xs.length, zs.length], spot = new Float32Array(nx * nz * 3), tint = new Float32Array(nx * nz * 3), index = new Uint32Array((nx - 1) * (nz - 1) * 6), c = new Color();
  for (let j = 0, n = 0; j < nz; j++) for (let i = 0; i < nx; i++, n++) { spot[n * 3] = xs[i]; spot[n * 3 + 1] = at(xs[i], zs[j], n); spot[n * 3 + 2] = zs[j]; }
  // 手前の列から並べる。奥から並べると、手前の丘に隠れる山まで、ぜんぶ一度塗ってから、塗りつぶすことになる（カメラは、いつも奥を向いている）
  for (let j = nz - 2, n = 0; j >= 0; j--) for (let i = 0; i < nx - 1; i++, n += 6) { const a = i + j * nx; index.set([a, a + nx, a + 1, a + 1, a + nx, a + nx + 1], n); }
  await rest();
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(spot, 3)); shape.setIndex(new BufferAttribute(index, 1)); shape.computeVertexNormals(); await rest();
  const normal = shape.getAttribute('normal');
  for (let n = 0; n < nx * nz; n++) { if (n % 9000 === 8999) await rest(); const grow = paint(spot[n * 3], spot[n * 3 + 2], spot[n * 3 + 1], normal.getY(n), c, !tone), dark = tone?.(n, grow) ?? 1; tint.set([c.r * dark, c.g * dark, c.b * dark], n * 3); }
  shape.setAttribute('color', new BufferAttribute(tint, 3));
  return shape;
}

/** 木の立つ所。道や水や、章の見晴らしは空けておく */
export function grove() {
  const out: { x: number; y: number; z: number; big: number; near: boolean }[] = [], stops = Object.values(PLACE);
  for (let i = 0; i < 2400 && out.length < 250; i++) {
    const x = -330 + dice(i, 1, 31) * 660, z = -60 - dice(i, 2, 31) * 960, y = height(x, z);
    if (y < WATER + 2 || y > 60 || fbm(x / 60, z / 60, 2, 32) < 0.52 || wayFrom(x, z) < 9 || Math.abs(height(x + 3, z) - y) > 2) continue;
    // どの章でも、カメラの手前と、文章のうしろには立てない
    if (stops.some(p => { const [dx, dz] = [x - p[0], z - p[1]]; return Math.hypot(dx, dz) < 17 || (dz > -8 && dz < 60 && Math.abs(dx) < 26); }) || Math.hypot((x - 70) / 74, (z + 400) / 56) < 1) continue;
    out.push({ x, y, z, big: 5 + dice(i, 3, 31) * 4.5, near: stops.some(p => from(p, x, z) < 105) });
  }
  return out;
}

export async function land(trees: ReturnType<typeof grove>, rest: () => Promise<void>) {
  const data = new Float32Array(NX * NZ * 4), shade = new Float32Array(NX * NZ).fill(1);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) data[(i + j * NX) * 4] = height(X0 + i * STEP, Z0 + j * STEP);
  await rest();
  // 木の下の陰り
  for (const { x, z, big } of trees) { const [ci, cj, r] = [(x + 1.5 - X0) / STEP, (z + 1 - Z0) / STEP, big * 0.62 / STEP + 1.4]; for (let j = Math.max(0, Math.floor(cj - r)); j <= Math.min(NZ - 1, cj + r); j++) for (let i = Math.max(0, Math.floor(ci - r)); i <= Math.min(NX - 1, ci + r); i++) shade[i + j * NX] *= mix(0.6, 1, ramp(r * 0.45, r, Math.hypot(i - ci, j - cj))); }
  const row = (n: number, a: number, step: number) => Array.from({ length: n }, (_, i) => a + i * step);
  const tones = new Uint8Array(NX * NZ * 4);
  const near = await sheet(rest, row(NX, X0, STEP), row(NZ, Z0, STEP), (_, __, n) => data[n * 4], (n, grow) => { data[n * 4 + 1] = grow; data[n * 4 + 2] = shade[n]; return shade[n]; });
  // 遠く：近くの地面と重なる所は、沈めておく
  const far = await sheet(rest, row(209, -2600, 25), row(173, -3800, 25), (x, z) => (Math.abs(x) < 385 && z > -1045 ? -60 : height(x, z) - (Math.abs(x) < 410 && z > -1070 ? 1.5 : 0)));
  const map = new DataTexture(data, NX, NZ, RGBAFormat, FloatType), tint = near.getAttribute('color');
  await rest(); map.minFilter = map.magFilter = NearestFilter; map.needsUpdate = true;
  // 草の色は、足もとの地面と同じ色から始まる
  for (let n = 0; n < NX * NZ; n++) tones.set([tint.getX(n), tint.getY(n), tint.getZ(n), 1].map(v => Math.round(Math.sqrt(clamp(v)) * 255)), n * 4);
  const tone = new DataTexture(tones, NX, NZ, RGBAFormat);
  tone.minFilter = tone.magFilter = LinearFilter; tone.needsUpdate = true;
  return { near, far, map, tone, frame: new Vector3(X0, Z0, STEP), size: new Vector2(NX, NZ) };
}
/** 地面の表を、なめらかに読む（草のシェーダーが使う）。x 高さ・y 草の生え方・z 陰り */
export const GROUND = `
uniform sampler2D ground;
uniform sampler2D groundTone;
uniform vec3 groundFrame;
uniform vec2 groundSize;
vec3 toneAt(vec2 p) { vec3 c = texture2D(groundTone, ((p - groundFrame.xy) / groundFrame.z + 0.5) / groundSize).rgb; return c * c; }
vec4 groundAt(vec2 p) {
  vec2 q = (p - groundFrame.xy) / groundFrame.z, f = fract(q); ivec2 i = ivec2(floor(q));
  return mix(mix(texelFetch(ground, i, 0), texelFetch(ground, i + ivec2(1, 0), 0), f.x), mix(texelFetch(ground, i + ivec2(0, 1), 0), texelFetch(ground, i + ivec2(1, 1), 0), f.x), f.y);
}`;
