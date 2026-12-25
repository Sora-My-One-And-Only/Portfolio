import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, Mesh, PlaneGeometry, PointLight, Points, ShaderMaterial, type Vector3Tuple } from 'three';
import { AIR } from './air';
import { seeded, wind } from './leaves';
import { cloudy } from './noise';

export interface Fire {
  at: Vector3Tuple;
  /** 炎の幅と高さ（m） */
  size: [number, number];
  /** 根もとの明るい色と、先の色 */
  core: string;
  edge: string;
  /** まわりを照らす強さと、届く長さ（m）。影を落とすか */
  power?: number;
  reach?: number;
  shadow?: boolean;
  /** 火の粉の数 */
  sparks?: number;
}

const HEAD = 'uniform float clock; uniform vec3 core, edge; varying vec2 q; varying float own;';

/** たき火やろうそくの火：ゆれる炎・舞い上がる火の粉・ゆらぐ明かり */
export function flame({ at, size: [wide, high], core, edge, power = 0, reach = 12, shadow = false, sparks = 0 }: Fire) {
  const fire = new Group();
  fire.position.set(...at);
  const uniforms = { clock: wind, core: { value: new Color(core) }, edge: { value: new Color(edge) }, grain: { value: cloudy() }, ...AIR };
  const tongues = new Mesh(new PlaneGeometry(wide * 2, high * 1.4).translate(0, high * 0.62, 0), new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending, uniforms,
    // いつもカメラのほうを向く。上下には傾けない
    vertexShader: `varying vec2 q; void main() { q = vec2(uv.x * 2.0 - 1.0, uv.y * 1.4 - 0.08);
  vec4 mid = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec2 way = normalize(cameraPosition.xz - mid.xz);
  vec3 p = mid.xyz + vec3(way.y * position.x, position.y, -way.x * position.x) * length(modelMatrix[1].xyz);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float clock; uniform vec3 core, edge; uniform mediump sampler3D grain; varying vec2 q;
float n(vec3 p) { return texture(grain, p / 32.0).r; }
void main() {
  vec3 p = vec3(q.x * 2.6, q.y * 2.2 - clock * 2.3, clock * 0.5);
  float w = n(p * 1.1) - 0.5, v = n(p * 2.6 + 9.0) - 0.5;
  float x = q.x + (w * 0.9 + v * 0.35) * smoothstep(0.0, 0.7, q.y);
  float body = 0.50 * pow(max(1.0 - q.y * 0.92, 0.0), 0.85) * smoothstep(-0.10, 0.05, q.y);
  float heat = 1.0 - abs(x) / max(body, 0.02) + (w + v * 0.6) * 1.1 * q.y;
  heat *= smoothstep(1.12, 0.55, q.y + v * 0.4);
  float a = smoothstep(0.0, 0.5, heat);
  vec3 c = mix(edge * 2.2, core * 4.2, smoothstep(0.30, 1.05, heat - q.y * 0.4));
  gl_FragColor = vec4(c * a, a);
}`,
  }));
  tongues.frustumCulled = false;
  tongues.renderOrder = 9;
  tongues.layers.set(1);
  fire.add(tongues);
  if (sparks) {
    const random = seeded(sparks), shape = new BufferGeometry();
    shape.setAttribute('position', new BufferAttribute(Float32Array.from({ length: sparks * 3 }, random), 3));
    const motes = new Points(shape, new ShaderMaterial({
      transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending, uniforms,
      vertexShader: `uniform float clock; varying float own; void main() {
  float life = fract(clock * (0.18 + 0.22 * position.x) + position.y); own = life;
  vec3 p = vec3((position.x - 0.5) * ${wide.toFixed(2)}, ${(high * 0.3).toFixed(2)} + life * ${(high * 4).toFixed(2)}, (position.z - 0.5) * ${wide.toFixed(2)});
  p.x += life * ${wide.toFixed(2)} * sin(clock * 1.3 + position.z * 40.0); p.z += life * ${wide.toFixed(2)} * cos(clock * 1.1 + position.x * 50.0);
  vec4 v = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp(9.0 / -v.z, 1.5, 7.0); }`,
      fragmentShader: `${HEAD.replace('varying vec2 q; ', '')} void main() { float a = smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5)) * (1.0 - own) * smoothstep(0.0, 0.1, own); gl_FragColor = vec4(mix(core, edge, own) * 5.0 * a, a); }`,
    }));
    motes.frustumCulled = false;
    motes.layers.set(1);
    fire.add(motes);
  }
  const glow = new PointLight(new Color(edge).lerp(new Color(core), 0.45), power, reach, 1.7);
  glow.position.y = high * 0.7;
  if (power) {
    fire.add(glow);
    glow.castShadow = shadow;
    glow.shadow.mapSize.setScalar(512);
    glow.shadow.bias = -0.004;
    glow.shadow.autoUpdate = false;
    glow.shadow.needsUpdate = true;
  }
  /** 1 コマごとに、明かりをゆらす（点滅には見えない、小さなゆらぎ） */
  const flicker = (clock: number) => { glow.intensity = power * (0.92 + 0.05 * Math.sin(clock * 7.3 + at[0]) + 0.05 * Math.sin(clock * 11.9 + at[2])); };
  return { fire, flicker, glow };
}
