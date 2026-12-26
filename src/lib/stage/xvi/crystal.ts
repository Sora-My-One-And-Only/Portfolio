import { BufferAttribute, BufferGeometry, Color, DataArrayTexture, DataTexture, FloatType, Group, LinearFilter, Mesh, NearestFilter, RGBAFormat, ShaderMaterial, Vector3, Vector4 } from 'three';
import { dice } from '../maths';
import { FILM, light, SKY } from './light';
import { block, centre, cleave, cut, type Solid } from './solid';

/** 大きな柱：面は 5 つ（作品の数）。軸から面までの長さ・絵を映す高さ・絵の大きさ（m） */
export const FACES = 5, REACH = 5, LEVEL = 22, SHOT = [5.5, 3.094] as const;
/** 割れる中心。火が、まずここから走る */
export const HEART = new Vector3(0, LEVEL - 3.4, 0);
const TAU = Math.PI * 2;
/** 1 つの立体を切り出す面の数の上限・中に見える割れ目の数 */
const [MOST, VEILS] = [24, 9];
type Plane = [Vector3, number];
const way = (turn: number, rise = 0) => new Vector3(Math.sin(turn) * Math.cos(rise), Math.sin(rise), Math.cos(turn) * Math.cos(rise));
export const carve = (planes: Plane[], r: number, low: number, high: number) => planes.reduce<Solid>((solid, [n, d]) => cut(solid, n, d, -1) ?? solid, block(r, low, high));

/** 柱の面：横の 5 面・その間の細い面・とがった頭・底 */
function pillar(): Plane[] {
  const out: Plane[] = [];
  for (let i = 0; i < FACES; i++) { const a = i / FACES * TAU; out.push([way(a), REACH], [way(a + Math.PI / FACES), REACH * (1.15 + 0.035 * dice(i, 1))]); }
  for (const [a, rise, high] of [[0.25, 0.52, 45], [1.7, 0.40, 49.5], [2.9, 0.80, 49], [4.2, 0.48, 43.5], [5.4, 0.94, 51]]) { const n = way(a, rise); out.push([n, n.dot(new Vector3(0.6, high, -0.4))]); }
  out.push([new Vector3(0, -1, 0), 5]);
  return out;
}
/** 足もとに生えた柱。プロフィールの入口になる 4 本（spike）は、平らな面を手前へ向ける */
interface Shoot { x: number; z: number; r: number; high: number; lean: number; toward: number; spike?: boolean }
export const SPIKES: Shoot[] = [[-11.5, 11.4, 1.30, 0.05], [-7.75, 14.6, 1.48, -0.035], [-4.0, 10.2, 1.26, 0.045], [-0.25, 13.1, 1.40, -0.05]].map(([x, high, r, lean]) => ({ x, z: 13, r, high, lean, toward: Math.PI / 2, spike: true }));
const SHOOTS: Shoot[] = [...SPIKES, { x: -6.4, z: -5.6, r: 2.5, high: 17.5, lean: 0.13, toward: -1.9 }, { x: 6.2, z: -6, r: 2.9, high: 34, lean: 0.11, toward: 1.9 }, { x: 0.8, z: -9.5, r: 2.3, high: 22, lean: 0.10, toward: 3 }, ...Array.from({ length: 9 }, (_, i): Shoot => { const a = i * 2.39996 + 1.9, far = 6.8 + dice(i, 2) * 5, r = 0.6 + dice(i, 3) * 1.0; return { x: Math.sin(a) * far, z: Math.cos(a) * far * (Math.cos(a) > 0 ? 0.5 : 1), r, high: r * (4.4 + dice(i, 4) * 4), lean: 0.12 + dice(i, 5) * 0.30, toward: a }; })];
/** 街の家が、柱と重ならないようにするための、足もとの円 */
export const FEET = SHOOTS.map(({ x, z, r }) => ({ x, z, r }));
function planesOf({ x, z, r, high, lean, toward, spike }: Shoot, i: number) {
  const axis = way(toward, Math.PI / 2 - lean), foot = new Vector3(x, -1.5, z), u = spike ? new Vector3(0, 0, 1) : axis.clone().cross(new Vector3(0.3, 0.1, 1)).normalize(), v = axis.clone().cross(u), planes: Plane[] = [];
  for (let k = 0; k < 6; k++) { const t = k / 6 * TAU + (spike ? 0 : dice(i, k, 6) * 0.3), n = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t)); planes.push([n, n.dot(foot) + r * (spike && !k ? 0.82 : 0.86 + 0.32 * dice(i, k, 7))]); }
  const tip = foot.clone().addScaledVector(axis, high + 1.5);
  for (let k = 0; k < 4; k++) { const t = k / 4 * TAU + 0.6 + dice(i, k, 8), n = axis.clone().multiplyScalar(0.55 + 0.35 * dice(i, k, 9)).addScaledVector(u, Math.cos(t)).addScaledVector(v, Math.sin(t)).normalize(); planes.push([n, n.dot(tip)]); }
  planes.push([new Vector3(0, -1, 0), 4]);
  return planes;
}

