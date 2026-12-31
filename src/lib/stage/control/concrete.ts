import { type IUniform, MeshDepthMaterial, MeshStandardMaterial, RGBADepthPacking, type Texture, Vector3, Vector4 } from 'three';
import { dropSkin, skin, type Skin, skinUrl, tiling } from '../skins';
import { NOISE } from '../stuff';
import { AREA } from './field';

/** 石の縁の面取り（m）と、石どうしのすき間 */
const EDGE = 0.020, GAP = 0.004;
/** 板の型枠の跡が残った石・つるりとした石・古い白い塗料のはげ方 */
export interface Stone { board: Skin; plain: Skin; worn: Texture }
export const stones = async (): Promise<Stone> => { const [board, plain, worn] = await Promise.all([skin('concrete-board'), skin('concrete-smooth'), tiling(skinUrl('paint-worn', 'mask'), false)]); return { board, plain, worn }; };
export const dropStone = ({ board, plain, worn }: Stone) => { dropSkin(board); dropSkin(plain); worn.dispose(); };

/** 奥で光っている四角い面。穴の内側の壁を、近い所は白く、離れるほど赤く照らす */
export interface Glow { /** 左・下・右・上（m） */ at: [number, number, number, number]; z: number; /** 光が届く長さ（m） */ reach: number; power: number }
/** 6 つの壁で分け合う値 */
export const shared = ({ board, plain, worn }: Stone, field: Texture) => ({ baseA: { value: board.base }, norA: { value: board.nor }, ormA: { value: board.orm }, baseB: { value: plain.base }, norB: { value: plain.nor }, ormB: { value: plain.orm }, worn: { value: worn }, field: { value: field }, glowAt: { value: [new Vector4(), new Vector4()] }, glowIs: { value: [new Vector3(), new Vector3()] }, dim: { value: 1 }, haze: { value: new Vector4(0, 0, 0, 0) } });
export type Shared = ReturnType<typeof shared>;

