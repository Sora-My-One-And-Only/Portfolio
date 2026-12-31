import { AdditiveBlending, DoubleSide, Mesh, PlaneGeometry, ShaderMaterial } from 'three';
import { light } from './light';

/** 燃え上がる炎 1 つ。いつもカメラのほうを向く板に、ゆれる形を描く */
export function blaze(wide: number, high: number, seed: number) {
  const own = { on: { value: 0 }, seed: { value: seed } };
  const one = new Mesh(new PlaneGeometry(wide, high).translate(0, high * 0.42, 0), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, uniforms: { ...light, ...own }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; vec4 at = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec2 k = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); vec3 up = normalize((viewMatrix * vec4(modelMatrix[1].xyz, 0.0)).xyz); at.xy += vec2(up.y, -up.x) * position.x * k.x + up.xy * position.y * k.y; gl_Position = projectionMatrix * at; }',
    fragmentShader: 'uniform float time, on, seed; varying vec2 vUv; void main() { vec2 q = vec2(vUv.x * 2.0 - 1.0, vUv.y); float t = time * 2.6 + seed * 9.0; q.x += q.y * (0.24 * sin(q.y * 5.0 - t * 1.7) + 0.13 * sin(q.y * 11.0 - t * 2.9 + 1.0)); float top = 0.86 + 0.10 * sin(t * 1.3) + 0.12 * sin(q.x * 7.0 + t * 2.1), body = pow(max(0.0, 1.0 - q.y / (top * max(0.05, on))), 0.75) * smoothstep(0.0, 0.16, q.y) * 0.78, d = body - abs(q.x) * (0.9 + 0.25 * sin(q.y * 9.0 - t * 2.3)); float a = smoothstep(0.0, 0.20, d), hot = smoothstep(0.10, 0.52, d); gl_FragColor = vec4(mix(vec3(1.0, 0.16, 0.02), vec3(1.0, 0.70, 0.26), hot) * a * (1.1 + 2.2 * hot) * min(1.0, on * 1.6), 1.0); }' }));
  one.renderOrder = 5; one.frustumCulled = false;
  return { one, own };
}
