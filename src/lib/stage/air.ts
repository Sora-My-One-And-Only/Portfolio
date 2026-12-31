import { Color, ShaderChunk, ShaderMaterial, Vector3, Vector4, type Material, type Mesh, type Object3D, type Vector3Tuple } from 'three';

/** 空気の色と濃さ。低い所ほど濃く、太陽のほうを向くほど、日の色に染まる */
export interface Air {
  color: string;
  /** 太陽の色と、向き（目から太陽へ）、どれだけ太陽のまわりに集まるか */
  glow: string;
  sun: Vector3Tuple;
  tight?: number;
  /** 1 m あたりの濃さ・いちばん濃い高さ・薄くなるまでの高さ */
  dense: number;
  floor?: number;
  fall?: number;
  /** どんなに遠くても、これより濃くしない（0〜1） */
  most?: number;
}

/** すべての質感が見る、いまの空気。中身を書き換えると、景色全体が一度に変わる */
export const AIR = {
  airColor: { value: new Color() },
  airGlow: { value: new Color() },
  /** 向きと、集まり方 */
  airSun: { value: new Vector4() },
  /** 濃さ・高さ・薄くなる高さ・上限 */
  airBody: { value: new Vector4() },
};

export function setAir({ color, glow, sun, tight = 6, dense, floor = 0, fall = 12, most = 1 }: Air) {
  const way = new Vector3(...sun).normalize();
  AIR.airColor.value.set(color);
  AIR.airGlow.value.set(glow);
  AIR.airSun.value.set(way.x, way.y, way.z, tight);
  AIR.airBody.value.set(dense, floor, fall, most);
}

/** three.js の霧を、高さで薄くなり、逆光で光る空気に差し替える。質感を組み立てる前に呼ぶ（fog の付いた質感すべてに効く） */
export function breathe() {
  ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vAir;\n#endif';
  ShaderChunk.fog_vertex = '#ifdef USE_FOG\n vAir = mvPosition.xyz;\n#endif';
  ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
#ifndef AIR_SHARE
#define AIR_SHARE 1.0
#endif
  varying vec3 vAir;
  uniform vec3 airColor, airGlow;
  uniform vec4 airSun, airBody;
  vec3 breathe(vec3 seen, vec3 ray) {
    float far = length(ray);
    vec3 way = ray / max(far, 1e-4);
    float rise = way.y * far / airBody.z;
    float mean = abs(rise) > 1e-3 ? (1.0 - exp(-rise)) / rise : 1.0;
    float much = AIR_SHARE * airBody.w * (1.0 - exp(-airBody.x * exp(-(cameraPosition.y - airBody.y) / airBody.z) * far * mean));
    float near = pow(max(dot(way, airSun.xyz), 0.0), airSun.w);
    return mix(seen, mix(airColor, airGlow, near), clamp(much, 0.0, 1.0));
  }
#endif`;
  ShaderChunk.fog_fragment = '#ifdef USE_FOG\n gl_FragColor.rgb = breathe(gl_FragColor.rgb, (vec4(vAir, 0.0) * viewMatrix).xyz);\n#endif';
}

/** この物だけ、空気を share 倍に薄くする。逆光の空気は明るいので、遠くの大きな物では、窓の奥の暗がりまで持ち上がって、1 枚の板に見えるため */
export function thin(root: Object3D, share: number) {
  root.traverse(one => { const { material } = one as Mesh; for (const skin of [material ?? []].flat()) skin.defines = { ...skin.defines, AIR_SHARE: share.toFixed(2) }; });
}

/** 場面にある質感すべてに、いまの空気を渡す。組み終わったあとに 1 回だけ呼ぶ */
export function fillAir(root: Object3D) {
  const all = new Set<Material>();
  root.traverse(one => { const { material } = one as Mesh; for (const skin of [material ?? []].flat()) all.add(skin); });
  for (const material of all) {
    if (material instanceof ShaderMaterial) { Object.assign(material.uniforms, AIR); continue; }
    const [before, key] = [material.onBeforeCompile, material.customProgramCacheKey()];
    material.onBeforeCompile = (shader, renderer) => { before.call(material, shader, renderer); Object.assign(shader.uniforms, AIR); };
    material.customProgramCacheKey = () => key;
  }
}
