import { CustomBlending, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, Vector2 } from 'three';
import { wind } from '../leaves';
import { cloudy } from '../noise';

/** 画面いっぱいの板。カメラの向きに関わらず、いつも画面にぴったり重なる */
const FULL = 'varying vec2 q; uniform float aspect; void main() { q = position.xy * vec2(aspect, 1.0); gl_Position = vec4(position.xy, 0.0, 1.0); }';

function screen(fragmentShader: string, uniforms: Record<string, { value: unknown }>, order: number) {
  const sheet = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, fog: false, uniforms, vertexShader: FULL, fragmentShader,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
  }));
  sheet.frustumCulled = false;
  sheet.renderOrder = order;
  sheet.layers.set(1);
  return sheet;
}

/** 太陽の爆発：青白い殻が広がって、星も宇宙ものみこむ。内側は、静かな暗い青になる。grown は 0〜1 */
export function nova() {
  const uniforms = { clock: wind, grain: { value: cloudy() }, aspect: { value: 1.78 }, at: { value: new Vector2(0, 0.44) }, spark: { value: 0 }, grown: { value: 0 }, /** 殻の明るさ。文章の上を通るときは、弱める */ bright: { value: 1 } };
  const sheet = screen(`varying vec2 q; uniform vec2 at; uniform float clock, aspect, spark, grown, bright; uniform mediump sampler3D grain;
float n(vec3 p) { return texture(grain, p).r; }
float f(vec3 p) { return 0.52 * n(p) + 0.27 * n(p * 2.03 + 0.31) + 0.14 * n(p * 4.1 + 0.17) + 0.07 * n(p * 8.3 + 0.5); }
void main() {
  vec2 s = q - at; float d = length(s);
  vec3 c = vec3(0.0); float cover = 0.55 * spark * (1.0 - grown);
  c += vec3(0.45, 0.78, 1.0) * 0.020 / (d * d + 0.004) * spark * (1.0 - grown);
  float reach = grown * 1.28 * max(1.0, aspect * 0.62);
  if (reach > 0.02) {
    // 殻は球なので、もやも、球の面に貼りついて回る
    vec2 b = s / reach; vec3 on = vec3(b, 1.2 - 0.6 * dot(b, b));
    float a = clock * 0.03; on.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * on.xz;
    float wisps = clamp((f(on * 0.085 + 0.3 + clock * 0.0012) - 0.5) * 2.6 + 0.5, 0.0, 1.0);
    float off = d - reach * (0.88 + 0.20 * wisps), shell = exp(-abs(off) * mix(26.0, 8.0, step(off, 0.0)));
    float inside = smoothstep(0.02, -0.05, off);
    vec3 deep = mix(vec3(0.001, 0.004, 0.012), vec3(0.004, 0.045, 0.13), smoothstep(0.1, 1.0, d / reach) * wisps);
    c = mix(c, deep, inside); cover = max(cover, inside);
    c += vec3(0.05, 0.42, 1.0) * shell * (0.35 + 1.1 * wisps) * 1.5 + vec3(0.75, 0.92, 1.0) * pow(shell, 3.0) * 0.9;
    c += vec3(0.45, 0.80, 1.0) * 0.0018 / (d * d + 0.0007) * grown;
  }
  gl_FragColor = vec4(c * bright, cover);
}`, uniforms, 30);
  return { sheet, uniforms };
}

/** 文章のうしろを暗くする幕 */
export function shade() {
  const uniforms = { aspect: { value: 1 }, much: { value: 0 } };
  return { sheet: screen('varying vec2 q; uniform float much; void main() { gl_FragColor = vec4(vec3(0.0015, 0.0025, 0.006) * much, much); }', uniforms, 20), much: uniforms.much };
}
