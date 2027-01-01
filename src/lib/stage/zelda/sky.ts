import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, Group, Mesh, Points, ShaderMaterial, SphereGeometry } from 'three';
import { clouds } from './clouds';
import { AIR, light } from './look';
import { dice } from './land';

export const heaven = { top: { value: new Color() }, mid: { value: new Color() }, low: { value: new Color() }, cloudLit: { value: new Color() }, cloudShade: { value: new Color() }, cloudBack: { value: new Color() }, stars: { value: 0 }, moon: { value: 0 } };

/** いまの章（間は小数）。雲は、章ごとに入れ替わる */
export const hour = { value: 0 };

/** 空：高さで変わる 3 色と、太陽のまわりの明るさ・星・雲 */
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

  const drifting = clouds(heaven, hour);
  all.add(stars, drifting.all);
  return { all, sized(scale: number) { (stars.material as ShaderMaterial).uniforms.scale.value = scale; }, seen(night: number) { stars.visible = night > 0.01; }, drop: drifting.drop };
}
