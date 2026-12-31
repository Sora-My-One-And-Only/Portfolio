import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Points, ShaderMaterial } from 'three';
import { dice } from '../maths';

const MANY = 90;
/** 石が止まったときに、縁から立つ、うすい粉ぼこり */
export function dust() {
  const spot = new Float32Array(MANY * 3), born = new Float32Array(MANY).fill(9), way = new Float32Array(MANY * 3), info = new Float32Array(MANY * 2), shape = new BufferGeometry(), at = new BufferAttribute(spot, 3), look = new BufferAttribute(info, 2); at.setUsage(DynamicDrawUsage); look.setUsage(DynamicDrawUsage); shape.setAttribute('position', at); shape.setAttribute('info', look);
  const unit = { value: 60 }, one = new Points(shape, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { unit }, vertexShader: 'attribute vec2 info; varying float a; uniform float unit; void main() { a = info.y; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = info.y > 0.0 ? info.x * unit * 17.0 / -p.z : 0.0; }', fragmentShader: 'varying float a; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(0.23, 0.225, 0.22), a * pow(max(0.0, 1.0 - d), 1.6)); }' })); one.frustumCulled = false; one.renderOrder = 6; let n = 0, live = 0;
  return {
    one, unit,
    burst(x: number, y: number, z: number, many = 2) { for (let k = 0; k < many; k++) { const i = n++ % MANY, r = (s: number) => dice(n, s, 5); spot.set([x + (r(1) - 0.5) * 0.3, y, z + 0.05], i * 3); way.set([(r(2) - 0.5) * 0.5, -0.15 - 0.35 * r(3), 0.25 + 0.6 * r(4)], i * 3); born[i] = 0; info[i * 2] = 0.3 + 0.4 * r(5); } live = 2; },
    tick(dt: number) { if (live <= 0) { one.visible = false; return; } live -= dt; one.visible = true; for (let i = 0; i < MANY; i++) { const t = (born[i] += dt) / 1.5; if (t >= 1) { info[i * 2 + 1] = 0; continue; } const slow = Math.exp(-t * 3); for (let k = 0; k < 3; k++) spot[i * 3 + k] += way[i * 3 + k] * dt * slow; info[i * 2] += dt * 0.55 * slow; info[i * 2 + 1] = 0.20 * Math.min(1, t * 12) * (1 - t) ** 1.6; } at.needsUpdate = look.needsUpdate = true; },
    drop() { shape.dispose(); (one.material as ShaderMaterial).dispose(); },
  };
}
export type Dust = ReturnType<typeof dust>;