/** かけらの集まりを、1 つの形にまとめる。頂点ごとに、どのかけらの・どの面の・縁までどれだけの点かを持つ */
export function weld(parts: { solid: Solid; row: number; whole: number }[]) {
  const [spot, normal, heart, lot, rim]: number[][] = [[], [], [], [], []];
  parts.forEach(({ solid, row, whole }, id) => {
    const mid = centre(solid), broken = solid.filter(face => face.by >= 0), luck = [dice(id, 11), dice(id, 12), dice(id, 13)];
    for (const face of solid) {
      const c = face.spots.reduce((sum, one) => sum.add(one), new Vector3()).divideScalar(face.spots.length), many = face.spots.length, turn = Math.atan2(face.n.x, face.n.z) / TAU * FACES, near = Math.round(turn);
      // 作品の絵を映す面なら、その番号
      const plate = whole === 0 && face.by < 0 && Math.abs(face.n.y) < 1e-3 && Math.abs(turn - near) < 1e-3 ? (near + FACES) % FACES : -1;
      for (let i = 0; i < many; i++) {
        const a = face.spots[i], b = face.spots[(i + 1) % many], half = a.clone().add(b).multiplyScalar(0.5), edge = b.clone().sub(a), far = edge.lengthSq() < 1e-9 ? 0 : c.clone().sub(a).cross(edge.normalize()).length();
        // もとの面の縁が、割れ目かどうか（結晶そのものの角は、火をもらさない）
        const split = face.by >= 0 || broken.some(other => Math.abs(other.n.dot(half) - other.n.dot(other.spots[0])) < 1e-3) ? 1 : 0;
        for (const [one, d] of [[c, far], [a, 0], [b, 0]] as const) { spot.push(one.x, one.y, one.z); normal.push(face.n.x, face.n.y, face.n.z); heart.push(mid.x, mid.y, mid.z); lot.push(...luck, row); rim.push(d, split, face.by >= 0 ? 1 : 0, plate); }
      }
    }
  });
  const shape = new BufferGeometry(), put = (name: string, list: number[], n: number) => shape.setAttribute(name, new BufferAttribute(new Float32Array(list), n));
  put('position', spot, 3); put('normal', normal, 3); put('heart', heart, 3); put('lot', lot, 4); put('rim', rim, 4);
  return shape;
}

