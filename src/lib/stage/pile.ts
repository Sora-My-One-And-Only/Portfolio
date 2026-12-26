import { InstancedMesh, Matrix4, type BufferGeometry, type IUniform, type Mesh, type MeshStandardMaterial } from 'three';
import { letThrough } from './leaves';
import { cloudy } from './noise';

/** 頂点を動かす式。vec3 moved(vec3 at) が場所、vec3 leaned(vec3 way, vec3 at) が面の向き */
export interface Bend { name: string; uniforms: Record<string, IUniform>; code: string }

/** 質感に、頂点を動かす式を足す */
export function bending(skin: MeshStandardMaterial, bend: Bend | null) {
  if (!bend) return skin;
  skin.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, bend.uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${bend.code}`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = leaned(objectNormal, position);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = moved(position);');
  };
  skin.customProgramCacheKey = () => `bend ${bend.name}`;
  return skin;
}

/**
 * 本物の毛に見える、毛皮。皮から少しずつ離した薄い層を何枚も重ね、上の層ほど、残す所を細くすると、1 本ずつの毛先になる。
 * 点の色の赤が 1 の面だけに生やし、荒さの絵の赤が、毛の長さ（0〜1）になる（scripts/scenes/last_plush.py）。
 * long は、いちばん長い毛（m）、fine は、毛 1 本の間隔（m）、glow は、日が毛先を透ける色
 */
export function pile(source: Mesh<BufferGeometry, MeshStandardMaterial>, { layers, long, fine, glow, bend }: { layers: number; long: number; fine: number; glow: string; bend: Bend | null }) {
  const shape = source.geometry.clone();
  const [hairy, order] = [shape.getAttribute('color'), shape.index!];
  const kept: number[] = [];
  for (let i = 0; i < order.count; i += 3) {
    const face = [0, 1, 2].map(k => order.getX(i + k));
    if (face.every(at => hairy.getX(at) > 0.5)) kept.push(...face);
  }
  shape.setIndex(kept);
  const skin = source.material.clone();
  // 毛先は、細かい切り抜きになる。縁は、4 倍の細かさでならす
  Object.assign(skin, { vertexColors: false, alphaTest: 0.5, alphaToCoverage: true, roughness: 1, envMapIntensity: 0.9 });
  skin.normalScale.multiplyScalar(0.35);
  skin.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, bend?.uniforms, { pGrain: { value: cloudy() } });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vRoot; varying float vRise;\n${bend?.code ?? ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${bend ? 'objectNormal = leaned(objectNormal, position);' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  // 外の層から先に描く。毛の下になって見えない所を、塗らずに済む
  vRoot = position; vRise = 1.0 - float(gl_InstanceID) / ${layers.toFixed(1)};
  ${bend ? 'transformed = moved(position);' : ''}
  // 毛は、寝ながら、下へ流れる
  vec3 fall = vec3(0.0, -1.0, 0.0); fall -= objectNormal * dot(fall, objectNormal);
  transformed += ${long.toFixed(5)} * (objectNormal * (vRise - 0.30 * vRise * vRise) + fall * 0.75 * vRise * vRise);`);
    shader.fragmentShader = letThrough(shader.fragmentShader, glow)
      .replace('#include <common>', '#include <common>\nvarying vec3 vRoot; varying float vRise; uniform mediump sampler3D pGrain;')
      .replace('#include <map_fragment>', `#include <map_fragment>
  float tuft = texture(pGrain, vRoot * ${(1 / (32 * fine * 4.5)).toFixed(3)}).r;
  float reach = texture2D(roughnessMap, vRoughnessMapUv).r * (0.55 + 0.9 * tuft);
  float up = vRise / max(0.05, reach);
  float hair = texture(pGrain, vRoot * ${(1 / (32 * fine)).toFixed(3)}).r;
  diffuseColor.a = 0.5 + hair - mix(0.40, 0.78, up * up) - step(1.0, up);
  // 根もとは、まわりの毛に光をさえぎられて暗い
  diffuseColor.rgb *= mix(0.50, 1.16, min(1.0, vRise * 0.55 + up * 0.45));`);
  };
  skin.customProgramCacheKey = () => `pile ${layers} ${long} ${fine} ${glow} ${bend?.name ?? ''}`;
  const all = new InstancedMesh(shape, skin, layers);
  for (let i = 0; i < layers; i++) all.setMatrixAt(i, new Matrix4());
  all.receiveShadow = true;
  all.frustumCulled = false;
  return all;
}
