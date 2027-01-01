import type { Material } from 'three';

/** なめらかな立体の乱れ。ざらつきにならないよう、いちばん細かい波も、手のひらより大きくする */
export const SOFT = /* glsl */ `
float wkHash(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float wkSoft(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(wkHash(i), wkHash(i + vec3(1, 0, 0)), f.x), mix(wkHash(i + vec3(0, 1, 0)), wkHash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(wkHash(i + vec3(0, 0, 1)), wkHash(i + vec3(1, 0, 1)), f.x), mix(wkHash(i + vec3(0, 1, 1)), wkHash(i + 1.0), f.x), f.y), f.z); }
float wkFbm(vec3 p) { return wkSoft(p) * 0.53 + wkSoft(p * 2.03 + 7.1) * 0.27 + wkSoft(p * 4.1 + 3.7) * 0.2; }`;

type Compiled = Parameters<Material['onBeforeCompile']>[0];
/**
 * 用意された質感に、その場で色むらを描き足す。at は世界の中の場所、face は世界の中の面の向き、up はその上向きぐあい。bend は、頂点を動かす式（草の揺れなど）。
 * color の中で lean に足すと、その分だけ、面の向きが傾く（世界の向きで書く）。glint に足した光は、明かりと関係なく、そのまま見える
 */
export function dress<M extends Material>(material: M, name: string, color: string, bend = '', extra: Record<string, { value: unknown }> = {}, head = '') {
  material.onBeforeCompile = (shader: Compiled) => {
    Object.assign(shader.uniforms, extra);
    const known = Object.keys(extra).length ? head : '';
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 wkAt, wkWay;${known}`).replace('#include <begin_vertex>', `#include <begin_vertex>
vec4 wkSpot = vec4(transformed, 1.0); vec3 wkFace = objectNormal;
#ifdef USE_INSTANCING
wkSpot = instanceMatrix * wkSpot; wkFace = mat3(instanceMatrix) * wkFace;
#endif
wkAt = (modelMatrix * wkSpot).xyz; wkWay = mat3(modelMatrix) * wkFace;
${bend}`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 wkAt, wkWay; vec3 lean = vec3(0.0), glint = vec3(0.0);${known}\n${SOFT}`).replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 at = wkAt, face = normalize(wkWay); float up = face.y; vec3 tone = diffuseColor.rgb; ${color} diffuseColor.rgb = tone; }`);
    if (color.includes('lean')) shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + (viewMatrix * vec4(lean, 0.0)).xyz);');
    // 風に揺れる葉は、裏から見ても、表と同じ明るさにする（裏返すと、半分の葉が、地面のほうを向いて暗くなる）
    if (bend) shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(vNormal);');
    if (color.includes('glint')) shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += glint;');
  };
  material.customProgramCacheKey = () => `walk-${name}`;
  return material;
}
