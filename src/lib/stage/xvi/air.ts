import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Mesh, Points, ShaderMaterial, SphereGeometry, type Texture, Vector3 } from 'three';
import { dice } from '../maths';
import { light, SKY } from './light';

/** 空：月・となりの赤い星・細かな星。moon は、満月の絵 */
export function heavens(moon: Texture) {
  const dome = new Mesh(new SphereGeometry(800, 48, 32), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { ...light, moonMap: { value: moon } },
    vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `${SKY} uniform sampler2D moonMap; varying vec3 vD; void main() { vec3 d = normalize(vD), c = sky(d); float px = fwidth(d.x) + fwidth(d.y);
      float m = acos(clamp(dot(d, MOON), -1.0, 1.0)), r = 0.0272, disc = smoothstep(r + px * 0.7, r - px * 0.7, m); vec3 east = normalize(cross(MOON, vec3(0.0, 1.0, 0.0))), q = (d - MOON) / r; vec2 face = vec2(dot(q, east), dot(q, cross(east, MOON))); float far = min(1.0, length(face));
      // 本物の月面のような海とクレーター。ふちは、わずかに暗い
      float ground = texture2D(moonMap, 0.5 + face * 0.488).r; c = mix(c, vec3(0.86, 0.93, 1.0) * (0.16 + 1.05 * ground) * (1.0 - 0.28 * far * far * far), disc * (1.0 - dawn));
      // 赤い星。願いをかけると強く光り、細い光が月へ届く
      float s = acos(clamp(dot(d, STAR), -1.0, 1.0)), night = 1.0 - dawn; c += vec3(1.0, 0.16, 0.08) * night * (3.4 * exp(-s * s * 260000.0) + (0.16 + 0.8 * wish) * exp(-s * 95.0));
      vec3 way = MOON - STAR; float t = dot(d - STAR, way) / dot(way, way), off = length(d - STAR - way * t); c += vec3(1.0, 0.40, 0.26) * night * exp(-off * 900.0) * step(0.0, t) * step(t, 0.72) * smoothstep(0.0, 0.25, wish * 1.2 - t) * min(1.0, wish * 2.0) * 1.3;
      gl_FragColor = vec4(c, 1.0); }` }));
  dome.renderOrder = -10; dome.frustumCulled = false;
  const many = 420, spots = new Float32Array(many * 3), luck = new Float32Array(many), v = new Vector3();
  for (let i = 0; i < many; i++) { const y = 0.05 + 0.95 * dice(i, 61), a = dice(i, 62) * 6.283, r = Math.sqrt(1 - y * y); v.set(Math.sin(a) * r, y, Math.cos(a) * r).multiplyScalar(700); spots.set(v.toArray(), i * 3); luck[i] = dice(i, 63); }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(spots, 3)); shape.setAttribute('luck', new BufferAttribute(luck, 1));
  const stars = new Points(shape, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...light, dot_: { value: 1 } }, vertexShader: 'attribute float luck; uniform float dot_; varying float vOn; void main() { vOn = 0.15 + 0.85 * luck * luck * luck; gl_Position = (projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0)).xyww; gl_PointSize = (1.4 + 1.5 * luck * luck) * dot_; }', fragmentShader: 'uniform float dawn; varying float vOn; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(0.75, 0.86, 1.0) * vOn * smoothstep(1.0, 0.3, d) * (1.0 - dawn) * 0.8, 1.0); }' }));
  stars.renderOrder = -9; stars.frustumCulled = false;
  return { all: [dome, stars], sized(k: number) { (stars.material as ShaderMaterial).uniforms.dot_.value = k; } };
}

/** 火の粉。割れ目から舞い上がる。朝には、結晶だった光の粒になって、空へ帰る */
export function embers(small: boolean) {
  const many = small ? 220 : 520, spots = new Float32Array(many * 3), luck = new Float32Array(many * 4), shape = new BufferGeometry();
  for (let i = 0; i < many; i++) { const a = dice(i, 71) * 6.283, r = 2 + 15 * Math.sqrt(dice(i, 72)); spots.set([Math.sin(a) * r, dice(i, 73), Math.cos(a) * r], i * 3); luck.set([dice(i, 74), dice(i, 75), dice(i, 76), dice(i, 77)], i * 4); }
  shape.setAttribute('position', new BufferAttribute(spots, 3)); shape.setAttribute('luck', new BufferAttribute(luck, 4));
  const own = { high: { value: 900 }, much: { value: 0 } };
  const points = new Points(shape, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...light, ...own },
    vertexShader: `attribute vec4 luck; uniform float time, high, much, dawn; varying float vOn; void main() {
      float t = fract(position.y + time * (0.012 + 0.022 * luck.x)), sway = time * (0.3 + luck.y) + luck.z * 6.3; vec3 p = vec3(position.x + 1.1 * sin(sway) + 0.5 * sin(sway * 2.3), mix(4.0, 42.0, t), position.z + 1.1 * cos(sway * 0.8));
      vec4 v = viewMatrix * vec4(p, 1.0); float near = smoothstep(7.0, 15.0, -v.z); vOn = step(luck.w, much) * smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.6, t) * near * (0.55 + 0.45 * sin(time * (0.8 + luck.y) + luck.x * 40.0));
      gl_Position = projectionMatrix * v; gl_PointSize = max(1.5, (0.035 + 0.075 * luck.z * luck.z) * projectionMatrix[1][1] * high * 0.5 / -v.z * 2.0); }`,
    fragmentShader: 'uniform vec3 fire; uniform float dawn; varying float vOn; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; vec3 tone = mix(fire * 3.0 + 0.25, vec3(1.0, 0.86, 0.62) * 1.5, dawn); gl_FragColor = vec4(tone * vOn * (smoothstep(1.0, 0.2, d) * 0.5 + smoothstep(0.5, 0.0, d)), 1.0); }' }));
  points.frustumCulled = false;
  return { points, own };
}
