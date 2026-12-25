import { Color, Vector3, type Material, type MeshStandardMaterial } from 'three';

/** たき火 1 つ分の照り返し。at は世界の中の場所、power は強さ（0 なら消えている）、reach は届く長さ（m） */
export interface Glow { at: { value: Vector3 }; power: { value: number }; reach: { value: number }; hue: { value: Color } }
export const glow = (reach: number, hue = '#ff8a3c'): Glow => ({ at: { value: new Vector3() }, power: { value: 0 }, reach: { value: reach }, hue: { value: new Color(hue) } });

/**
 * たき火の照り返しを、明かりを足さずに付ける。旅人の数だけ点の明かりを置くと、ほかの星や木まで、全部の質感が重くなるため。
 * bend は、頂点を動かす式（人形をうなずかせるなど）。名前（key）が同じ質感どうしは、1 つのプログラムを使い回す
 */
export function bask<M extends Material>(skin: M, { at, power, reach, hue }: Glow, key: string, bend?: { head: string; normal: string; place: string; uniforms: Record<string, { value: unknown }> }): M {
  skin.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { fireAt: at, firePower: power, fireReach: reach, fireHue: hue, ...bend?.uniforms });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vFire;\n${bend?.head ?? ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${bend?.normal ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${bend?.place ?? ''}\nvFire = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFire; uniform vec3 fireAt, fireHue; uniform float firePower, fireReach;')
      // 火のほうを向いた面ほど明るく、離れるほど暗い。布や毛は、裏まで少し回りこむ
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { vec3 way = fireAt - vFire; float far = length(way); vec3 to = (viewMatrix * vec4(way / max(far, 1e-3), 0.0)).xyz;
    float lit = max(dot(normal, to) * 0.72 + 0.28, 0.0); far /= fireReach;
    totalEmissiveRadiance += diffuseColor.rgb * fireHue * firePower * lit * lit / (0.12 + far * far) * smoothstep(1.0, 0.55, far); }`);
  };
  skin.customProgramCacheKey = () => key;
  return skin;
}

/** 元の質感を変えないよう、写しに付ける */
export const basked = (skin: MeshStandardMaterial, fire: Glow, key: string) => bask(skin.clone(), fire, key);