const SPIN = `mat3 spin(vec3 a, float t) { float c = cos(t), s = sin(t), k = 1.0 - c; return mat3(a.x * a.x * k + c, a.x * a.y * k + a.z * s, a.x * a.z * k - a.y * s, a.x * a.y * k - a.z * s, a.y * a.y * k + c, a.y * a.z * k + a.x * s, a.x * a.z * k + a.y * s, a.y * a.z * k - a.x * s, a.z * a.z * k + c); }`;
const VERTEX = `
attribute vec3 heart; attribute vec4 lot, rim; uniform float broken, fall, time, whole; uniform vec3 core;
varying vec3 vRest, vN, vEye, vAt; varying vec4 vRim; varying mat3 vBack; flat varying int vRow; varying float vGone;
${SPIN}
void main() {
  // 芯に近いものから、まわりへ割れる。かけらは、画面の上と右の奥へ昇って、宙に留まる（左と下は、文字のために空けておく）
  float far = length(heart - core), go = clamp((broken * 1.75 - far * 0.022 - lot.x * 0.14) / 0.72, 0.0, 1.0), k = whole > 0.5 ? 0.0 : 1.0 - pow(1.0 - go, 2.4), down = max(0.0, fall * 1.5 - lot.y * 0.5);
  vec3 rise = vec3(mix(-3.5, 25.0, lot.x), 27.0 + 19.0 * lot.y, mix(-17.0, -1.0, lot.z)); rise.x += (rise.y - 27.0) * 0.12;
  vec3 off = (transpose(mat3(modelMatrix)) * rise - heart) * k; off.y += 0.16 * k * sin(time * 0.45 + lot.z * 6.3) - down * down * 60.0;
  mat3 turn = spin(normalize(lot.xyz - 0.5 + 0.001), k * (0.3 + 1.5 * lot.y) + 0.06 * k * sin(time * 0.35 + lot.x * 6.3) + down * 2.4);
  vec3 p = heart + turn * (position - heart) * (1.0 - 0.34 * k) + off;
  vec4 w = modelMatrix * vec4(p, 1.0); vAt = w.xyz; vRest = position; vN = normal; vRim = rim; vGone = k; vRow = int((k > 0.02 || whole > 0.5 ? lot.w : 0.0) + 0.5);
  // 目の場所と向きを、割れる前の座標に戻す。中の屈折は、もとの形のままたどる
  vBack = mat3(modelMatrix) * turn; vEye = heart + transpose(turn) * ((inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - off - heart);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAGMENT = `${SKY} ${FILM}
