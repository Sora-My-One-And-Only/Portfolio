import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, Group, Mesh, Points, ShaderMaterial, SphereGeometry, Vector3, type Vector3Tuple } from 'three';
import { seeded, wind } from './leaves';
import { cloudy } from './noise';

interface Heaven {
  count?: number;
  /** 天の川の向き（この向きと直角に、帯が走る）・奥の色・帯の色・もやの色 */
  axis?: Vector3Tuple;
  deep?: string;
  band?: string;
  cloud?: string;
  power?: number;
}

/** 星空：奥の丸天井に、天の川と薄いもや、その手前に、大きさも色もばらばらの星 */
export function heavens({ count = 2600, axis = [0.35, 0.8, 0.45], deep = '#070a14', band = '#5b5a86', cloud = '#2c4f63', power = 1 }: Heaven = {}) {
  const sky = new Group();
  const uniforms = { clock: wind, grain: { value: cloudy() }, axis: { value: new Vector3(...axis).normalize() }, deep: { value: new Color(deep) }, band: { value: new Color(band) }, cloud: { value: new Color(cloud) }, power: { value: power } };
  const dome = new Mesh(new SphereGeometry(1, 40, 24), new ShaderMaterial({
    side: BackSide, depthWrite: false, depthTest: false, fog: false, uniforms,
    vertexShader: 'varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * mat3(modelMatrix) * position, 1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: `varying vec3 way; uniform mediump sampler3D grain; uniform vec3 axis, deep, band, cloud; uniform float power;
float n(vec3 p) { return texture(grain, p).r; }
float f(vec3 p) { return 0.5 * n(p) + 0.27 * n(p * 2.1 + 0.3) + 0.15 * n(p * 4.3 + 0.7) + 0.08 * n(p * 8.9 + 0.1); }
void main() {
  vec3 d = normalize(way);
  float warp = f(d * 0.09 + 0.2), off = dot(d, axis) + (warp - 0.5) * 0.9;
  float milk = exp(-off * off * 16.0), dark = smoothstep(0.44, 0.62, f(d * 0.17 + warp * 0.12)) * exp(-off * off * 60.0);
  vec3 c = deep + band * milk * (0.35 + 1.1 * f(d * 0.26 + 0.6)) * (1.0 - 0.8 * dark) + cloud * smoothstep(0.50, 0.72, f(d * 0.075 + 0.5)) * 0.6;
  gl_FragColor = vec4(c * power, 1.0);
}`,
  }));
  const random = seeded(count), shape = new BufferGeometry(), [at, own, hue] = [new Float32Array(count * 3), new Float32Array(count * 2), new Float32Array(count * 3)];
  const [one, tone, pole] = [new Vector3(), new Color(), new Vector3(...axis).normalize()];
  for (let i = 0; i < count; i++) {
    do one.set(random() - 0.5, random() - 0.5, random() - 0.5); while (one.length() > 0.5 || one.length() < 0.05);
    one.normalize();
    // 天の川の帯には、星が多い
    if (i % 3 === 0) one.addScaledVector(pole, -one.dot(pole) * (0.75 + 0.25 * random())).normalize();
    one.toArray(at, i * 3);
    own.set([0.8 + 3.2 * random() ** 9 + 0.7 * random(), random()], i * 2);
    tone.set(random() < 0.3 ? '#ffd9ac' : random() < 0.6 ? '#c9dcff' : '#ffffff').multiplyScalar(0.35 + 1.5 * random() ** 3).toArray(hue, i * 3);
  }
  shape.setAttribute('position', new BufferAttribute(at, 3));
  shape.setAttribute('own', new BufferAttribute(own, 2));
  shape.setAttribute('hue', new BufferAttribute(hue, 3));
  const stars = new Points(shape, new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending, uniforms: { clock: wind, power: uniforms.power, high: { value: 1 } },
    vertexShader: `attribute vec2 own; attribute vec3 hue; uniform float clock, high; varying vec3 c; varying float big;
void main() { gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * mat3(modelMatrix) * position, 1.0); gl_Position.z = gl_Position.w * 0.99999; big = own.x * high / 540.0 * 1.6; gl_PointSize = max(big, 1.0) * 2.0;
  c = hue * min(1.0, big) * (0.86 + 0.14 * sin(clock * (0.5 + own.y) + own.y * 60.0)); }`,
    fragmentShader: 'varying vec3 c; varying float big; uniform float power; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(c * power * (smoothstep(0.62, 0.0, r) + 0.12 * smoothstep(1.0, 0.0, r) * step(2.5, big)), 1.0); }',
  }));
  stars.onBeforeRender = renderer => { (stars.material as ShaderMaterial).uniforms.high.value = (renderer.getRenderTarget()?.height ?? renderer.domElement.height) / 2; };
  dome.frustumCulled = stars.frustumCulled = false;
  [dome.renderOrder, stars.renderOrder] = [-9, -8];
  stars.layers.set(1);
  sky.add(dome, stars);
  return { sky, power: uniforms.power };
}
