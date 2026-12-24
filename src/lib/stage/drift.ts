import { BufferAttribute, BufferGeometry, Color, NormalBlending, AdditiveBlending, Points, ShaderMaterial, Vector3, type Vector3Tuple } from 'three';
import { AIR } from './air';
import { seeded, wind } from './leaves';

export interface Drift {
  count: number;
  /** 1 粒の大きさ（m）と、散らばる箱の大きさ（m）。箱は、いつもカメラのまわりに付いてくる */
  size: number;
  box: Vector3Tuple;
  /** 流れる速さ（m/秒）と、ゆらぎの幅（m） */
  flow: Vector3Tuple;
  stray?: number;
  color: string;
  power?: number;
  opacity?: number;
  /** 丸い粒か、くるくる回る葉か、花びらか */
  shape?: 'dot' | 'leaf';
  /** 光を足す（ほこり・火の粉）か、ふつうに重ねる（雪・葉）か */
  glow?: boolean;
  /** またたく（蛍・火の粉） */
  blink?: number;
  /** これより下には出さない高さ */
  floor?: number;
}

const SHAPES = {
  dot: 'float a = 1.0 - smoothstep(0.0, 1.0, length(p)); a *= a * (3.0 - 2.0 * a);',
  leaf: `float s = sin(turn), k = cos(turn); p = mat2(k, -s, s, k) * p; p.x /= max(0.16, abs(sin(turn * 1.7 + own * 9.0)));
  float edge = 0.52 * (1.0 - p.y * p.y) * (1.0 - 0.25 * p.y); float a = 1.0 - smoothstep(edge - 0.12, edge, abs(p.x)); a *= step(abs(p.y), 1.0);
  tone *= 0.72 + 0.5 * step(0.0, p.x) * 0.4 + 0.25 * own;`,
};

/** 雪・落ち葉・綿毛・ほこり・火の粉。動きは、すべてシェーダーの中で決める */
export function drift({ count, size, box, flow, stray = 0.4, color, power = 1, opacity = 1, shape = 'dot', glow = false, blink = 0, floor = -1e3 }: Drift) {
  const random = seeded(count);
  const shape_ = new BufferGeometry();
  shape_.setAttribute('position', new BufferAttribute(Float32Array.from({ length: count * 3 }, random), 3));
  shape_.setAttribute('own', new BufferAttribute(Float32Array.from({ length: count }, random), 1));
  const dust = new Points(shape_, new ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, blending: glow ? AdditiveBlending : NormalBlending,
    uniforms: { clock: wind, box: { value: new Vector3(...box) }, flow: { value: new Vector3(...flow) }, hue: { value: new Color(color).multiplyScalar(power) }, high: { value: 1 }, much: { value: opacity }, fogColor: { value: new Color() }, fogDensity: { value: 0 }, ...AIR },
    vertexShader: `attribute float own; uniform float clock, high; uniform vec3 box, flow; varying float vOwn, vTurn, vFade;
#include <fog_pars_vertex>
void main() {
  vec3 at = position * box + flow * clock * (0.65 + 0.7 * own);
  at += ${stray.toFixed(3)} * vec3(sin(clock * (0.5 + own) + own * 40.0), 0.4 * sin(clock * 0.7 + own * 23.0), cos(clock * (0.4 + own * 0.8) + own * 31.0));
  vec3 middle = cameraPosition - vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) * box.z * 0.42;
  at = mod(at - middle + box * 0.5, box) - box * 0.5;
  vec3 edge = smoothstep(vec3(0.5), vec3(0.36), abs(at) / box);
  at += middle;
  vec4 mvPosition = viewMatrix * vec4(at, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  float wide = ${size.toFixed(4)} * (0.55 + 0.9 * own) * high * projectionMatrix[1][1] / max(0.3, -mvPosition.z);
  gl_PointSize = clamp(wide, 1.6, 90.0);
  vOwn = own;
  vTurn = clock * (0.8 + 1.8 * own) + own * 40.0;
  vFade = edge.x * edge.y * edge.z * smoothstep(0.35, 1.3, -mvPosition.z) * min(1.0, wide / 1.6) * step(${floor.toFixed(2)}, at.y)${blink ? ` * (1.0 - ${blink.toFixed(2)} * (0.5 + 0.5 * sin(clock * (1.0 + own * 2.4) + own * 50.0)))` : ''};
  #include <fog_vertex>
}`,
    fragmentShader: `uniform vec3 hue; uniform float much; varying float vOwn, vTurn, vFade;
#include <common>
#include <fog_pars_fragment>
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0; float own = vOwn, turn = vTurn; vec3 tone = hue;
  ${SHAPES[shape]}
  a *= vFade * much;
  if (a < 0.004) discard;
  gl_FragColor = vec4(tone, a);
  ${glow ? '' : '#include <fog_fragment>'}
}`,
  }));
  dust.frustumCulled = false;
  dust.renderOrder = 8;
  dust.onBeforeRender = renderer => { (dust.material as ShaderMaterial).uniforms.high.value = (renderer.getRenderTarget()?.height ?? renderer.domElement.height) / 2; };
  dust.layers.set(1);
  return dust;
}
