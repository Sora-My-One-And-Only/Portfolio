import { Color, DoubleSide, FrontSide, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, ShaderChunk, type Side, type Texture } from 'three';
import { ALONG, type Wear } from './weave';

/** 場所から決まる、なめらかなむら */
export const NOISE = `float h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
export interface Recipe {
  /** 色 diffuseColor.rgb・照り gloss・金物らしさ metal を直す。使えるもの：vSpot（形の中の場所）・vStuff（uv）・vWorld */ paint?: string;
  /** 表面の凹凸（m）。float を返す式 */ bump?: string;
  /** 表面の向きに足す、傾き（世界の軸の vec3 を返す式）。材質の絵の、向きの地図を使うとき */ lean?: string;
  /** 自分で光る量。vec3 lit に足す */ shine?: string;
  /** 着せる生地（lib/stage/weave）。どの生地かは、部品の metal に足した番号で決まる。paint の中で kind を替えると、そこだけ別の生地になり、much を下げると、そこだけ薄くなる */ wear?: Wear;
  /** 折りじわの強さ（float の式） */ crumple?: string; /** 生地の目の細かさ（float の式。大きいほど細かい）。小さな人形には、布の目を細かくする */ fine?: string;
  /** uv を照りと金物らしさに使わない形（strip）で、生地を貼る場所（m の vec3 の式）と、生地の番号 */ sheet?: [at: string, kind: number];
  head?: string; own?: Record<string, { value: unknown }>; side?: Side; sheen?: string; coat?: number; clear?: number; flat?: boolean;
  /** 映りこむ部屋（lib/stage/studio）と、その強さ。場面の environment を使わないとき */ env?: Texture; shiny?: number;
  /** 落ちてくる影の濃さ（1 で、そのまま）。毛は光を通すので、薄くする */ shaded?: number;
}
let made = 0;
/** 物の見た目。照りと金物らしさは、部品の uv から読む（lib/stage/parts の bit が書く） */
export function stuff({ paint = '', bump = '', lean = '', shine = '', head = '', own: mine = {}, wear, crumple = '0.0', fine = '1.0', sheet, side = FrontSide, sheen, coat = 0, clear, flat = false, env, shiny = 1, shaded = 1 }: Recipe = {}) {
  const own = { ...mine, ...wear?.own }, base = { vertexColors: true, side, flatShading: flat, ...(clear === undefined ? {} : { transparent: true, opacity: clear, depthWrite: false }) }, one = sheen || coat ? new MeshPhysicalMaterial({ ...base, ...(sheen ? { sheen: 1, sheenColor: new Color(sheen), sheenRoughness: 0.45 } : {}), clearcoat: coat, clearcoatRoughness: 0.25 }) : new MeshStandardMaterial(base), key = `stuff${made++}`;
  if (env) { one.envMap = env; one.envMapIntensity = shiny; } one.customProgramCacheKey = () => key;
  one.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, own); const names = Object.entries(own).map(([name, { value }]) => `uniform ${typeof value === 'number' ? 'float' : Array.isArray(value) ? `vec${value.length}` : (value as { isTexture?: boolean })?.isTexture || value === null ? 'sampler2D' : (value as { isColor?: boolean }).isColor || (value as { isVector3?: boolean }).isVector3 ? 'vec3' : (value as { isVector4?: boolean }).isVector4 ? 'vec4' : 'vec2'} ${name};`).join(' ');
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpot; varying vec2 vStuff; varying vec3 vWorld; varying vec3 vFace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = position; vStuff = uv; vFace = objectNormal;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 worldSpot = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nworldSpot = instanceMatrix * worldSpot;\n#endif\nvWorld = (modelMatrix * worldSpot).xyz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSpot; varying vec2 vStuff; varying vec3 vWorld; varying vec3 vFace; ${names}\n${NOISE}\nvec3 dent(vec3 n, float h, vec3 v) { vec3 sx = dFdx(v), sy = dFdy(v), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * n - g); }\n${sheet ? ALONG : ''}\n${wear ? `${wear.head}\nuniform mat3 normalMatrix;` : ''}\n${head}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat gloss = vStuff.x, metal = vStuff.y, much = 1.0; int kind = ${sheet ? sheet[1] / 2 : 'int(metal * 0.5 + 0.01)'}; ${sheet ? 'gloss = 0.2; metal = 0.0;' : 'metal -= float(kind) * 2.0;'} { ${paint} }
${wear ? `{ vec3 spot = (${sheet ? sheet[0] : 'vSpot'}) * (${fine}), face = ${sheet ? 'vec3(0.0, 0.0, 1.0)' : 'normalize(vFace)'}; float crumple = ${crumple}; ${wear.on} }` : ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(1.0 - gloss, 0.06, 1.0);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = clamp(metal, 0.0, 1.0);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${bump ? `normal = dent(normal, ${bump}, -vViewPosition);` : ''}${lean ? ` normal = normalize(normal + (viewMatrix * vec4(${lean}, 0.0)).xyz);` : ''}${!wear ? '' : sheet ? ` normal = normalize(normal + along(normal, -vViewPosition, (${sheet[0]}).xy, matBend.xy));` : ' normal = normalize(normal + normalMatrix * matBend);'}`)
      .replace('#include <lights_fragment_begin>', ShaderChunk.lights_fragment_begin.replaceAll('LightShadow.shadowIntensity', `LightShadow.shadowIntensity * ${shaded.toFixed(2)}`))
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${shine ? `{ vec3 lit = vec3(0.0); ${shine} totalEmissiveRadiance += lit; }` : ''}`);
  };
  return one;
}
/** 自分で光るもの（ネオン・火）。色は、明るさを掛けておく */
export const lamp = (hex: string, power: number) => new MeshBasicMaterial({ color: new Color(hex).multiplyScalar(power), toneMapped: false });
export { DoubleSide };
