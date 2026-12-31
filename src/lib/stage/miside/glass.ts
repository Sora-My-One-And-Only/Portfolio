import { Mesh, PlaneGeometry, ShaderMaterial } from 'three';
import { HEARTS } from './tones';

/** 画面のガラスの内側に付く、息の曇り。much は濃さ、drawn は、指で描いた分、heart が 1 なら心、0 なら手の跡 */
export function glass() {
  const own = { much: { value: 0 }, drawn: { value: 0 }, heart: { value: 0 }, time: { value: 0 } }, look = new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: own, vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 q; uniform float much, drawn, heart; ${HEARTS}
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7)), dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7)), dot(i + 1.0, vec2(127.1, 311.7)))) * 43758.5453); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
void main() { float r = length(q * vec2(0.92, 1.0)), edge = soft(q * 5.0 + 3.0) * 0.16 + soft(q * 11.0) * 0.07, fog = smoothstep(0.98, 0.18, r + edge); float clear = 0.0;
  if (heart < 0.5) { vec2 p = q / 0.62; float pad = min(length((p - vec2(0.0, -0.10)) * vec2(0.92, 1.12)) - 0.215, 9.0); pad = min(pad, length(p - vec2(-0.27, 0.13)) - 0.082); pad = min(pad, length(p - vec2(-0.10, 0.27)) - 0.088); pad = min(pad, length(p - vec2(0.10, 0.27)) - 0.088); pad = min(pad, length(p - vec2(0.27, 0.13)) - 0.082); clear = smoothstep(0.018, -0.018, pad) * drawn; }
  else { vec2 p = q / 0.62 + vec2(0.0, 0.50); float line = abs(heart_(p)); float way = atan(q.x, -(q.y + 0.02)) / 6.28318 + 0.5; clear = smoothstep(0.062, 0.036, line) * step(way, drawn) * smoothstep(0.0, 0.02, drawn); }
  float a = fog * much * (1.0 - clear * 0.90) * 0.66; gl_FragColor = vec4(vec3(0.72, 0.70, 0.78), a); }`.replace('float heart(vec2 p)', 'float heart_(vec2 p)').replace('heart(f))', 'heart_(f))') });
  const one = new Mesh(new PlaneGeometry(2.2, 2.2), look); one.renderOrder = 9; one.frustumCulled = false;
  return { one, own, drop() { one.geometry.dispose(); look.dispose(); } };
}
