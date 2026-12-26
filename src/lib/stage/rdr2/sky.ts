import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector4, type WebGLRenderer } from 'three';
import { raw } from '../raw';
import { air, BASE, RED, SUN } from './print';

/** ふちの筋が切れた、大きな丸。日にも、焚き火の明かりにも使う（同じ丸が、章ごとに、別のものになる） */
export const DISC = `float disc(vec2 d, float R) {
      float r = length(d) / R, px = fwidth(r); vec2 u = d / max(1e-5, length(d)); u = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * u;
      float q = (r - 0.70) / 0.0265, id = floor(q), f = q - id, n = noise(u * 2.4 + id * 13.7 + 50.0) * 0.72 + noise(u * 6.3 + id * 5.1 + 90.0) * 0.28, w;
      if (r < 0.70) return 1.0;
      if (id < 4.0) { w = clamp((n - 0.60 + id * 0.02) / 0.22, 0.0, 1.0) * 0.20; return 1.0 - smoothstep(w + px / 0.0265, w - px / 0.0265, abs(f - 0.5)) * step(0.004, w); }
      w = clamp((n - 0.05 - (id - 4.0) * 0.092) / 0.20, 0.0, 1.0) * mix(0.56, 0.34, (id - 4.0) / 8.0); return smoothstep(w + px / 0.0265, w - px / 0.0265, abs(f - 0.5)) * step(0.004, w) * step(id, 11.5);
    }`;

/** 空と、大きな日。空は、上・中・下の 3 色を、横に走る彫り跡で刷り分ける。日のふちは、刷毛の筋が、ところどころで切れている。座標は、描く所の高さを 1 とし、左下が原点 */
export function heaven() {
  const uniforms = { ...air, top: { value: raw(RED) }, mid: { value: raw(RED) }, low: { value: raw(RED) }, core: { value: raw(SUN) }, line: { value: 0.3 }, span: { value: 0.4 }, sun: { value: new Vector4(0, 0, 0.3, 0) }, spin: { value: 0 }, from: { value: new Vector2() }, reveal: { value: -1 }, stars: { value: 0 }, wild: { value: new Vector4(0, 0, 0, 0) } };
  const m = new ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, transparent: true, vertexShader: 'void main() { gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }',
    fragmentShader: `${BASE}uniform vec3 top, mid, low, core; uniform float line, span, spin, reveal, stars; uniform vec4 sun, wild; uniform vec2 from;
    ${DISC}
    void main() {
      vec2 p = (gl_FragCoord.xy - pane.xy) / pane.w; float q = p.y * 44.0 + 0.7 * noise(vec2(p.x * 1.6, p.y * 7.0)), id = floor(q), tooth = abs(fract(q) - 0.5) * 2.0, t = smoothstep(line + span, line, p.y) * 1.25 - 0.12 + (noise(vec2(p.x * 1.5 + id * 7.13, id * 3.31)) - 0.5) * 0.7, w = fwidth(t) + fwidth(q) * 1.6;
      vec3 c = mix(mix(top, mid, smoothstep(-w, w, t * 2.0 - tooth)), low, smoothstep(-w, w, t * 2.0 - 1.0 - tooth));
      if (stars > 0.0) { vec2 g = p * 17.0, i = floor(g), o = vec2(hash(i), hash(i + 7.3)) * 0.7 + 0.15, d = abs(g - i - o); float r = 0.028 + 0.05 * hash(i + 3.1), s = d.x + d.y + 3.5 * sqrt(d.x * d.y); c = mix(c, vec3(0.95, 0.93, 0.88), smoothstep(r + 0.02, r, s) * step(0.70, hash(i + 1.7)) * smoothstep(line + 0.12, line + 0.45, p.y) * stars); }
      if (wild.w > 0.0) { vec2 d = abs(p - wild.xy); float s = d.x + d.y + 4.0 * sqrt(d.x * d.y), r = wild.z; c = mix(c, vec3(0.66, 0.92, 0.52), smoothstep(r + 0.002, r, s) * wild.w); }
      if (sun.w > 0.0) c = mix(c, core, disc(p - sun.xy, sun.z) * sun.w);
      gl_FragColor = vec4(eyed(c), reveal < 0.0 ? 1.0 : disc(p - from, reveal));
    }` });
  const scene = new Scene(), camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1), mesh = new Mesh(new PlaneGeometry(1, 1), m); mesh.frustumCulled = false; scene.add(mesh);
  return {
    uniforms, scene, camera,
    tint(top: string, mid: string, low: string, line: number, span: number) { uniforms.top.value.copy(raw(top)); uniforms.mid.value.copy(raw(mid)); uniforms.low.value.copy(raw(low)); uniforms.line.value = line; uniforms.span.value = span; uniforms.sun.value.w = uniforms.stars.value = uniforms.wild.value.w = 0; uniforms.reveal.value = -1; uniforms.core.value.copy(raw(SUN)); },
    paint(renderer: WebGLRenderer) { renderer.render(scene, camera); },
  };
}
