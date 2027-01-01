import { BackSide, Color, type DataTexture, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, Vector3, Vector4 } from 'three';
import type { now } from './hours';
import { SOFT } from './paint';

const FINISH = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
/** 空。上は濃く、地平へ向かって明るい。雲は、ふちのはっきりした、平たい塊にする */
export function sky() {
  const uniforms = { top: { value: new Color() }, low: { value: new Color() }, glow: { value: new Color() }, lit: { value: new Color() }, shade: { value: new Color() }, sun: { value: new Vector3() }, cover: { value: 0.5 }, clock: { value: 0 } };
  const mesh = new Mesh(new SphereGeometry(700, 32, 20), new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms, vertexShader: 'varying vec3 way; void main() { way = position; gl_Position = (projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0)).xyww; }',
    fragmentShader: `uniform vec3 top, low, glow, lit, shade, sun; uniform float cover, clock; varying vec3 way; ${SOFT}
vec3 wkArrow(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx) * 2.0 - 1.0; }
/** 升目の見えない、なめらかなむら（0〜1）。雲の中の陰は大きく見えるので、ふつうのむらでは、四角く見える */
float wkCloud(vec3 p) {
  vec3 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); const vec2 o = vec2(0.0, 1.0);
  return 0.5 + 0.97 * mix(mix(mix(dot(wkArrow(i), f), dot(wkArrow(i + o.yxx), f - o.yxx), u.x), mix(dot(wkArrow(i + o.xyx), f - o.xyx), dot(wkArrow(i + o.yyx), f - o.yyx), u.x), u.y), mix(mix(dot(wkArrow(i + o.xxy), f - o.xxy), dot(wkArrow(i + o.yxy), f - o.yxy), u.x), mix(dot(wkArrow(i + o.xyy), f - o.xyy), dot(wkArrow(i + 1.0), f - 1.0), u.x), u.y), u.z);
}
/** 雲の大きな形と、ふちの細かい出入り。2 段めは、升目が地平と平行に並ばないよう、斜めに回す */
const mat3 TURN = mat3(0.80, 0.36, -0.48, -0.60, 0.48, -0.64, 0.0, 0.80, 0.60);
float puff(vec3 p) { return wkCloud(p) * 0.56 + wkSoft(TURN * p * 2.07 + 3.1) * 0.24; }
float curl(vec3 p) { return wkSoft(p * 4.3 + 1.7) * 0.115 + wkSoft(p * 8.9 + 5.3) * 0.055 + wkSoft(p * 18.3 + 2.9) * 0.03; }
void main() {
  vec3 d = normalize(way); float h = max(d.y, 0.0), near = max(dot(d, sun), 0.0), flat_ = max(dot(normalize(d.xz + 1e-4), normalize(sun.xz)), 0.0);
  vec3 c = mix(low, top, pow(smoothstep(0.0, 0.62, h), 0.72)); c = mix(c, glow, pow(near, 9.0) * 0.55 * (1.0 - smoothstep(0.1, 0.9, sun.y)) + pow(flat_, 5.0) * 0.30 * exp(-h * 9.0) * (1.0 - smoothstep(0.1, 0.8, sun.y))); c += glow * (smoothstep(0.99955, 0.99985, near) * 1.4 + pow(near, 420.0) * 0.5);
  // 雲は、地平からの高さ（角度）で描く：地平の近くでも、筋に伸びず、こんもりした塊のまま並ぶ。高い所ほど、少なくする
  float turn = clock * 0.0009, high = atan(d.y, length(d.xz)); vec2 a = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * normalize(d.xz + 1e-5); vec3 q = vec3(a * 3.7, high * 12.5 + 2.0);
  float line = cover + smoothstep(0.34, 0.95, high) * 0.16 + (1.0 - smoothstep(0.0, 0.05, high)) * 0.05, big = puff(q);
  // 細かい出入りは 0〜0.2 なので、ふちの近くでだけ計算する（空は広く、ぜんぶの画素で計算すると、いちばん重い）
  if (big > line - 0.2 && high > 0.004) {
    float body = big > line + 0.02 ? big : big + curl(q), here = smoothstep(line, line + 0.020, body) * smoothstep(0.004, 0.03, high);
    // 陰は、日のほうへ進むと雲が厚くなる側に付ける（昼は雲の底、夕方は雲の上のほう）。大きな形だけを見るので、中は、やわらかいまま
    if (here > 0.0) { vec3 to = normalize(vec3((normalize(sun.xz) - a) * 2.0, (atan(sun.y, length(sun.xz)) - high) * 9.0 + 0.25)); float over = puff(q + to * 0.34) - big, deep = smoothstep(line - 0.10, line + 0.10, big); c = mix(c, mix(lit, shade, smoothstep(-0.085, 0.12, over) * (0.35 + 0.65 * deep) * 0.85), here * 0.96); }
  }
  gl_FragColor = vec4(c, 1.0); ${FINISH}
}` }));
  // 空・海・陸は、計算が重いので、手前の物をぜんぶ描いたあとに、見えている所だけを描く（空は、いちばん奥の深さに置く）
  mesh.renderOrder = 3; mesh.frustumCulled = false;
  return { mesh, tick(air: typeof now, time: number) { for (const key of ['top', 'low', 'glow', 'lit', 'shade'] as const) uniforms[key].value.copy(air[key]); uniforms.sun.value.copy(air.sun); uniforms.cover.value = air.cover; uniforms.clock.value = time; } };
}

