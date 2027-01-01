import { Color, DataTexture, DoubleSide, FrontSide, Matrix4, ShaderMaterial, type Texture, Vector2, Vector3, Vector4 } from 'three';
import { type Cut, hairs } from '../pelt';
import { TRUE } from '../shades';
import { ATLAS, CONE, END, FACES, FAR, HALF, HIGH, MID, NEAR, SEATS } from './plan';

const n = (v: number) => v.toFixed(5), v3 = (x = 0, y = 0, z = 0) => ({ value: new Vector3(x, y, z) }), rgb = () => ({ value: new Color(0, 0, 0) }), cos = (deg: number) => Math.cos((deg * Math.PI) / 180);
const blank = new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); blank.needsUpdate = true;
/** 廊下の光。どの質感も、同じ値を見る。1 周ごとの明かりは、描く前に、ここを書き替える */
export const LIT = {
  tLight: { value: blank as Texture }, uBounce1: rgb(), uBounce2: rgb(), uDay: rgb(), uAir: rgb(),
  uBulb1: v3(), uBulb2: v3(), uAxis1: v3(0, -1, 0), uAxis2: v3(0, -1, 0), uBeam1: rgb(), uBeam2: rgb(), uSeep1: rgb(), uSeep2: rgb(), uCone: { value: new Vector2(cos(CONE + 1.5), cos(CONE - 5)) },
  tDark1: { value: null as Texture | null }, tDark2: { value: null as Texture | null }, uDark1: { value: new Matrix4() }, uDark2: { value: new Matrix4() },
  /** 懐中電灯・絵の上の明かり・戸を照らす明かり：場所と、外の縁。向きと、芯の縁 */
  uTorchAt: { value: new Vector4(0, 9, 0, 0.9) }, uTorchTo: { value: new Vector4(0, -1, 0, 0.95) }, uTorch: rgb(),
  /** 戸の丸い窓の明るさ、戸の開き具合、廊下の終わり、霧の濃さ */
  uEyes: { value: 0 }, uWho: { value: new Vector2(9, 0) }, /** 時計の数字の明るさ・懐中電灯で絵が見える割合 */ uDial: { value: 1 }, uBySpot: { value: 0 }, uGape: { value: 0 }, uEnd: { value: END }, uHaze: { value: 0.05 },
  /** 文字のうしろの、湿って暗くなった所：場所と、半分の大きさ・濃さ */
  uDamp: { value: [0, 1, 2].map(() => new Vector4(0, -9, 0, 0)) }, uSpan: { value: [0, 1, 2].map(() => new Vector3(1, 1, 1)) },
};
const seat = Object.fromEntries(FACES.map(name => [name, `vec4(${SEATS[name].map(n).join(', ')})`]));

