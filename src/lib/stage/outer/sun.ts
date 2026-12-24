import { AdditiveBlending, Group, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry } from 'three';
import { wind } from '../leaves';
import { cloudy } from '../noise';

/** 太陽：粒の模様がゆっくりわき立つ、燃える球。age（0〜1）が進むほど、赤く、大きくなる */
export function star(R: number) {
  const uniforms = { clock: wind, grain: { value: cloudy() }, age: { value: 0 } };
  const ball = new Mesh(new SphereGeometry(R, 96, 64), new ShaderMaterial({
    fog: false, uniforms,
    vertexShader: 'varying vec3 o, n, v; void main() { o = normalize(position); vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: `varying vec3 o, n, v; uniform float clock, age; uniform mediump sampler3D grain;
float g(vec3 p) { return texture(grain, p).r; }
void main() { vec3 p = normalize(o); float w = g(p * 0.11 + clock * 0.002) - 0.5;
  float a = g(p * 0.16 + w * 0.12 + vec3(0.0, clock * 0.003, 0.0)) * 0.46 + g(p * 0.37 - clock * 0.004) * 0.32 + g(p * 0.83 + clock * 0.006) * 0.22;
  float f = max(dot(normalize(n), normalize(v)), 0.0);
  // 芯ほど明るい黄色、縁ほど深い橙。粒は、その上に薄く重ねるだけにする（強くすると、大理石に見える）
  float heat = clamp(0.10 + 0.72 * f * f + (a - 0.5) * 1.5, 0.0, 1.0);
  vec3 low = mix(vec3(1.55, 0.50, 0.06), vec3(1.10, 0.13, 0.02), age), mid = mix(vec3(2.4, 1.25, 0.22), vec3(2.0, 0.52, 0.07), age), high = mix(vec3(3.2, 2.35, 0.95), vec3(2.8, 1.55, 0.42), age);
  gl_FragColor = vec4(heat < 0.5 ? mix(low, mid, heat * 2.0) : mix(mid, high, heat * 2.0 - 1.0), 1.0); }`,
  }));
  const corona = new Mesh(new PlaneGeometry(R * 9, R * 9), new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending, uniforms,
    vertexShader: 'varying vec2 q; void main() { q = uv * 2.0 - 1.0; vec4 m = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); gl_Position = projectionMatrix * (m + vec4(position.xy * modelMatrix[0][0], 0.0, 0.0)); }',
    fragmentShader: `varying vec2 q; uniform float clock, age; uniform mediump sampler3D grain; void main() { float r = length(q) * 4.5; float a = atan(q.y, q.x);
  float s = texture(grain, vec3(cos(a) * 0.12, sin(a) * 0.12, r * 0.03 - clock * 0.012)).r; float e = 1.0 / (1.0 + pow(max(r - 0.92, 0.0) * 1.9, 1.5)) * smoothstep(4.5, 1.6, r);
  gl_FragColor = vec4(mix(vec3(1.0, 0.46, 0.13), vec3(1.0, 0.22, 0.06), age) * e * (0.62 + 0.7 * s) * mix(0.72, 0.34, age), 1.0); }`,
  }));
  corona.renderOrder = 2;
  return { body: new Group().add(ball, corona), age: uniforms.age };
}
