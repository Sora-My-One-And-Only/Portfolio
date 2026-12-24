import { Color, type MeshStandardMaterial, type Object3D, type Texture } from 'three';
import { isMesh } from './load';
import { cloudy } from './noise';

export interface Weather {
  /** 苔の絵と、色味・上を向いた面と、壁の低い所につく量（0〜1）・壁につく高さ（m） */
  moss?: Texture;
  tint?: string;
  top?: number;
  wall?: number;
  rise?: number;
  /** 雨だれと汚れの濃さ */
  stain?: number;
  /** 濡れて黒ずむ高さ（水面の高さ） */
  wet?: number;
  /** 雪の量。季節で変えるので、外から動かせる */
  snow?: { value: number };
}

const NOISE = `uniform mediump sampler3D wGrain;
float wNoise(vec3 x) { return texture(wGrain, x / 32.0).r; }
float wCloud(vec3 p) { return wNoise(p) * 0.55 + wNoise(p * 2.3) * 0.3 + wNoise(p * 5.1) * 0.15; }`;

/** 置いてある物すべてに、同じ雨風を通す：上の面に苔、壁に雨だれ、水ぎわに染み、冬には雪。別々の素材が、同じ場所の物に見えるようになる */
export function weather(root: Object3D, { moss, tint = '#ffffff', top = 0.8, wall = 0.4, rise = 4, stain = 0.4, wet, snow }: Weather, skip: (name: string) => boolean = () => false) {
  const seen = new Set<MeshStandardMaterial>();
  root.traverse(one => { if (isMesh(one) && !skip(one.material.name)) seen.add(one.material); });
  const shade = new Color(tint);
  for (const material of seen) {
    const before = material.onBeforeCompile;
    material.onBeforeCompile = (shader, renderer) => {
      before.call(material, shader, renderer);
      Object.assign(shader.uniforms, { wGrain: { value: cloudy() }, wMoss: { value: moss ?? null }, wSnow: snow ?? { value: 0 } });
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wPlace, wUp;')
        .replace('#include <fog_vertex>', `#include <fog_vertex>
  vec4 wAt = vec4(transformed, 1.0); vec3 wN = objectNormal;
#ifdef USE_INSTANCING
  wAt = instanceMatrix * wAt; wN = mat3(instanceMatrix) * wN;
#endif
  wPlace = (modelMatrix * wAt).xyz; wUp = normalize(mat3(modelMatrix) * wN);`);
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 wPlace, wUp; uniform sampler2D wMoss; uniform float wSnow;${NOISE}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
  vec3 wN = normalize(wUp) * (gl_FrontFacing ? 1.0 : -1.0);
  float wBig = wCloud(wPlace * 0.9), wFine = wCloud(wPlace * 4.0 + 7.0);
  float wWall = 1.0 - abs(wN.y);
  float wAlong = abs(wN.x) > abs(wN.z) ? wPlace.z : wPlace.x;
  float wRun = wNoise(vec3(wAlong * 3.6, wPlace.y * 0.22, 3.0)) * wNoise(vec3(wAlong * 11.0, wPlace.y * 0.35, 9.0));
  diffuseColor.rgb *= 1.0 - ${stain.toFixed(3)} * wWall * smoothstep(0.18, 0.62, wRun) - ${(stain * 0.5).toFixed(3)} * smoothstep(0.45, 0.75, wBig);
  float wGreen = 0.0;
${moss ? `  float wLow = 1.0 - smoothstep(0.0, ${rise.toFixed(2)}, wPlace.y - (wBig - 0.4) * ${(rise * 1.4).toFixed(2)});
  wGreen = max(${top.toFixed(3)} * smoothstep(0.42, 0.62, wN.y * 0.62 + wBig * 0.5 - 0.12), ${wall.toFixed(3)} * wWall * wLow * smoothstep(0.36, 0.60, wBig * 0.6 + wFine * 0.4));
  vec2 wUv = wWall > 0.6 ? vec2(wAlong, wPlace.y) : wPlace.xz;
  vec3 wLeaf = mix(textureLod(wMoss, wUv * 0.62, 7.0), texture2D(wMoss, wUv * 0.62), 0.55).rgb * vec3(${shade.r.toFixed(3)}, ${shade.g.toFixed(3)}, ${shade.b.toFixed(3)});
  diffuseColor.rgb = mix(diffuseColor.rgb, wLeaf, saturate(wGreen));` : ''}
${wet === undefined ? '' : `  float wDamp = 1.0 - smoothstep(0.02, 0.30 + 0.25 * wBig, wPlace.y - ${wet.toFixed(3)});
  diffuseColor.rgb *= 1.0 - 0.55 * wDamp;`}
  float wWhite = wSnow * smoothstep(0.30, 0.55, wN.y * 0.75 + wBig * 0.45 - 0.10);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.90, 0.96), wWhite);`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, 0.96, max(wGreen, wWhite));${wet === undefined ? '' : '\n  roughnessFactor = mix(roughnessFactor, 0.28, wDamp * 0.8);'}`);
    };
    const key = material.customProgramCacheKey();
    material.customProgramCacheKey = () => `${key} weather ${top} ${wall} ${rise} ${stain} ${wet} ${tint} ${!!moss}`;
    material.needsUpdate = true;
  }
}