/** 廊下のどこから、どちらを見ると、何がどれくらい明るいか。映りこみと、小物に回りこむ光に使う */
const ROOM = /* glsl */ `
uniform sampler2D tLight; uniform vec3 uBounce1, uBounce2, uDay, uAir, uBulb1, uBulb2, uAxis1, uAxis2, uBeam1, uBeam2, uSeep1, uSeep2, uTorch; uniform vec2 uCone; uniform float uEyes, uGape, uEnd, uHaze;
uniform sampler2DShadow tDark1, tDark2; uniform mat4 uDark1, uDark2; uniform vec4 uTorchAt, uTorchTo;
const float HALF = ${n(HALF)}, HIGH = ${n(HIGH)}, FAR = ${n(FAR)}, NEAR = ${n(NEAR)}, END = ${n(END)}, MID = ${n(MID)}; const vec3 PLASTER = vec3(0.150, 0.132, 0.062), BOARDS = vec3(0.052, 0.026, 0.013), CEIL = vec3(0.20, 0.182, 0.115);
vec2 onto(vec4 s, vec2 q, float lod) { vec2 g = 0.5 * exp2(lod) / vec2(${n(ATLAS[0])}, ${n(ATLAS[1])}); return clamp(s.xy + clamp(q, 0.0, 1.0) * s.zw, s.xy + g, s.xy + s.zw - g); }
vec3 bounce(vec4 l) { l *= l; return l.r * uBounce1 + l.g * uBounce2 + l.b * uDay + l.a * uAir; }
vec3 baked(vec4 s, vec2 q, float lod) { return bounce(textureLod(tLight, onto(s, q, lod), lod)); }
vec3 lamp(vec3 p, vec3 to, vec3 bulb, vec3 axis, vec3 beam, vec3 seep) { vec3 l = bulb - p; float q = dot(l, l); l *= inversesqrt(q); return (beam * smoothstep(uCone.x, uCone.y, dot(-l, axis)) + seep) * max(dot(to, l), 0.0) / (q + 0.02); }
vec3 lamps(vec3 p, vec3 to) { return lamp(p, to, uBulb1, uAxis1, uBeam1, uSeep1) + lamp(p, to, uBulb2, uAxis2, uBeam2, uSeep2); }
vec3 leftOf(vec3 p, float k) { return PLASTER * (baked(${seat.left}, vec2(-p.z / FAR, p.y / HIGH), k) + lamps(vec3(-HALF, p.yz), vec3(1.0, 0.0, 0.0))); }
vec3 rightOf(vec3 p, float k) { return PLASTER * (baked(${seat.right}, vec2(-p.z / NEAR, p.y / HIGH), k) + lamps(vec3(HALF, p.yz), vec3(-1.0, 0.0, 0.0))); }
vec3 outerOf(vec3 p, float k) { return PLASTER * (baked(${seat.outer}, vec2((p.x + HALF) / (END + HALF), p.y / HIGH), k) + lamps(vec3(p.xy, -FAR), vec3(0.0, 0.0, 1.0))); }
vec3 innerOf(vec3 p, float k) { return PLASTER * (baked(${seat.inner}, vec2((p.x - HALF) / (END - HALF), p.y / HIGH), k) + lamps(vec3(p.xy, -NEAR), vec3(0.0, 0.0, -1.0))); }
vec3 startOf(vec3 p, float k) { return PLASTER * (baked(${seat.start}, vec2((p.x + HALF) / (2.0 * HALF), p.y / HIGH), k) + lamps(vec3(p.xy, 0.0), vec3(0.0, 0.0, -1.0))); }
/** 突き当たり：うさぎの戸と、光る丸い窓 */
vec3 endOf(vec3 p, float k) {
  vec3 c = baked(${seat.end}, vec2((-p.z - NEAR) / (FAR - NEAR), p.y / HIGH), k) + lamps(vec3(uEnd, p.yz), vec3(-1.0, 0.0, 0.0)); vec2 e = vec2(p.z + MID, p.y); float b = 0.03 + 0.30 * k / 5.0, door = smoothstep(0.98 + b, 0.98 - b, length(vec2(e.x, max(0.0, e.y - 1.0) * 0.72)));
  c *= mix(PLASTER, vec3(0.055, 0.016, 0.008), door * (1.0 - 0.8 * uGape)); return c + uEyes * (1.0 - uGape) * vec3(1.0, 0.60, 0.20) * smoothstep(0.235 + b, 0.235 - b, length(vec2(abs(e.x) - 0.41, e.y - 1.01)));
}
vec3 floorOf(vec3 p, float k) { return BOARDS * ((p.x < HALF ? baked(${seat.floorA}, vec2(-p.z / FAR, (p.x + HALF) / (2.0 * HALF)), k) : baked(${seat.floorB}, vec2((p.x - HALF) / (END - HALF), (-p.z - NEAR) / (FAR - NEAR)), k)) + lamps(vec3(p.x, 0.0, p.z), vec3(0.0, 1.0, 0.0))); }
vec3 ceilOf(vec3 p, float k) { return CEIL * (p.x < HALF ? baked(${seat.ceilA}, vec2(-p.z / FAR, (p.x + HALF) / (2.0 * HALF)), k) : baked(${seat.ceilB}, vec2((p.x - HALF) / (END - HALF), (-p.z - NEAR) / (FAR - NEAR)), k)); }
/** p から d の向きに見えるもの。blur は、ぼけ（0〜1） */
vec3 room(vec3 p, vec3 d, float blur) {
  vec3 i = 1.0 / (d + step(abs(d), vec3(0.00001)) * 0.0001), la = vec3(-HALF, 0.0, -FAR), ha = vec3(HALF, HIGH, 0.0), lb = la, hb = vec3(uEnd, HIGH, -NEAR), a0 = (la - p) * i, a1 = (ha - p) * i, b0 = (lb - p) * i, b1 = (hb - p) * i, an = min(a0, a1), ax = max(a0, a1), bn = min(b0, b1), bx = max(b0, b1);
  float ai = max(an.x, max(an.y, an.z)), ao = min(ax.x, min(ax.y, ax.z)), bi = max(bn.x, max(bn.y, bn.z)), bo = min(bx.x, min(bx.y, bx.z)), t = ai <= 0.001 ? ao : -1.0; t = bi <= 0.001 ? max(t, bo) : t;
  if (bi <= t + 0.002 && bo > t) t = bo; if (ai <= t + 0.002 && ao > t) t = ao; t = max(t, 0.0); vec3 h = p + d * t; float k = blur * 5.0;
  if (h.y < 0.004) return floorOf(h, k); if (h.y > HIGH - 0.004) return ceilOf(h, k); if (h.x < -HALF + 0.004) return leftOf(h, k); if (h.z < -FAR + 0.004) return outerOf(h, k); if (h.x > uEnd - 0.004) return endOf(h, k); if (h.z > -0.004) return startOf(h, k);
  return abs(h.x - HALF) < 0.004 && h.z > -NEAR ? rightOf(h, k) : innerOf(h, k);
}
/** 小物に、まわりの面から回りこむ光（面の向きで、なめらかに混ぜる） */
vec3 around(vec3 p, vec3 to) {
  vec3 w = to * to, x = to.x < 0.0 ? leftOf(p, 4.0) : p.z > -NEAR ? rightOf(p, 4.0) : endOf(vec3(uEnd, p.yz), 5.0) * 0.6, y = to.y < 0.0 ? floorOf(p, 3.0) : ceilOf(p, 4.0), z = to.z < 0.0 ? outerOf(p, 4.0) : p.x > HALF ? innerOf(p, 4.0) : startOf(p, 4.0); return (x * w.x + y * w.y + z * w.z) * 1.6 + uAir * 0.9;
}`;

