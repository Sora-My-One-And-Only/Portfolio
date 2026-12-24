import { AdditiveBlending, BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, type Texture, type Vector3Tuple } from 'three';
import { wind } from './leaves';
import { cloudy } from './noise';

/**
 * 窓からさしこむ光の筋。窓の絵を、光の向きへずらしながら何枚も重ねるので、色ガラスの色のまま、ほこりの中を落ちていく。
 * from は窓の左上・右上・左下、way は光の進む向きと長さ
 */
export function shaft({ from: [a, b, d], way, map, slices = 26 }: { from: [Vector3Tuple, Vector3Tuple, Vector3Tuple]; way: Vector3Tuple; map: Texture; slices?: number }) {
  const [spots, uvs, order]: number[][] = [[], [], []];
  for (let i = 0; i < slices; i++) {
    const t = (i + 0.5) / slices, c = b.map((v, j) => v + d[j] - a[j]);
    [a, b, c, d].forEach((corner, k) => { spots.push(...corner.map((v, j) => v + way[j] * t)); uvs.push(k === 1 || k === 2 ? 1 : 0, k > 1 ? 1 : 0, t); });
    order.push(...[0, 2, 1, 0, 3, 2].map(k => k + i * 4));
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(new Float32Array(spots), 3));
  shape.setAttribute('seat', new BufferAttribute(new Float32Array(uvs), 3));
  shape.setIndex(order);
  const power = { value: 1 };
  const beam = new Mesh(shape, new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: 2, blending: AdditiveBlending,
    uniforms: { map: { value: map }, grain: { value: cloudy() }, clock: wind, power },
    vertexShader: 'attribute vec3 seat; varying vec3 s, at; void main() { s = seat; at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D map; uniform mediump sampler3D grain; uniform float clock, power; varying vec3 s, at;
void main() {
  vec3 c = textureLod(map, s.xy, 2.5 + 3.0 * s.z).rgb;
  vec2 rim = smoothstep(vec2(0.0), vec2(0.10 + 0.20 * s.z), s.xy) * smoothstep(vec2(0.0), vec2(0.10 + 0.20 * s.z), 1.0 - s.xy);
  float dust = 0.55 + 0.9 * texture(grain, at * 0.045 + vec3(0.0, clock * 0.006, clock * 0.004)).r;
  gl_FragColor = vec4(c * c * rim.x * rim.y * dust * power * (1.0 - s.z) * smoothstep(0.0, 0.05, s.z), 1.0);
}`,
  }));
  beam.frustumCulled = false;
  beam.renderOrder = 7;
  beam.layers.set(1);
  return { beam, power };
}
