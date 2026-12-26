import { BoxGeometry, BufferAttribute, type BufferGeometry, Color, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, DoubleSide, ShaderMaterial, SphereGeometry, Vector3, Vector4 } from 'three';
import { clay, type Lump } from '../clay';
import { dice, mix, ramp } from '../maths';
import { AIR, LIT, light, stuff, SUNLIT, WIND } from './look';
import { bit, fuse, taper } from './make';

const [MANE, BUFF, PALE, HIDE, DARK] = ['#47190f', '#94693b', '#d2b37c', '#6d472c', '#3b2517'];
/** 垂れ耳の、大きな獣。前は -z、足もとが原点。肩の高さは 5 m */
const LUMPS: Lump[] = [
  { a: [0, 2.95, 0.5], r: 1, size: [1.42, 1.30, 2.7], color: BUFF, k: 0.5 }, { a: [0, 3.80, -1.15], r: 1, size: [1.30, 1.45, 1.65], color: MANE, k: 0.6 }, { a: [0, 3.05, 2.35], r: 1, size: [1.38, 1.34, 1.30], color: BUFF, k: 0.5 },
  { a: [0, 3.45, -2.1], b: [0, 3.05, -3.3], r: 1.0, r2: 0.82, color: MANE, k: 0.5 }, { a: [0, 2.95, -3.75], r: 1, size: [0.82, 0.86, 1.0], color: BUFF, k: 0.4 }, { a: [0, 2.52, -4.45], r: 1, size: [0.56, 0.48, 0.58], color: PALE, k: 0.3 }, { a: [0.34, 2.50, -4.35], r: 0.42, twin: true, color: PALE, k: 0.2 },
  { a: [1.0, 2.5, -1.55], b: [1.0, 0.5, -1.6], r: 0.62, r2: 0.40, twin: true, color: HIDE, k: 0.35 }, { a: [1.0, 0.30, -1.85], r: 1, size: [0.52, 0.32, 0.74], twin: true, color: DARK, k: 0.2 },
  { a: [1.06, 2.25, 1.95], r: 1, size: [0.72, 1.1, 1.05], twin: true, color: BUFF, k: 0.35 }, { a: [1.10, 1.4, 2.25], b: [1.10, 0.42, 2.0], r: 0.46, r2: 0.36, twin: true, color: HIDE, k: 0.3 }, { a: [1.10, 0.28, 1.5], r: 1, size: [0.48, 0.30, 1.05], twin: true, color: DARK, k: 0.2 },
  { a: [0.62, 3.55, -3.55], b: [1.15, 3.38, -3.6], r: 0.26, r2: 0.30, twin: true, color: BUFF, k: 0.25 }, { a: [1.52, 2.02, -3.72], r: 1, size: [0.18, 1.52, 0.58], turn: [0, 0, 0.16], twin: true, color: PALE, k: 0.25 },
  { a: [0, 3.75, 3.75], r: 0.58, color: PALE, k: 0.15 },
];
/** 歩く・首を振る・寝そべる・耳が揺れる、を、頂点の場所から決める。gait：歩みの時計・歩幅・寝る割合・息、nod：うつむき・横向き・耳の横揺れ・前後の揺れ */
const STIR = `
uniform vec4 gait, nod;
void roll(inout vec3 p, inout vec3 n, vec3 o, float a) { float s = sin(a), c = cos(a); mat2 m = mat2(c, s, -s, c); p -= o; p.yz = m * p.yz; p += o; n.yz = m * n.yz; }
void swing(inout vec3 p, inout vec3 n, vec3 o, float a) { float s = sin(a), c = cos(a); mat2 m = mat2(c, -s, s, c); p -= o; p.xz = m * p.xz; p += o; n.xz = m * n.xz; }
void lean(inout vec3 p, inout vec3 n, vec3 o, float a) { float s = sin(a), c = cos(a); mat2 m = mat2(c, s, -s, c); p -= o; p.xy = m * p.xy; p += o; n.xy = m * n.xy; }
void stir(inout vec3 p, inout vec3 n) {
  float lay = gait.z, on = 1.0 - lay, hind = step(0.2, p.z), side = step(0.0, p.x), z0 = mix(-1.55, 2.0, hind), w = smoothstep(2.5, 1.3, p.y) * smoothstep(0.25, 0.6, abs(p.x)) * step(-3.0, p.z), ph = gait.x + 6.2832 * (0.5 * side + 0.25 * (1.0 - hind));
  roll(p, n, vec3(0.0, 0.95, z0), -gait.y * on * max(0.0, cos(ph)) * smoothstep(1.35, 0.6, p.y) * w * 1.3); roll(p, n, vec3(0.0, 2.5, z0), gait.y * on * sin(ph) * w);
  float ear = smoothstep(0.70, 0.98, abs(p.x)) * smoothstep(-2.95, -3.15, p.z) * clamp((3.6 - p.y) / 2.4, 0.0, 1.0);
  lean(p, n, vec3(sign(p.x) * 1.1, 3.5, 0.0), ear * (nod.z + sign(p.x) * (0.10 + 0.05 * sin(gait.x * 2.0)))); roll(p, n, vec3(0.0, 3.5, -3.6), -ear * (nod.w + 0.10 * gait.y * sin(gait.x * 2.0 + 0.6)));
  float head = smoothstep(-2.0, -3.3, p.z); swing(p, n, vec3(0.0, 3.4, -2.3), -nod.y * head); roll(p, n, vec3(0.0, 3.4, -2.3), -nod.x * head + 0.04 * on * gait.y * sin(gait.x * 2.0) * head);
  float up = smoothstep(0.8, 2.6, p.y); p.x *= 1.0 + 0.020 * sin(gait.w) * up; p.y += (0.055 * gait.y * on * cos(gait.x * 2.0) + 0.030 * sin(gait.w)) * up;
  p.y = mix(p.y, max(0.10 + p.y * 0.12, p.y - 1.95), lay);
}`;