const SHINE = /* glsl */ `
struct Skin { vec3 base; vec3 to; float rough; float metal; float open; };
float shade(sampler2DShadow t, mat4 m, vec3 p) {
  vec4 q = m * vec4(p, 1.0); if (q.w <= 0.0) return 1.0; vec3 s = q.xyz / q.w * 0.5 + 0.5; if (max(abs(s.x - 0.5), abs(s.y - 0.5)) > 0.499) return 1.0; s.z -= 0.00012 + 0.0004 / q.w; float r = 0.0035 / q.w * 1.6 + 0.0006, sum = texture(t, s);
  sum += texture(t, vec3(s.xy + vec2(0.62, 0.78) * r, s.z)) + texture(t, vec3(s.xy + vec2(-0.86, 0.46) * r, s.z)) + texture(t, vec3(s.xy + vec2(-0.52, -0.80) * r, s.z)) + texture(t, vec3(s.xy + vec2(0.90, -0.40) * r, s.z)); return sum * 0.2;
}
/** 1 つの光。e は、そこに届く強さ、l は光のほうの向き */
void add(Skin s, vec3 v, vec3 l, vec3 e, vec3 f0, inout vec3 soft, inout vec3 hard) {
  float nl = clamp(dot(s.to, l), 0.0, 1.0); if (nl <= 0.0) return; soft += e * nl;
  vec3 h = normalize(l + v); float a = max(0.02, s.rough * s.rough), aa = a * a, nh = clamp(dot(s.to, h), 0.0, 1.0), nv = clamp(dot(s.to, v), 0.02, 1.0), d = nh * nh * (aa - 1.0) + 1.0, g = 0.5 / max(nl * sqrt(nv * nv * (1.0 - aa) + aa) + nv * sqrt(nl * nl * (1.0 - aa) + aa), 0.0001);
  hard += e * nl * min(aa / (d * d) * g, 60.0) * (f0 + (1.0 - f0) * pow(1.0 - clamp(dot(v, h), 0.0, 1.0), 5.0));
}
vec3 torch(vec3 p, out vec3 l) { l = uTorchAt.xyz - p; float q = dot(l, l); l *= inversesqrt(q); float c = dot(-l, uTorchTo.xyz), k = smoothstep(uTorchAt.w, uTorchTo.w, c); return uTorch * (k * k * (0.66 + 0.20 * smoothstep(uTorchTo.w, 1.0, c))) / (q + 0.15); }
/** 電球のまわりの、空気の明るさ */
vec3 air(vec3 p) {
  vec3 d = p - cameraPosition; float len = length(d); d /= len; vec3 sum = vec3(0.0), a = cameraPosition - uBulb1, b = cameraPosition - uBulb2; float x = dot(d, a), s = 1.0 / sqrt(max(dot(a, a) - x * x, 0.012)); sum += (uSeep1 * 3.0 + uBeam1 * 0.10) * s * (atan((len + x) * s) - atan(x * s));
  x = dot(d, b); s = 1.0 / sqrt(max(dot(b, b) - x * x, 0.012)); sum += (uSeep2 * 3.0 + uBeam2 * 0.10) * s * (atan((len + x) * s) - atan(x * s)); return sum * uHaze;
}
/** 面 1 つを照らす。dim は、焼いた光。mirror は、まわりの映りこみの強さ */
vec3 shine(Skin s, vec3 p, vec3 dim, float mirror) {
  vec3 v = normalize(cameraPosition - p), f0 = mix(vec3(0.045), s.base, s.metal), soft = dim * s.open, hard = vec3(0.0), l, e; float q;
  l = uBulb1 - p; q = dot(l, l); l *= inversesqrt(q); e = uBeam1 * smoothstep(uCone.x, uCone.y, dot(-l, uAxis1)); if (max(e.r, e.g) > 0.0005 * q) e *= shade(tDark1, uDark1, p + normalize(vN) * 0.006); add(s, v, l, (e + uSeep1) / (q + 0.02), f0, soft, hard);
  l = uBulb2 - p; q = dot(l, l); l *= inversesqrt(q); e = uBeam2 * smoothstep(uCone.x, uCone.y, dot(-l, uAxis2)); if (max(e.r, e.g) > 0.0005 * q) e *= shade(tDark2, uDark2, p + normalize(vN) * 0.006); add(s, v, l, (e + uSeep2) / (q + 0.02), f0, soft, hard);
  e = torch(p, l); add(s, v, l, e, f0, soft, hard);
  if (mirror > 0.0) { float nv = clamp(dot(s.to, v), 0.0, 1.0); vec3 r = reflect(-v, s.to); hard += room(p + s.to * 0.004, r, clamp(s.rough * 1.1, 0.0, 1.0)) * (f0 + (max(vec3(1.0 - s.rough), f0) - f0) * pow(1.0 - nv, 5.0)) * mirror * s.open; }
  return s.base * (1.0 - s.metal) * soft + hard;
}`;
export const TOOLS = /* glsl */ `
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float wave(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y); }
float waves(vec2 p) { return wave(p) * 0.55 + wave(p * 2.13 + 17.3) * 0.29 + wave(p * 4.37 + 41.7) * 0.16; }`;
const VERTEX = /* glsl */ `
attribute vec3 color; attribute vec2 glim; varying vec3 vP, vN, vTint, vRight, vUp; varying vec2 vAt, vGlim;
//FURHEAD
#ifdef SHELL
uniform float uEnd;
#endif
void main() {
  vec3 transformed = position, objectNormal = normal; vec2 at = uv;
  //FUR
  vec3 q = transformed;
  #ifdef SHELL
  // 廊下がのびている回は、突き当たりを、その分だけ向こうへ引く
  float far = (uEnd - ${END.toFixed(3)}) * step(${(END - 1.5).toFixed(3)}, q.x); q.x += far; at.x += far;
  #endif
  vec4 w = modelMatrix * vec4(q, 1.0); mat3 turn = mat3(modelMatrix); vP = w.xyz; vN = turn * normal; vRight = turn[0]; vUp = turn[1]; vTint = color; vAt = at; vGlim = glim; gl_Position = projectionMatrix * viewMatrix * w;
  //FURRAY
}`;