precision highp sampler2DArray;
uniform sampler2D planes; uniform sampler2DArray shots; uniform vec4 veil[${VEILS}], veilAt[${VEILS}]; uniform vec3 core; uniform float spread, show, front, lit[4], shotOn[${FACES}];
varying vec3 vRest, vN, vEye, vAt; varying vec4 vRim; varying mat3 vBack; flat varying int vRow; varying float vGone;
float wave(vec3 q) { return sin(q.x * 1.9 + 1.7 * sin(q.y * 1.3 + q.z * 0.7)) * 0.5 + sin(q.y * 2.3 + 1.9 * sin(q.z * 1.7 - q.x)) * 0.5; }
/** 火は、芯から、だんだん遠くへ広がる */
float reach(vec3 q) { return smoothstep(spread + 2.0, spread - 3.5, length((q - core) * vec3(1.0, 0.70, 1.0)) + wave(q * 0.5) * 1.6); }
const vec3 COLD = vec3(0.30, 0.62, 1.0);
void main() {
  vec3 n = normalize(vN), v = normalize(vRest - vEye), n0 = n;
  bool great = vRow == 0; float px = fwidth(vRim.x) + 1e-4;
  // 割れた面は、貝がらのように波打つ。もとの面には、横に細い成長の段がある
  if (vRim.z > 0.5) n = normalize(n + 0.15 * vec3(wave(vRest * 1.3), wave(vRest.yzx * 1.3 + 3.0), wave(vRest.zxy * 1.3 + 7.0)));
  else if (abs(n.y) < 0.4) { float s = sin(vRest.y * 4.3 + 2.0 * sin(vRest.y * 1.37)) * sin(vRest.y * 0.93 + 1.0 + 0.35 * sin(vRest.x * 0.6)); n = normalize(n + vec3(0.0, 0.085 * smoothstep(0.50, 0.95, s) - 0.06 * smoothstep(0.55, 0.95, -s), 0.0)); }
  if (dot(n, v) > -0.02) n = normalize(n - v * (dot(n, v) + 0.02));
  float f = 0.045 + 0.955 * pow(clamp(1.0 + dot(v, n), 0.0, 1.0), 5.0), left = 1.0 - f; vec3 bright = studio(vBack * reflect(v, n)) * f, c = vec3(0.0), tint = vec3(1.0), dir = refract(v, n, 0.66), at = vRest, first = dir;
  // 街のまわりの柱は、足もとほど、火と光をためている
  float mine = vRow > 0 && vRow <= 4 ? lit[vRow - 1] : 0.0;
  for (int i = 0; i < 5; i++) {
    float t = 1e5; vec3 m = n;
    for (int k = 0; k < ${MOST}; k++) { vec4 one = texelFetch(planes, ivec2(k, vRow), 0); if (one.w > 9e3) break; float d = dot(one.xyz, dir); if (d > 1e-4) { float s = (one.w - dot(one.xyz, at)) / d; if (s < t) { t = s; m = one.xyz; } } }
    t = clamp(t, 0.0, 60.0);
    float path = min(t, 16.0); vec3 glowing = vec3(0.0);
    if (great) {
      // 軸に沿って、光の柱が通っている。心臓のまわりは、火の色
      float flat_ = max(1e-3, dot(dir.xz, dir.xz)), s = clamp(-dot(at.xz, dir.xz) / flat_, 0.0, t); vec3 q = at + dir * s; float d2 = dot(q.xz, q.xz), warm = reach(q) * hot;
      float column = exp(-d2 * 0.34) * min(t, 3.0 / sqrt(flat_)) * (0.55 + 0.45 * sin(q.y * 0.42 + 1.6 * sin(q.y * 0.19 + time * 0.12)));
      glowing += (COLD * 0.30 * (1.0 - warm) + fire * 0.13 * warm * exp(-abs(q.y - core.y) * 0.09)) * column * glow;
      // 中を走る、薄い割れ目
      if (i < 3) for (int j = 0; j < ${VEILS}; j++) {
        vec4 pl = veil[j]; float dn = dot(pl.xyz, dir), z = (pl.w - dot(pl.xyz, at)) / dn; if (z < 0.0 || z > t) continue;
        vec3 e = at + dir * z; vec4 mid = veilAt[j]; float d = length(e - mid.xyz) / mid.w + 0.11 * wave(e * 0.8 + float(j) * 3.0), in_ = smoothstep(1.0, 0.97, d); if (in_ <= 0.0) continue;
        float ridge = 0.5 + 0.5 * sin(d * 30.0 + 2.4 * wave(e * 1.1 + float(j))), edge = smoothstep(0.72, 0.98, d), w = reach(e) * hot;
        glowing += in_ * min(2.6, 1.0 / max(0.05, abs(dn))) * (COLD * 0.105 * (0.22 + 0.60 * ridge * ridge + 1.5 * edge) * (1.0 - w) + fire * w * (0.010 + 0.060 * ridge * ridge * ridge + 0.55 * edge * edge * edge)) * exp(-z * 0.07) * (1.0 - dawn);
      }
    } else {
      float foot = exp(-max(0.0, at.y + dir.y * path * 0.5) * 0.20) * (1.0 - vGone);
      glowing += path * (COLD * (0.007 + 0.024 * foot + 0.12 * mine) + fire * hot * (0.026 * foot + 0.004 * vGone) + fire * mine * 0.13 * exp(-max(0.0, vRest.y - 2.0) * 0.16)) * glow;
    }
    c += left * tint * glowing; // 火の通った所は、赤い光だけを通す
    float burnt = great ? reach(at) * hot : 0.0; tint *= exp(-mix(vec3(0.165, 0.062, 0.030), vec3(0.030, 0.115, 0.210), burnt) * path * (great ? 1.0 : 1.9)); at += dir * t;
    vec3 o = refract(dir, -m, 1.515); float r = dot(o, o) < 0.01 ? 1.0 : 0.045 + 0.955 * pow(clamp(1.0 - dot(o, m), 0.0, 1.0), 5.0);
    if (r < 1.0) c += left * tint * (1.0 - r) * studio(vBack * o) * (1.0 - 0.72 * burnt);
    left *= r; if (left < 0.03) break; dir = reflect(dir, m); at -= m * 1e-3;
  }
  float seen = 0.0, line = 0.0;
  // 作品の絵：正面の面の、少し奥に沈んでいる。正面を向くほど澄み、横を向くと、割れて曇る
  int plate = int(vRim.w + (vRim.w < 0.0 ? -0.5 : 0.5));
  if (plate >= 0 && show > 0.0) {
    float a = float(plate) * ${(TAU / FACES).toFixed(6)}, off = abs(mod(float(plate) - front + 7.5, 5.0) - 2.5); vec3 side = vec3(cos(a), 0.0, -sin(a)), deep = vRest + first * (0.42 / max(0.25, -dot(first, n0)));
    vec2 size = vec2(${SHOT.map(x => x.toFixed(3)).join(', ')}), m = vec2(dot(deep, side), deep.y - ${LEVEL.toFixed(1)}), e = size * 0.5 - abs(m); float cloud = smoothstep(0.10, 0.75, off), b = min(e.x, e.y) - 0.022 * (1.0 + wave(vec3(m * 3.1, a))) - cloud * 0.25 * max(0.0, wave(vec3(m * 0.9, a + 2.0))), pw = fwidth(b) + 1e-4;
    vec2 q = m / size + 0.5 + cloud * 0.05 * vec2(wave(vec3(m, 1.0)), wave(vec3(m.yx, 5.0)));
    seen = smoothstep(-pw, pw, b) * show * shotOn[plate]; line = exp(-abs(b) * 26.0) * show * shotOn[plate];
    vec3 shot = unfilm(plain(texture(shots, vec3(q.x, 1.0 - q.y, float(plate))).rgb) * 0.94) * mix(1.0, 0.16, cloud);
    c = mix(c, shot, seen * (1.0 - 0.35 * cloud)); c += (fire * 0.55 + COLD * 0.10) * line * (1.0 - 0.7 * cloud);
  }
  c += bright * (1.0 - 0.75 * seen);
  // 表に走る割れ目。火は、心臓から外へ、脈を打つ
  if (vRim.y > 0.5) {
    float d = max(0.0, vRim.x + 0.03 * wave(vRest * 3.1)), thin = 0.022 * (0.7 + 0.6 * wave(vRest * 0.9)), wide = max(thin, px * 0.8), beat = 0.75 + 0.35 * sin(length(vRest - core) * 0.55 - time * 1.4), on = (great ? reach(vRest) : 1.0 - 0.62 * smoothstep(0.1, 0.9, vGone)) * hot * (1.0 - 0.94 * seen);
    c += fire * on * beat * (vRim.z > 0.5 ? 0.55 : 1.0) * (4.2 * thin / wide * exp(-d / wide) + 0.42 * exp(-d * 4.2)) + COLD * 0.10 * thin / wide * exp(-d / wide) * (1.0 - on) * step(0.0, spread - 3.0);
  }
  if (vRim.z > 0.5) c += fire * hot * (0.05 + 0.9 * smoothstep(0.0, 0.05, vGone) * exp(-vGone * 7.0));
  // もとの角は、細く光る
  if (vRim.y < 0.5) { float wide = max(0.018, px * 0.8); c += mix(COLD, vec3(1.0, 0.8, 0.6), dawn) * 0.75 * 0.018 / wide * exp(-vRim.x / wide) * (1.0 - 0.9 * seen); }
  gl_FragColor = vec4(mist(min(c, vec3(9.0)), vAt, 0.8), 1.0);
}`;

export async function crystal(rest: () => Promise<void>) {
  const main = pillar(), whole = carve(main, 9, -5, 54), lists = SHOOTS.map(planesOf);
  await rest();
  // 心臓のまわりは細かく、遠くは大きく割る
  const pieces = cleave(whole, mid => 3.6 + 0.30 * Math.abs(mid.y - HEART.y), (a, b) => dice(a, b, 77));
  await rest();
  const rows: Plane[][] = [main, ...lists, ...pieces.map(solid => solid.map((face): Plane => [face.n, face.n.dot(face.spots[0])]))], map = new Float32Array(MOST * rows.length * 4);
  rows.forEach((list, row) => { for (let k = 0; k < MOST; k++) { const [n, d] = list[k] ?? [new Vector3(0, -1, 0), 1e5]; map.set([n.x, n.y, n.z, d], (row * MOST + k) * 4); } });
  const planes = new DataTexture(map, MOST, rows.length, RGBAFormat, FloatType); planes.minFilter = planes.magFilter = NearestFilter; planes.needsUpdate = true;
  const blank = new DataArrayTexture(new Uint8Array(4 * FACES), 1, 1, FACES); blank.needsUpdate = true;
  const veilAt = Array.from({ length: VEILS }, (_, i) => new Vector4((dice(i, 1, 9) - 0.5) * 5, HEART.y + (i < 5 ? (dice(i, 2, 9) - 0.5) * 9 : (dice(i, 2, 9) - 0.35) * 42), (dice(i, 3, 9) - 0.5) * 5, 2.4 + dice(i, 4, 9) * 2.6));
  const veil = veilAt.map((c, i) => { const n = way(dice(i, 5, 9) * TAU, (dice(i, 6, 9) - 0.5) * 1.5); return new Vector4(n.x, n.y, n.z, n.x * c.x + n.y * c.y + n.z * c.z); });
  const own = { planes: { value: planes }, shots: { value: blank }, veil: { value: veil }, veilAt: { value: veilAt }, core: { value: HEART.clone() }, broken: { value: 0 }, fall: { value: 0 }, spread: { value: 0 }, show: { value: 0 }, front: { value: 0 }, lit: { value: [0, 0, 0, 0] }, shotOn: { value: Array<number>(FACES).fill(0) } };
  const make = (alone: number) => new ShaderMaterial({ uniforms: { ...light, ...own, whole: { value: alone } }, vertexShader: VERTEX, fragmentShader: FRAGMENT });
  const great = new Mesh(weld(pieces.map((solid, i) => ({ solid, row: 1 + lists.length + i, whole: 0 }))), make(0)), feet = new Mesh(weld(lists.map((list, i) => ({ solid: carve(list, 34, -4, 34), row: i + 1, whole: 1 }))), make(1)), all = new Group();
  great.frustumCulled = feet.frustumCulled = false; all.add(great, feet);
  return { all, great, feet, own, drop() { planes.dispose(); own.shots.value.dispose(); } };
}

/** 作品の絵を、面ごとに 1 枚ずつ読みこむ。届いたものから、結晶の中に見えてくる */
export function pictures(urls: string[], own: { shots: { value: DataArrayTexture } }, arrived: (face: number) => void) {
  const [wide, high] = [1280, 720], pen = Object.assign(document.createElement('canvas'), { width: wide, height: high }).getContext('2d', { willReadFrequently: true })!, all = new DataArrayTexture(new Uint8Array(wide * high * 4 * FACES), wide, high, FACES), dark = new Color('#05070b').getStyle();
  all.minFilter = all.magFilter = LinearFilter; let on = true;
  urls.forEach((url, i) => {
    const one = new Image(); one.src = url;
    one.decode().then(() => {
      if (!on) return;
      const k = Math.min(wide / one.naturalWidth, high / one.naturalHeight), [w, h] = [one.naturalWidth * k, one.naturalHeight * k];
      pen.fillStyle = dark; pen.fillRect(0, 0, wide, high); pen.drawImage(one, (wide - w) / 2, (high - h) / 2, w, h);
      all.image.data!.set(pen.getImageData(0, 0, wide, high).data, wide * high * 4 * i); all.addLayerUpdate(i); all.needsUpdate = true;
      if (own.shots.value !== all) { own.shots.value.dispose(); own.shots.value = all; }
      arrived(i);
    }).catch(() => {});
  });
  return () => { on = false; all.dispose(); };
}
