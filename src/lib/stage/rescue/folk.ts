import { InstancedBufferAttribute, InstancedMesh, Matrix4, Quaternion, Vector3, type Mesh, type MeshStandardMaterial, type Object3D } from 'three';
import { built } from '../clad';
import { isMesh, solid } from '../load';

/** 首をひねる高さ（m）。この間の布が、えりもとでねじれる。真ん中の軸は、少し前にある（scripts/scenes/make_folk.py の HEAD） */
const NECK = [1.36, 1.56], AXIS = 0.035;

/** 頭巾の兎の、首から上だけを、縦の軸のまわりに回せるようにする。turn は、回す角度を書いた GLSL の式 */
function twistable(skin: MeshStandardMaterial, turn: string, uniforms: Record<string, { value: number }>) {
  const [before, key] = [skin.onBeforeCompile, skin.customProgramCacheKey()];
  skin.onBeforeCompile = (shader, renderer) => {
    before.call(skin, shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${Object.keys(uniforms).map(name => `uniform float ${name};`).join(' ')}\n#ifdef USE_INSTANCING\nattribute float seat;\n#endif`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
  float twist = smoothstep(${NECK[0].toFixed(3)}, ${NECK[1].toFixed(3)}, position.y) * (${turn});
  mat2 spin = mat2(cos(twist), -sin(twist), sin(twist), cos(twist));
  objectNormal.xz = spin * objectNormal.xz;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  transformed.xz = spin * (transformed.xz - vec2(0.0, ${AXIS})) + vec2(0.0, ${AXIS});`);
    // 暗がりでも、耳と肩の形が分かるように、縁にだけ、青い夜の光を当てる
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += vec3(0.030, 0.042, 0.075) * pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.5);`);
  };
  skin.customProgramCacheKey = () => `${key} twist ${turn}`;
}

/** モデルを、首を回せる部品の列にする。影は、動く前の形のまま残るので、落とさない */
export async function folk(url: string, turn: string, uniforms: Record<string, { value: number }>) {
  const parts: { shape: Mesh['geometry']; skin: MeshStandardMaterial }[] = [];
  const source: Object3D = await built(url);
  source.traverse(one => { if (isMesh(one)) parts.push({ shape: solid(one), skin: one.material }); });
  for (const { skin } of parts) twistable(skin, turn, uniforms);
  return parts;
}

export interface Stander { x: number; z: number; turn: number; size: number }

/** 同じ兎を、何人も並べる。seat は、合図で首を回す角度。並びの前から、数だけ見せられる */
export function crowd(parts: Awaited<ReturnType<typeof folk>>, standers: Stander[], look: (one: Stander) => number) {
  const [at, way, size, up] = [new Vector3(), new Quaternion(), new Vector3(), new Vector3(0, 1, 0)];
  const seats = new InstancedBufferAttribute(new Float32Array(standers.map(look)), 1);
  return parts.map(({ shape, skin }) => {
    shape.setAttribute('seat', seats);
    const many = new InstancedMesh(shape, skin, standers.length);
    standers.forEach((one, i) => many.setMatrixAt(i, new Matrix4().compose(at.set(one.x, 0, one.z), way.setFromAxisAngle(up, one.turn), size.setScalar(one.size))));
    many.receiveShadow = true;
    many.frustumCulled = false;
    return many;
  });
}