export interface Make {
  /** base・rough・metal・to（面の向き）・open を決める GLSL。glow に、自分で光る分を足す */
  body: string; head?: string; own?: Record<string, { value: unknown }>;
  /** 壁に沿うもの：焼いた光を、光の絵の中の場所（glim）で読む */
  lies?: boolean; mirror?: number; both?: boolean; clear?: boolean; /** 毛（pelt.ts の作り方）。毛の長さの割合は、glim の y */ fur?: Cut; name: string;
}
/** 廊下の物の質感を、1 つ作る */
export function look({ body, head = '', own = {}, lies = false, mirror = 0, both = false, clear = false, fur, name }: Make) {
  const set = fur && hairs({ grow: 'glim.y', ...fur }), one = new ShaderMaterial({
    name: `pt-${name}`, uniforms: { ...LIT, ...own, ...set?.own }, side: both ? DoubleSide : FrontSide, transparent: clear, depthWrite: !clear, alphaToCoverage: Boolean(set), defines: lies ? { SHELL: 1 } : {},
    vertexShader: set ? VERTEX.replace('//FURHEAD', `${set.head} varying vec3 vFace;`).replace('//FURRAY', 'vFace = normal; vRay = transpose(turn) * (w.xyz - cameraPosition);').replace('//FUR', () => set.vertex) : VERTEX,
    fragmentShader: `precision highp float; varying vec3 vP, vN, vTint, vRight, vUp; varying vec2 vAt, vGlim; ${set ? `${set.head} varying vec3 vFace; uniform sampler2D strands; ${set.lib}` : ''}\n${ROOM}\n${SHINE}\n${TOOLS}\n${TRUE}\n${head}
void main() {
  vec3 plain = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), to = plain, base = vTint, glow = vec3(0.0); float rough = 0.6, metal = 0.0, open = 1.0, alpha = 1.0, mirror = ${n(mirror)};
  ${set ? `vec4 diffuseColor = vec4(1.0); ${set.fragment}` : ''}
  ${body}
  ${set ? `diffuseColor.rgb = base; ${set.tone} base = diffuseColor.rgb; alpha = diffuseColor.a; to = normalize(to + (vec3(viewMatrix[0].x, viewMatrix[1].x, viewMatrix[2].x) * lieBy.x + vec3(viewMatrix[0].y, viewMatrix[1].y, viewMatrix[2].y) * lieBy.y) * 0.34);` : ''}
  Skin s = Skin(base, to, rough, metal, open); vec3 dim = ${lies ? 'bounce(texture(tLight, vGlim))' : 'around(vP, to)'};
  gl_FragColor = vec4(shine(s, vP, dim, mirror) + glow + air(vP), alpha);
}`,
  });
  if (set) { const drop = one.dispose.bind(one); one.dispose = () => { drop(); set.drop(); }; }
  return Object.assign(one, { many: set?.many ?? 1 });
}
