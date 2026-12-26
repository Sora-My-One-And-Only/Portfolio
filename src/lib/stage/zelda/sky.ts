import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NormalBlending, PlaneGeometry, Points, ShaderMaterial, SphereGeometry, type Texture, TextureLoader } from 'three';
import a from '../../../assets/scenes/zelda/cloud-a.webp';
import b from '../../../assets/scenes/zelda/cloud-b.webp';
import c from '../../../assets/scenes/zelda/cloud-c.webp';
import bank from '../../../assets/scenes/zelda/cloud-bank.webp';
import { AIR, light } from './look';
import { dice } from './land';

export const heaven = { top: { value: new Color() }, mid: { value: new Color() }, low: { value: new Color() }, cloudLit: { value: new Color() }, cloudShade: { value: new Color() }, cloudBack: { value: new Color() }, stars: { value: 0 }, moon: { value: 0 } };

/** 雲の並び：絵・方角（度。0 が正面、右が正）・高さ（度）・幅（度）・流れる速さ */
const CLOUDS: [number, number, number, number, number][] = [
  [3, 34, 3.4, 74, 0.02], [3, -46, 2.2, 66, 0.02], [3, 118, 3, 80, 0.02], [3, -128, 3, 80, 0.02], [3, 180, 3, 80, 0.02],
  [1, 40, 13, 34, 0.06], [0, 14, 9.5, 24, 0.05], [2, 58, 21, 22, 0.07], [0, -30, 17, 26, 0.06], [2, -8, 25, 17, 0.08], [1, -74, 13, 32, 0.05], [0, 88, 15, 30, 0.06], [1, 150, 14, 34, 0.05], [0, -140, 16, 30, 0.06],
];

/** 空：高さで変わる 3 色と、太陽のまわりの明るさ。雲は、体積の光を先に計算しておいた絵に、時刻の色を付ける */
export function sky() {
  const all = new Group(), dome = new Mesh(new SphereGeometry(4300, 48, 32), new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms: { ...light, ...heaven },
    vertexShader: 'varying vec3 vWay; void main() { vWay = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }',
    fragmentShader: `${AIR} uniform vec3 top, mid, low; uniform float moon; varying vec3 vWay;
      void main() {
        vec3 w = normalize(vWay); float y = w.y, near = max(0.0, dot(w, sunWay));
        vec3 c = mix(mix(low, mid, smoothstep(-0.02, 0.20, y)), top, smoothstep(0.12, 0.62, y));
        c = mix(c, hazeWarm, pow(near, 5.0) * 0.55 * smoothstep(0.55, 0.0, y)) + sunTone * (pow(near, 60.0) * 0.22 + smoothstep(0.99935, 0.9996, near) * (moon > 0.5 ? 1.2 : 1.6));
        gl_FragColor = vec4(sink(c), 1.0);
        #include <colorspace_fragment>
      }` }));
  dome.renderOrder = -10; dome.frustumCulled = false;
  all.add(dome);

  const spots = new Float32Array(520 * 4);
  for (let i = 0; i < 520; i++) { const az = dice(i, 1, 61) * 6.283, up = Math.asin(0.04 + dice(i, 2, 61) * 0.95); spots.set([Math.sin(az) * Math.cos(up) * 4000, Math.sin(up) * 4000, -Math.cos(az) * Math.cos(up) * 4000, 0.35 + dice(i, 3, 61) ** 5 * 2.6], i * 4); }
  const dots = new BufferGeometry(); dots.setAttribute('position', new BufferAttribute(spots.filter((_, i) => i % 4 !== 3), 3)); dots.setAttribute('big', new BufferAttribute(spots.filter((_, i) => i % 4 === 3), 1));
  const stars = new Points(dots, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...light, ...heaven, scale: { value: 1 } },
    vertexShader: 'attribute float big; uniform float time, scale; varying float k; void main() { k = big * (0.75 + 0.25 * sin(time * (1.0 + big) + position.x)); gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); gl_PointSize = scale * (2.0 + big * 2.2); }',
    fragmentShader: 'uniform float stars; varying float k; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(0.85, 0.93, 1.0), smoothstep(1.0, 0.0, d) * stars * min(1.0, k)); }' }));
  stars.renderOrder = -9; stars.frustumCulled = false;

  // 雲：1 枚ずつ、いつもカメラのほうを向く、遠くの板
  const load = new TextureLoader(), maps = [a, b, c, bank].map(src => load.load(src)), clouds = maps.map((map: Texture, kind) => {
    const list = CLOUDS.filter(one => one[0] === kind), shape = new InstancedBufferGeometry().copy(new PlaneGeometry(1, 1) as unknown as InstancedBufferGeometry);
    shape.instanceCount = list.length;
    shape.setAttribute('seat', new InstancedBufferAttribute(new Float32Array(list.flatMap(one => one.slice(1))), 4));
    const mesh = new Mesh(shape, new ShaderMaterial({ transparent: true, depthWrite: false, blending: NormalBlending, uniforms: { ...light, ...heaven, map: { value: map }, ratio: { value: [760 / 340, 720 / 380, 640 / 260, 1600 / 300][kind] } },
      vertexShader: `attribute vec4 seat; uniform float time, ratio; varying vec2 vUv; varying vec3 vWay;
        void main() {
          float az = radians(seat.x + seat.w * time), up = radians(seat.y); vUv = uv;
          vec3 mid = vec3(sin(az) * cos(up), sin(up), -cos(az) * cos(up)), side = vec3(cos(az), 0.0, sin(az)), high = cross(side, mid);
          float wide = 2.0 * tan(radians(seat.z) * 0.5);
          vec3 p = (mid + side * position.x * wide + high * (position.y + 0.5) * wide / ratio) * 3900.0; vWay = p;
          gl_Position = projectionMatrix * viewMatrix * vec4(p + cameraPosition, 1.0);
        }`,
      fragmentShader: `${AIR} uniform sampler2D map; uniform vec3 cloudLit, cloudShade, cloudBack; varying vec2 vUv; varying vec3 vWay;
        void main() {
          vec4 t = texture2D(map, vUv); vec3 w = normalize(vWay); float near = max(0.0, dot(w, sunWay));
          vec3 c = mix(cloudShade * (0.62 + 0.38 * t.b), cloudLit, smoothstep(0.12, 0.92, t.r)) + cloudBack * t.g * (0.16 + 1.15 * pow(near, 7.0));
          // 地平に近いほど、空気に溶ける
          c = mix(c, mix(hazeCool, hazeWarm, pow(near, 4.0)), 0.72 * smoothstep(0.17, 0.0, w.y));
          gl_FragColor = vec4(sink(c), t.a * smoothstep(-0.015, 0.05, w.y));
          #include <colorspace_fragment>
        }` }));
    mesh.renderOrder = kind === 3 ? -8 : -7; mesh.frustumCulled = false;
    return mesh;
  });
  all.add(stars, clouds[3], clouds[0], clouds[1], clouds[2]);
  return { all, sized(scale: number) { (stars.material as ShaderMaterial).uniforms.scale.value = scale; }, seen(night: number) { stars.visible = night > 0.01; }, drop() { maps.forEach(map => map.dispose()); } };
}