/** 海。浅い所は明るい水色で、波打ちぎわに、泡の線が寄せては返す */
export function sea({ map, area }: { map: DataTexture; area: readonly [number, number, number, number] }) {
  const uniforms = { depth: { value: map }, area: { value: new Vector4(...area) }, clock: { value: 0 }, top: { value: new Color() }, low: { value: new Color() }, light: { value: new Color() }, haze: { value: new Color() }, sun: { value: new Vector3() }, thick: { value: 0.003 }, day: { value: 1 } };
  const mesh = new Mesh(new PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new ShaderMaterial({
    uniforms, vertexShader: 'varying vec3 at; void main() { at = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0); }',
    fragmentShader: `uniform sampler2D depth; uniform vec4 area; uniform vec3 top, low, light, haze, sun; uniform float clock, thick, day; varying vec3 at; ${SOFT}
/** 波 1 つ分の傾き。山はとがり、谷はまるい。遠くで 1 画素より細かくなる波は、消しておく */
vec2 crest(vec2 p, vec2 dir, float wide, float tall, float speed, float bent, float far) { float k = 6.2832 / wide, a = dot(dir, p) * k + clock * speed + bent; return dir * k * tall * exp(sin(a) - 1.0) * cos(a) / (1.0 + pow(far / (wide * 34.0), 2.0)); }
void main() {
  vec2 q = vec2((at.x - area.x) / area.z, (area.y - at.z) / area.w); float in_ = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0), h = mix(-3.6, texture2D(depth, clamp(q, 0.0, 1.0)).r * 6.0 - 4.0, in_);
  vec3 ray = at - cameraPosition; float far = length(ray); ray /= far; vec2 p = at.xz; float one = wkSoft(vec3(p * 0.11, clock * 0.05)) * 9.0, two = wkSoft(vec3(p * 0.34 + 5.0, clock * 0.11)) * 7.0;
  vec2 slope = crest(p, vec2(0.97, 0.24), 8.6, 0.145, -1.05, one, far) + crest(p, vec2(0.90, -0.44), 5.1, 0.085, -1.5, one * 0.7 + 2.0, far) + crest(p, vec2(0.78, 0.62), 2.9, 0.050, -2.1, two, far) + crest(p, vec2(0.99, -0.12), 1.7, 0.030, -2.9, two * 0.8 + 1.0, far) + crest(p, vec2(0.55, -0.83), 1.05, 0.018, -3.6, two * 1.3, far) + crest(p, vec2(0.70, 0.71), 0.62, 0.0095, -4.6, one * 1.9 + two, far);
  slope *= mix(0.35, 1.0, smoothstep(-0.2, -2.4, h)) / (1.0 + far * 0.006); vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
  float facing = pow(1.0 - max(dot(-ray, n), 0.0), 4.0), shallow = smoothstep(-2.7, -0.15, h); vec3 deep = mix(vec3(0.010, 0.085, 0.205), vec3(0.070, 0.33, 0.42), shallow) * mix(vec3(0.62, 0.50, 0.62), vec3(1.0), day), back = reflect(ray, n); vec3 c = mix(deep, mix(low, top, clamp(back.y * 1.8, 0.0, 1.0)), 0.10 + 0.72 * facing);
  float spark = max(dot(back, sun), 0.0); c += light * (pow(spark, 260.0) * 2.4 + pow(spark, 26.0) * 0.22 * (1.0 - day * 0.7));
  float lap = h + 0.22 + sin(clock * 0.55 + at.x * 0.13 + at.z * 0.17) * 0.10 + (wkSoft(vec3(at.xz * 0.9, clock * 0.2)) - 0.5) * 0.20, foam = smoothstep(0.075, 0.0, abs(lap)) + smoothstep(0.045, 0.0, abs(lap + 0.32)) * 0.45; c = mix(c, vec3(0.93, 0.95, 0.94) * mix(vec3(0.98, 0.74, 0.62), vec3(1.0), day), clamp(foam, 0.0, 1.0) * 0.86);
  c = mix(c, haze, 1.0 - exp(-pow(far * thick * mix(1.0, 0.62, day), 2.0))); gl_FragColor = vec4(c, 1.0); ${FINISH}
}` }));
  mesh.position.set(-60, 0, -80); mesh.renderOrder = 2; mesh.frustumCulled = false;
  return { mesh, tick(air: typeof now, time: number) { uniforms.clock.value = time; uniforms.top.value.copy(air.top); uniforms.low.value.copy(air.low); uniforms.light.value.copy(air.light); uniforms.haze.value.copy(air.fog); uniforms.sun.value.copy(air.sun); uniforms.thick.value = air.thick; uniforms.day.value = Math.min(1, air.sun.y * 2.4); } };
}
