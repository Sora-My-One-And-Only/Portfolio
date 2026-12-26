import { BackSide, Color, type DataTexture, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, Vector3, Vector4 } from 'three';
import type { now } from './hours';
import { SOFT } from './paint';

const FINISH = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
/** 空。上は濃く、地平へ向かって明るい。雲は、ふちのはっきりした、平たい塊にする */
export function sky() {
  const uniforms = { top: { value: new Color() }, low: { value: new Color() }, glow: { value: new Color() }, lit: { value: new Color() }, shade: { value: new Color() }, sun: { value: new Vector3() }, cover: { value: 0.5 }, clock: { value: 0 } };
  const mesh = new Mesh(new SphereGeometry(700, 32, 20), new ShaderMaterial({
    side: BackSide, depthWrite: false, depthTest: false, uniforms, vertexShader: 'varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, low, glow, lit, shade, sun; uniform float cover, clock; varying vec3 way; ${SOFT}
float heap(vec2 q) { vec3 p = vec3(q, clock * 0.006); return wkSoft(p) * 0.50 + wkSoft(p * 2.1 + 3.1) * 0.27 + wkSoft(p * 4.3 + 1.7) * 0.15 + wkSoft(p * 8.9 + 5.3) * 0.08; }
void main() {
  vec3 d = normalize(way); float h = max(d.y, 0.0), near = max(dot(d, sun), 0.0), flat_ = max(dot(normalize(d.xz + 1e-4), normalize(sun.xz)), 0.0);
  vec3 c = mix(low, top, pow(smoothstep(0.0, 0.62, h), 0.72)); c = mix(c, glow, pow(near, 9.0) * 0.55 * (1.0 - smoothstep(0.1, 0.9, sun.y)) + pow(flat_, 5.0) * 0.30 * exp(-h * 9.0) * (1.0 - smoothstep(0.1, 0.8, sun.y))); c += glow * (smoothstep(0.99955, 0.99985, near) * 1.4 + pow(near, 420.0) * 0.5);
  vec2 q = d.xz / (d.y + 0.16) * vec2(1.15, 1.9) + vec2(clock * 0.0035, 2.0); float body = heap(q), toward = heap(q - normalize(sun.xz) * 0.16 - vec2(0.0, 0.10)), here = smoothstep(cover, cover + 0.055, body) * smoothstep(0.015, 0.10, d.y) * (1.0 - smoothstep(0.52, 0.80, d.y) * 0.8);
  c = mix(c, mix(shade, lit, smoothstep(-0.09, 0.08, body - toward + 0.02)), here * 0.92);
  gl_FragColor = vec4(c, 1.0); ${FINISH}
}` }));
  mesh.renderOrder = -10; mesh.frustumCulled = false;
  return { mesh, tick(air: typeof now, time: number) { for (const key of ['top', 'low', 'glow', 'lit', 'shade'] as const) uniforms[key].value.copy(air[key]); uniforms.sun.value.copy(air.sun); uniforms.cover.value = air.cover; uniforms.clock.value = time; } };
}

/** 海。浅い所は明るい水色で、波打ちぎわに、泡の線が寄せては返す */
export function sea({ map, area }: { map: DataTexture; area: readonly [number, number, number, number] }) {
  const uniforms = { depth: { value: map }, area: { value: new Vector4(...area) }, clock: { value: 0 }, top: { value: new Color() }, low: { value: new Color() }, light: { value: new Color() }, haze: { value: new Color() }, sun: { value: new Vector3() }, thick: { value: 0.003 }, day: { value: 1 } };
  const mesh = new Mesh(new PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new ShaderMaterial({
    uniforms, vertexShader: 'varying vec3 at; void main() { at = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0); }',
    fragmentShader: `uniform sampler2D depth; uniform vec4 area; uniform vec3 top, low, light, haze, sun; uniform float clock, thick, day; varying vec3 at; ${SOFT}
float swell(vec2 p) { return wkSoft(vec3(p * vec2(0.34, 0.62), clock * 0.42)) * 0.6 + wkSoft(vec3(p * vec2(1.05, 1.7) + 4.0, clock * 0.75)) * 0.28 + wkSoft(vec3(p * vec2(2.7, 4.0) + 9.0, clock * 1.2)) * 0.12; }
void main() {
  vec2 q = vec2((at.x - area.x) / area.z, (area.y - at.z) / area.w); float in_ = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0), h = mix(-3.6, texture2D(depth, clamp(q, 0.0, 1.0)).r * 6.0 - 4.0, in_);
  vec3 ray = at - cameraPosition; float far = length(ray); ray /= far; vec2 e = vec2(0.10, 0.0); float s = swell(at.xz); vec2 slope = vec2(swell(at.xz + e.xy) - s, swell(at.xz + e.yx) - s) / e.x * 0.20 / (1.0 + far * 0.018); vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
  float facing = pow(1.0 - max(dot(-ray, n), 0.0), 4.0), shallow = smoothstep(-2.7, -0.15, h); vec3 deep = mix(vec3(0.010, 0.115, 0.215), vec3(0.075, 0.42, 0.47), shallow) * mix(vec3(0.62, 0.50, 0.62), vec3(1.0), day), back = reflect(ray, n); vec3 c = mix(deep, mix(low, top, clamp(back.y * 1.8, 0.0, 1.0)), 0.10 + 0.72 * facing);
  float spark = max(dot(back, sun), 0.0); c += light * (pow(spark, 260.0) * 2.4 + pow(spark, 26.0) * 0.22 * (1.0 - day * 0.7));
  float lap = h + 0.22 + sin(clock * 0.55 + at.x * 0.13 + at.z * 0.17) * 0.10 + (wkSoft(vec3(at.xz * 0.9, clock * 0.2)) - 0.5) * 0.20, foam = smoothstep(0.075, 0.0, abs(lap)) + smoothstep(0.045, 0.0, abs(lap + 0.32)) * 0.45; c = mix(c, vec3(0.93, 0.95, 0.94) * mix(vec3(0.98, 0.74, 0.62), vec3(1.0), day), clamp(foam, 0.0, 1.0) * 0.86);
  c = mix(c, haze, 1.0 - exp(-pow(far * thick, 2.0))); gl_FragColor = vec4(c, 1.0); ${FINISH}
}` }));
  mesh.position.set(-60, 0, -80); mesh.frustumCulled = false;
  return { mesh, tick(air: typeof now, time: number) { uniforms.clock.value = time; uniforms.top.value.copy(air.top); uniforms.low.value.copy(air.low); uniforms.light.value.copy(air.light); uniforms.haze.value.copy(air.fog); uniforms.sun.value.copy(air.sun); uniforms.thick.value = air.thick; uniforms.day.value = Math.min(1, air.sun.y * 2.4); } };
}