/** 毛の長さ（m）。たてがみと、腹の裾が長く、顔と足もとは短い */
function long(x: number, y: number, z: number) {
  if (z < -4.78) return 0; if (z < -4.3) return 0.17; if (y < 0.42) return 0; if (z < -3.05 && Math.abs(x) > 0.86) return 0.42;
  if (z < -3.5) return mix(0.24, 0.85, ramp(3.0, 3.6, y)); if (y < 1.35) return mix(0.24, 0.46, ramp(0.5, 1.3, y)); const mane = ramp(1.2, -0.6, z) * ramp(2.0, 3.2, y);
  return mix(mix(0.80, 1.18, 1 - ramp(1.7, 2.6, y)), 1.35, mane);
}
export interface Hide { body: BufferGeometry; locks: InstancedBufferGeometry }
/** 体と、毛の房を作る。horned は、群れの主（枝分かれした角がある） */
export async function hides(rest: () => Promise<void>, many: number): Promise<{ plain: Hide; lord: Hide }> {
  const skin = await clay(LUMPS, 0.19, rest), spot = skin.getAttribute('position'), index = skin.index!; skin.setAttribute('uv', new BufferAttribute(new Float32Array(spot.count * 2).fill(0.06), 2)); await rest();
  const [a, b, c, u, v] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()], sums: number[] = []; let sum = 0;
  for (let i = 0; i < index.count; i += 3) { a.fromBufferAttribute(spot, index.getX(i)); b.fromBufferAttribute(spot, index.getX(i + 1)); c.fromBufferAttribute(spot, index.getX(i + 2)); sum += u.subVectors(b, a).cross(v.subVectors(c, a)).length(); sums.push(sum); }
  const seat: number[] = [], way: number[] = [], dye: number[] = [], normal = skin.getAttribute('normal');
  for (let k = 0; seat.length < many * 4 && k < many * 3; k++) {
    const r = dice(k, 1, 91) * sum; let [low, high] = [0, sums.length - 1]; while (low < high) { const mid = low + high >> 1; if (sums[mid] < r) low = mid + 1; else high = mid; }
    let [s, t] = [dice(k, 2, 91), dice(k, 3, 91)]; if (s + t > 1) [s, t] = [1 - s, 1 - t]; const [i, j, l] = [0, 1, 2].map(n => index.getX(low * 3 + n));
    const mix3 = (from: typeof spot, out: Vector3) => out.set(0, 0, 0).addScaledVector(u.fromBufferAttribute(from, i), 1 - s - t).addScaledVector(u.fromBufferAttribute(from, j), s).addScaledVector(u.fromBufferAttribute(from, l), t);
    mix3(spot as typeof spot, a); mix3(normal as typeof spot, b).normalize(); const len = long(a.x, a.y, a.z); if (!len) continue;
    const mane = ramp(1.9, -0.9, a.z + (dice(k, 5, 91) - 0.5) * 1.0) * ramp(1.7, 3.1, a.y + (dice(k, 6, 91) - 0.5) * 0.7) * (a.z < -3.4 ? ramp(2.9, 3.5, a.y) : 1), dark = 1 - ramp(0.5, 2.1, a.y);
    seat.push(a.x, a.y, a.z, len); way.push(b.x, b.y, b.z, dice(k, 4, 91)); dye.push(mane, dark);
  }
  const locks = new InstancedBufferGeometry(); locks.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.5, 0.3, 0, 0.5, 0.3, 0, -0.5, 0.58, 0, 0.5, 0.58, 0, -0.5, 0.82, 0, 0.5, 0.82, 0, 0, 1, 0]), 3)); locks.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6, 6, 5, 7, 6, 7, 8]);
  locks.setAttribute('seat', new InstancedBufferAttribute(new Float32Array(seat), 4)); locks.setAttribute('way', new InstancedBufferAttribute(new Float32Array(way), 4)); locks.setAttribute('dye', new InstancedBufferAttribute(new Float32Array(dye), 2)); locks.instanceCount = seat.length / 4;
  await rest();
  // 前歯は、うさぎのまま大きくなって、牙になった
  const face = () => [-1, 1].flatMap(s => [bit(new BoxGeometry(0.27, 1.05, 0.15, 3, 6, 1), (_, y) => new Color('#b99a68').lerp(new Color('#f3e8cc'), ramp(0.5, -0.1, y)), { at: [s * 0.155, 1.86, -4.84], turn: [0.16, 0, s * 0.035] }, 0.55), bit(new SphereGeometry(0.115, 12, 10), '#0e0907', { at: [s * 0.735, 3.10, -4.20] }, 1), bit(new SphereGeometry(0.03, 8, 6), '#ffffff', { at: [s * 0.80, 3.16, -4.29] }, 0)]).concat(bit(new SphereGeometry(0.2, 14, 10), '#2c1a15', { at: [0, 2.74, -4.96], size: [1.25, 0.8, 0.7] }, 0.75));
  const horn = (s: number) => { const tint = (_: number, y: number) => new Color('#3a2a20').lerp(new Color('#e8d9b8'), ramp(3.9, 6.6, y)), arm = (points: [number, number, number][], r: number) => bit(taper(points.map(([x, y, z]) => [x * s, y, z]), t => r * (1 - t) ** 0.7 + 0.015, 16, 8), tint, {}, 0.45); return [arm([[0.38, 3.55, -3.75], [0.95, 4.45, -3.65], [1.75, 5.2, -4.05], [2.0, 6.4, -4.7], [1.65, 7.5, -5.0]], 0.24), arm([[1.60, 5.05, -3.95], [2.35, 5.45, -4.6], [2.75, 6.2, -5.3]], 0.15), arm([[1.95, 6.1, -4.55], [2.65, 6.75, -4.5], [2.9, 7.6, -4.55]], 0.12), arm([[0.85, 4.30, -3.65], [0.95, 4.75, -4.4], [0.8, 5.4, -5.0]], 0.13)]; };
  return { plain: { body: fuse([skin.clone(), ...face()]), locks }, lord: { body: fuse([skin, ...face(), ...horn(-1), ...horn(1)]), locks } };
}

