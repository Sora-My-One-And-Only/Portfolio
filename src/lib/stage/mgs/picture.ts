import { Group, Mesh, PlaneGeometry, ShaderMaterial, type Texture } from 'three';
import { TRUE } from '../shades';

/** 布に刷った絵。絵の色は、仕上げの曲線の逆を通して、そのまま見せる。まわりに、白い縁と縫い目を付ける。切らない */
export function sheet(wide: number, edge = 0.045) {
  const all = new Group(), own = { art: { value: null as Texture | null }, shown: { value: 0 }, light: { value: 1 }, expo: { value: 1 }, size: { value: [wide, wide / 1.75] }, edge: { value: edge }, wind: { value: 0 }, time: { value: 0 } };
  const one = new Mesh(new PlaneGeometry(1, 1, 24, 14), new ShaderMaterial({ uniforms: own, vertexShader: 'varying vec2 q; varying float slope; uniform vec2 size; uniform float edge, wind, time; void main() { vec2 full = size + edge * 2.0; q = position.xy * full; vec3 p = vec3(q, 0.0); float hang = (1.0 - pow(abs(position.x * 2.0), 3.0)) * (1.0 - pow(abs(position.y * 2.0), 3.0)); p.z += hang * (0.012 + wind * 0.05 * sin(position.x * 9.0 + time * 5.0 + position.y * 3.0)); slope = hang * wind * cos(position.x * 9.0 + time * 5.0 + position.y * 3.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: `varying vec2 q; varying float slope; uniform sampler2D art; uniform vec2 size; uniform float shown, light, expo, edge; ${TRUE}
void main() { vec2 d = abs(q) - size * 0.5; float out_ = max(d.x, d.y), a = fwidth(out_); vec3 cloth = vec3(0.90, 0.88, 0.83); cloth *= 0.97 + 0.03 * sin(q.x * 900.0) * sin(q.y * 900.0) * smoothstep(0.004, 0.0005, a); float seam = max(d.x, d.y) - edge * 0.55, along = d.x > d.y ? q.y : q.x; cloth = mix(cloth, vec3(0.55, 0.52, 0.46), smoothstep(a, 0.0, abs(seam) - 0.0012) * smoothstep(0.35, 0.42, abs(fract(along * 42.0) - 0.5) + 0.12)); vec3 pic = mix(vec3(0.075, 0.085, 0.095), texture2D(art, clamp(q / size + 0.5, 0.0, 1.0)).rgb, shown); vec3 c = mix(pic, cloth * 0.86, smoothstep(-a, a, out_)); c *= (1.0 + slope * 0.16); gl_FragColor = vec4(back(c * light) / expo, 1.0); }` })); all.add(one);
  return { all, own, one, /** 絵の比（幅 ÷ 高さ） */ fit(ratio: number) { own.size.value = [wide, wide / ratio]; } };
}