/** 頂点：石は、どれも同じ箱 1 つ。大きさ・前後の場所は、石ごとの値から決め、面取りの幅は、大きさによらず同じにする */
const HEAD = 'attribute vec4 iRect; attribute vec4 iMake; attribute vec4 iLive;', PLACE = `vec3 arm = vec3(iRect.zw, iMake.x) * 0.5 - vec3(${GAP}, ${GAP}, 0.0); vec3 transformed = vec3(iRect.xy + iLive.zw, iLive.x - arm.z) + position * (arm - ${EDGE} * (1.0 - abs(normal)));`;
export function depthLook() { const one = new MeshDepthMaterial({ depthPacking: RGBADepthPacking }); one.onBeforeCompile = shader => { shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}`).replace('#include <begin_vertex>', PLACE); }; one.customProgramCacheKey = () => 'ct-depth'; return one; }

/** 打ちっぱなしの石。肌・板の跡・継ぎ目は GPT の材質から、型枠を留めた穴と、石どうしの陰りは、その場で描く */
export function concrete(common: Shared, own: Record<string, IUniform>, rays: number) {
  const one = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.86, metalness: 0 });
  one.customProgramCacheKey = () => `ct-stone-${rays}`;
  one.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, common, own);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}\nvarying vec3 vAt, vSide; varying vec4 vFace, vMake; varying float vSwap;`).replace('#include <begin_vertex>', `${PLACE}\nvAt = (modelMatrix * vec4(transformed, 1.0)).xyz; vSide = normalize(mat3(modelMatrix) * normal); vFace = vec4(transformed.xy - (iRect.xy + iLive.zw) + iRect.zw * 0.5, iRect.zw); vMake = vec4(iRect.x + iRect.y * 1.7, iMake.yzw); vSwap = iLive.y;`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vAt, vSide; varying vec4 vFace, vMake; varying float vSwap;
uniform sampler2D baseA, norA, ormA, baseB, norB, ormB, worn, field, signs, picA, picB; uniform vec4 glowAt[2], signAt, picAt, haze; uniform vec3 glowIs[2]; uniform vec2 picIs; uniform float dim, signOn; ${NOISE}
vec2 onMap(vec2 p) { return (p - vec2(${AREA.x0.toFixed(1)}, ${AREA.y0.toFixed(1)})) / vec2(${(AREA.x1 - AREA.x0).toFixed(1)}, ${(AREA.y1 - AREA.y0).toFixed(1)}); }
float top(vec2 p, float lod) { return textureLod(field, onMap(p), lod).r; }
// まわりの石に、空がどれだけさえぎられているか
float open(vec3 p, vec3 n) { float sum = 0.0, all = 0.0; bool front = n.z > 0.6; float at = atan(n.y, n.x);
  for (int i = 0; i < ${rays}; i++) { float a = front ? (float(i) + 0.5) * 6.2831853 / float(${rays}) : at + (float(i) + 0.5 - float(${rays}) * 0.5) * 2.9 / float(${rays}); vec2 d = vec2(cos(a), sin(a)); float t = 0.0, r = 0.11; for (int j = 0; j < 4; j++) { t = max(t, (top(p.xy + n.xy * 0.05 + d * r, float(j)) - p.z) / r); r *= 2.35; }
    if (front) { sum += 1.0 / (1.0 + t * t); all += 1.0; } else { float w = max(0.05, cos(a - at)), e = atan(t); sum += w * (1.5708 - e - sin(e) * cos(e)) / 1.5708 * 0.62; all += w; } } return sum / all; }
vec3 heat(float d) { vec3 c = mix(vec3(8.5, 5.4, 4.6), vec3(6.6, 0.95, 0.62), smoothstep(0.0, 0.20, d)); c = mix(c, vec3(2.3, 0.05, 0.06), smoothstep(0.14, 0.44, d)); return mix(c, vec3(0.20, 0.0, 0.006), smoothstep(0.36, 1.0, d)) * smoothstep(1.55, 0.7, d); }
vec3 glare(vec3 p, vec3 n) { vec3 sum = vec3(0.0); for (int i = 0; i < 2; i++) { vec4 r = glowAt[i]; vec3 is = glowIs[i]; if (is.z <= 0.0) continue; vec2 mid = (r.xy + r.zw) * 0.5, arm = (r.zw - r.xy) * 0.5, free = max(vec2(0.0), arm - min(arm.x, arm.y)); vec3 c = vec3(mid + clamp(p.xy - mid, -free, free), is.x), v = c - p; float d = length(v), face = max(0.0, dot(n, v / d)); if (face <= 0.0 || p.z < is.x - 0.05) continue;
    float block = 0.0; for (int j = 1; j < 6; j++) { vec3 q = mix(p + n * 0.09, c, (float(j) - 0.4) / 6.0); block = max(block, smoothstep(0.0, 0.7, top(q.xy, 1.0) - q.z)); } sum += heat(max(0.0, d - min(arm.x, arm.y) * 0.6) / is.y) * is.z * pow(face, 0.55) * (1.0 - block); } return sum; }
vec3 back(vec3 s) { vec3 y = pow(s, vec3(2.2)), a = 2.51 - 2.43 * y, b = 0.03 - 0.59 * y; return min((-b + sqrt(max(vec3(0.0), b * b + 0.56 * a * y))) / (2.0 * a), vec3(1.9)); }
float hollow, paint; vec3 orm; vec2 lean;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
bool front = vSide.z > 0.6; float seed = vMake.y; vec2 m = front ? vAt.xy : abs(vSide.x) > 0.5 ? vec2(vAt.z, vAt.y) : vec2(vAt.x, vAt.z); bool flat2 = seed > 0.80;
// 石 1 つごとに、材質の違う所を使う。7 割は板の跡のある石、残りは、つるりとした石
vec2 lay = flat2 ? m.yx : m; vec2 dx = dFdx(lay), dy = dFdy(lay), far = seed * vec2(17.3, 23.9); vec3 raw, tilt;
if (seed > 0.30) { vec2 k = vec2(1.0 / 2.49, 1.0 / 2.65); raw = textureGrad(baseA, (lay + far) * k, dx * k, dy * k).rgb / 0.375; tilt = textureGrad(norA, (lay + far) * k, dx * k, dy * k).xyz; orm = textureGrad(ormA, (lay + far) * k, dx * k, dy * k).rgb; }
else { vec2 k = vec2(1.0 / 3.03); raw = textureGrad(baseB, (lay + far) * k, dx * k, dy * k).rgb / 0.475; tilt = textureGrad(norB, (lay + far) * k, dx * k, dy * k).xyz; orm = textureGrad(ormB, (lay + far) * k, dx * k, dy * k).rgb; }
lean = (tilt.xy * 2.0 - 1.0) * 1.5; if (flat2) lean = lean.yx; /* 板ごとの色の差は、木に見えないよう、おさえる */ raw = mix(vec3(dot(raw, vec3(0.30, 0.55, 0.15))), raw, 0.30); vec3 wall = 0.245 * pow(raw, vec3(seed > 0.30 ? 0.62 : 1.5)); wall *= 0.92 + 0.16 * n3(vec3(m * 0.55, seed * 20.0)); wall *= 0.80 + 0.40 * fract(seed * 5.31);
// 型枠を留めた、鉄の棒の穴
hollow = 0.0; if (front && min(vFace.z, vFace.w) > 0.62) { vec2 q = min(vFace.xy, vFace.zw - vFace.xy); float d = length(q - vec2(0.21)); hollow = smoothstep(0.030, 0.024, d); wall *= 1.0 + 0.18 * smoothstep(0.046, 0.036, d); wall *= 1.0 - 0.86 * hollow; }
vec2 rim = min(vFace.xy, vFace.zw - vFace.xy); float corner = front ? smoothstep(0.045, 0.0, min(rim.x, rim.y)) : 0.0; wall *= 1.0 + 0.10 * corner;
diffuseColor.rgb = wall * vMake.z;
// 壁に、じかに塗った大きな字
paint = 0.0; if (front && signOn > 0.0) { vec2 s = (vAt.xy - signAt.xy) / (signAt.zw - signAt.xy); if (s.x > 0.0 && s.y > 0.0 && s.x < 1.0 && s.y < 1.0) { paint = texture2D(signs, s).r * signOn; paint *= mix(0.66, 1.0, smoothstep(0.10, 0.75, texture2D(worn, m / 1.7).r)) * (1.0 - 0.35 * hollow) * mix(1.0, smoothstep(0.05, 0.45, orm.b), 0.6); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.90, 0.905, 0.91) * (0.90 + 0.10 * min(raw, vec3(1.3))), paint); } }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 a = front || abs(vSide.x) <= 0.5 ? vec3(1, 0, 0) : vec3(0, 0, 1), b = front || abs(vSide.x) > 0.5 ? vec3(0, 1, 0) : vec3(0, 0, 1), bent = vSide + (a * lean.x + b * lean.y) * (1.0 - 0.35 * paint); normal = normalize((viewMatrix * vec4(normalize(bent), 0.0)).xyz); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(orm.g, 0.55, paint);')
      .replace('#include <aomap_fragment>', `float air = open(vAt, vSide) * orm.r; reflectedLight.indirectDiffuse *= air; reflectedLight.indirectSpecular *= air * air; reflectedLight.directDiffuse *= mix(1.0, air, 0.35); reflectedLight.directDiffuse *= dim; reflectedLight.indirectDiffuse *= dim;
vec3 fire = glare(vAt, vSide) * (0.10 + diffuseColor.rgb * 0.62); fire += vec3(0.150, 0.149, 0.145) * paint; if (vMake.w > 1.5 && front) fire += vec3(1.55, 1.50, 1.38) * vSwap; else if (vMake.w > 0.5 && front) fire += vec3(9.0, 3.6, 2.9) * vSwap;`)
      .replace('#include <opaque_fragment>', `outgoingLight += fire;
if (front && picAt.z > picAt.x && vMake.w < -0.5) { vec2 s = (vAt.xy - picAt.xy) / (picAt.zw - picAt.xy); float ask = (picAt.z - picAt.x) / (picAt.w - picAt.y), ratio = vSwap < 0.5 ? picIs.x : picIs.y; vec2 k = ratio > ask ? vec2(1.0, ratio / ask) : vec2(ask / ratio, 1.0), t = (s - 0.5) * k + 0.5; vec3 c = vSwap < 0.5 ? texture2D(picA, t).rgb : texture2D(picB, t).rgb; vec2 out2 = step(abs(t - 0.5), vec2(0.5)); outgoingLight = back(c * out2.x * out2.y) * mix(0.10, 1.0, smoothstep(-1.6, -0.02, vAt.z)); }
#include <opaque_fragment>
gl_FragColor.rgb = mix(gl_FragColor.rgb, haze.rgb, haze.a * smoothstep(0.0, 1.0, -vAt.z / 14.0));`);
  };
  return one;
}