export interface Coat { mane?: string; maneTip?: string; buff?: string; buffTip?: string }
export interface Mood { /** 歩みの時計（1 歩で 2π）と、歩幅 */ step: number; stride: number; /** 寝そべる */ lay: number; /** うつむき（下が正）・横向き（右が正） */ pitch: number; yaw: number; /** 耳の揺れ（横・前後） */ ears: [number, number]; /** 息の時計 */ breath: number; /** 毛の逆立ち */ bristle: number }
export const quiet = (): Mood => ({ step: 0, stride: 0, lay: 0, pitch: 0, yaw: 0, ears: [0, 0], breath: 0, bristle: 0 });
/** 獣 1 頭。形は使い回し、色と動きだけを、1 頭ずつ持つ */
export function beast(hide: Hide, size = 1, { mane = MANE, maneTip = '#98492a', buff = BUFF, buffTip = '#dcb87e' }: Coat = {}) {
  const all = new Group(), own = { gait: { value: new Vector4() }, nod: { value: new Vector4() }, fur: { value: [mane, maneTip, buff, buffTip].map(one => new Color(one)) }, big: { value: size }, bristle: { value: 0 }, sole: { value: 0 } };
  const body = new Mesh(hide.body, stuff({ dirt: 0.12, uniforms: own, before: STIR, sway: 'stir(p, n);' }));
  const locks = new Mesh(hide.locks, new ShaderMaterial({
    side: DoubleSide, uniforms: { ...light, ...own },
    vertexShader: `uniform float time; uniform vec3 wind; attribute vec4 seat, way; attribute vec2 dye; uniform float big, bristle, sole; varying vec3 vAt, vN; varying vec4 vLock; varying vec2 vDye; ${WIND}${STIR}
      void main() {
        vec3 p0 = seat.xyz, n0 = way.xyz; stir(p0, n0); vec3 at = (modelMatrix * vec4(p0, 1.0)).xyz, n = normalize(mat3(modelMatrix) * n0), back = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0));
        vec3 d = vec3(0.0, -1.0, 0.0) + back * 0.55; vec3 comb = normalize(d - n * dot(d, n) + n * (0.10 + 0.22 * way.w + 1.2 * bristle)), side = normalize(cross(n, comb)); float t = position.y, len = seat.w * big * (0.80 + 0.65 * way.w), w = min(0.22, 0.07 + 0.11 * seat.w) * big * (1.0 - 0.75 * pow(t, 1.7));
        vec2 g = gust(at.xz + p0.xy * 0.4); vec3 p = at + n * 0.13 * len * sin(t * 2.7) + comb * t * len + vec3(g.x, 0.18 * length(g), g.y) * t * t * len * 0.75 - vec3(0.0, 0.22 * t * t * len, 0.0) + side * position.x * w;
        p.y = max(p.y, sole + 0.05 + 0.1 * way.w); vAt = p; vN = n * (1.0 + 0.4 * t) + side * position.x * 1.5 + comb * 0.15; vLock = vec4(position.x + 0.5, t, way.w, smoothstep(0.2, 3.4, p0.y)); vDye = dye; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `${AIR}${SUNLIT}${LIT} uniform vec3 fur[4]; varying vec3 vAt, vN; varying vec4 vLock; varying vec2 vDye;
      void main() {
        float t = vLock.y, u = vLock.x * 5.0 + vLock.z * 7.0, soft = fwidth(u), strand = mix(0.5 + 0.5 * sin(u * 6.2832), 0.5, smoothstep(0.2, 0.6, soft)); vec3 n = normalize(vN);
        vec3 base = mix(mix(fur[2], fur[3], t * t), mix(fur[0], fur[1], pow(t, 1.5)), vDye.x) * mix(1.0, 0.48, vDye.y) * (0.72 + 0.42 * vLock.z) * (0.80 + 0.34 * strand) * mix(0.30, 1.0, smoothstep(0.0, 0.55, t)) * (0.55 + 0.45 * vLock.w);
        float sun = sunlit(vAt + n * 0.08); vec3 c = lit(base, n, vAt, sun, 0.10, 0.0), v = normalize(vAt - cameraPosition); c += sunTone * base * sun * pow(max(0.0, dot(v, sunWay)), 3.0) * t * 0.55;
        gl_FragColor = show(air(c, vAt));
        #include <colorspace_fragment>
      }`,
  }));
  body.frustumCulled = locks.frustumCulled = false; all.add(body, locks); all.scale.setScalar(size);
  return {
    all, body, locks, size,
    set(m: Mood, floor: number) { own.gait.value.set(m.step, m.stride, m.lay, m.breath); own.nod.value.set(m.pitch, m.yaw, m.ears[0], m.ears[1]); own.bristle.value = m.bristle; own.sole.value = floor; },
  };
}
export type Beast = ReturnType<typeof beast>;
