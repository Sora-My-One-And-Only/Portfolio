import { DoubleSide, Group, Mesh, RingGeometry, ShaderMaterial, SphereGeometry, Vector3 } from 'three';
import { wind } from '../leaves';
import { cloudy } from '../noise';
import { halo, type Planet } from './planet';

/** 縞の巨星：紫と乳白の雲の帯が、緯度ごとに違う速さで流れる。外側に、氷の粒の輪 */
export function banded(): Planet {
  const R = 10, sun = new Vector3(0, 0, 1), uniforms = { clock: wind, grain: { value: cloudy() }, sun: { value: sun } };
  const sea = new Mesh(new SphereGeometry(R, 96, 64), new ShaderMaterial({
    fog: false, uniforms,
    vertexShader: 'varying vec3 o, w, n; void main() { o = normalize(position); vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 o, w, n; uniform float clock; uniform vec3 sun; uniform mediump sampler3D grain;
float g(vec3 p) { return texture(grain, p).r; }
float f(vec3 p) { return 0.52 * g(p) + 0.27 * g(p * 2.07 + 0.31) + 0.14 * g(p * 4.2 + 0.17) + 0.07 * g(p * 8.6 + 0.5); }
void main() {
  vec3 d = normalize(o), N = normalize(n), L = sun, V = normalize(cameraPosition - w);
  // 緯度ごとに、流れる速さを変える
  float a = clock * 0.010 * sin(d.y * 11.0); vec3 q = vec3(d.x * cos(a) - d.z * sin(a), d.y, d.x * sin(a) + d.z * cos(a));
  float curl = f(q * vec3(0.16, 0.42, 0.16) + 0.2) - 0.5, lane = d.y * 7.5 + curl * 2.3;
  float band = 0.5 + 0.5 * sin(lane * 2.1), fine = f(q * vec3(0.22, 1.5, 0.22) + curl * 0.3);
  vec3 c = mix(vec3(0.16, 0.07, 0.30), vec3(0.42, 0.24, 0.62), smoothstep(0.15, 0.6, band + (fine - 0.5) * 0.7));
  c = mix(c, vec3(0.96, 0.86, 0.78), smoothstep(0.55, 0.95, band + (fine - 0.5) * 0.9));
  c = mix(c, vec3(0.90, 0.50, 0.55), 0.55 * smoothstep(0.60, 0.72, f(q * vec3(0.12, 0.9, 0.12) + 0.7)));
  float day = smoothstep(-0.10, 0.85, dot(N, L)), rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.6);
  gl_FragColor = vec4(c * (0.03 + 1.35 * day) + vec3(0.70, 0.55, 1.0) * rim * (0.03 + 0.55 * day), 1.0);
}`,
  }));
  const ice = new Mesh(new RingGeometry(R * 1.28, R * 1.95, 180, 1).rotateX(-Math.PI / 2), new ShaderMaterial({
    fog: false, transparent: true, depthWrite: false, side: DoubleSide, uniforms,
    vertexShader: 'varying vec3 o, w, m; void main() { o = position; vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; m = modelMatrix[3].xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    // 輪には、星の影が落ちる
    fragmentShader: `varying vec3 o, w, m; uniform vec3 sun; uniform mediump sampler3D grain; void main() { float r = length(o.xz) / ${R.toFixed(1)}, t = (r - 1.28) / 0.67;
  // 細かい筋は、遠くて潰れるときは平らにならす（ちらつくため）
  float s = mix(0.5, 0.6 * texture(grain, vec3(r * 0.8, 0.3, 0.7)).r + 0.4 * texture(grain, vec3(r * 2.3, 0.1, 0.4)).r, clamp(1.4 - fwidth(r) * 60.0, 0.0, 1.0));
  float a = smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.92, t) * (0.25 + 0.75 * smoothstep(0.28, 0.66, s)) * (1.0 - 0.9 * smoothstep(0.03, 0.0, abs(t - 0.62)));
  vec3 L = sun, k = w - m; float along = dot(k, L), off = length(k - L * along); float shade = along < 0.0 ? smoothstep(${(R * 0.94).toFixed(2)}, ${(R * 1.03).toFixed(2)}, off) : 1.0;
  gl_FragColor = vec4(mix(vec3(0.62, 0.66, 0.90), vec3(0.95, 0.93, 1.0), s) * (0.08 + 0.95 * shade), a * 0.8); }`,
  }));
  ice.renderOrder = 4;
  const body = new Group().add(sea, ice, halo(R, '#b79cff', sun, { thick: 1.06, power: 0.55 }));
  body.rotation.set(0.24, 0, -0.30);
  return { body, radius: R, sun, act: clock => { sea.rotation.y = clock * 0.02; } };
}
