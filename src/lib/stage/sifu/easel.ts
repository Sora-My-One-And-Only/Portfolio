import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, type Texture, type WebGLRenderer, type WebGLRenderTarget } from 'three';
import { BANDS, LEAN } from '../../sifu/strokes';
import { BRUSH } from './look';

const [C, S] = [Math.cos(LEAN).toFixed(5), Math.sin(LEAN).toFixed(5)];
/** 塗り替え：前の章の絵の上を、幅の広い筆が 6 回走り、その絵の具の中から、次の章の絵が見えてくる。縦に長い画面では、章の境目に、筆あとが 1 本だけ走る */
export function easel() {
  const own = { before: { value: null as Texture | null }, after: { value: null as Texture | null }, wet: { value: Array<number>(BANDS).fill(0) }, dry: { value: Array<number>(BANDS).fill(0) }, ink: { value: [0.6, 0.1, 0.1] }, aspect: { value: 1.6 }, seam: { value: -1 } };
  const look = new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: own, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D before, after; uniform float wet[${BANDS}], dry[${BANDS}], aspect, seam; uniform vec3 ink; ${BRUSH}
float fur(float a, float v, float s) { return 0.42 * n2(vec2(a * 0.9 + s * 7.0, v * 15.0 + s)) + 0.33 * n2(vec2(a * 1.6 + s * 3.0, v * 41.0)) + 0.25 * n2(vec2(a * 2.6, v * 104.0 + s * 9.0)); }
/** 絵の具の色。a は進む向き、v は幅の中（0〜1）、d は筆の先からの長さ。先のほうは、押し出された絵の具が、厚く盛り上がる */
vec3 pigment(float a, float v, float s, float d, float h) { float lift = fur(a, v + 0.007, s) - h; vec3 c = ink * (0.70 + 0.60 * h + lift * 3.4) + max(0.0, lift) * 0.5; c += (ink * 0.45 + 0.05) * exp(-d * 9.0) * (0.3 + h); return c * (1.0 - 0.42 * exp(-d * 60.0)); }
void main() {
  vec3 c = texture2D(before, vUv).rgb;
  if (seam < -0.5) {
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0), q = vec2(p.x * ${C} + p.y * ${S}, p.y * ${C} - p.x * ${S}); float L = aspect * ${C} + ${S}, T = (aspect * ${S} + ${C}) / ${BANDS}.0, y = ${(BANDS / 2).toFixed(1)} - q.y / T; vec3 fresh = texture2D(after, vUv).rgb;
    for (int j = 0; j < ${BANDS}; j++) {
      float f = float(j), v = y - f, wob = 0.07 * (n2(vec2(q.x * 1.5, f * 9.0)) - 0.5) + 0.03 * (n2(vec2(q.x * 9.0, f * 5.0)) - 0.5); if (v < -0.10 + wob || v > 1.10 + wob || wet[j] <= 0.0) continue;
      float a = mod(f, 2.0) < 0.5 ? q.x + L * 0.5 : L * 0.5 - q.x, b1 = n2(vec2(v * 13.0, f * 3.0)), b2 = n2(vec2(v * 52.0, f * 7.0)), d = wet[j] * (L + 0.42) - 0.10 - 0.16 * b1 - 0.06 * b2 - a;
      if (d < 0.0) { c *= 1.0 - 0.30 * exp(d * 26.0); continue; }
      float h = fur(a, v, f + 1.0), e = dry[j] * (L + 0.85) - 0.12 - 0.30 * h - 0.16 * b1 - a; c = mix(mix(c, pigment(a, v, f + 1.0, d, h), smoothstep(0.0, 0.006, d)), fresh, smoothstep(0.0, 0.05, e));
    }
  } else {
    float y = 1.0 - vUv.y, x = (vUv.x - 0.5) * aspect, line = seam - x * 0.05 + 0.010 * (n2(vec2(x * 3.0, 3.0)) - 0.5), v = (y - line) / 0.075 + 0.5, wob = 0.16 * n2(vec2(x * 7.0, 2.0)) + 0.06 * n2(vec2(x * 31.0, 5.0)); if (y > line) c = texture2D(after, vUv).rgb;
    if (v > wob && v < 1.0 - wob) c = pigment(x + 3.0, v, 2.0, 0.6, fur(x + 3.0, v, 2.0));
  }
  gl_FragColor = vec4(c, 1.0);
}` });
  const scene = new Scene(), eye = new OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new Mesh(new PlaneGeometry(2, 2), look); quad.frustumCulled = false; scene.add(quad);
  return {
    /** hex は、塗る絵の具の色。seam は、縦に長い画面での、章の境目の高さ（画面の上が 0、下が 1）。無ければ、6 本の筆あとで塗り替える */
    draw(renderer: WebGLRenderer, a: WebGLRenderTarget, b: WebGLRenderTarget, { wet, dry, seam = -1, hex }: { wet: number[]; dry: number[]; seam?: number; hex: string }, aspect: number) {
      own.before.value = a.texture; own.after.value = b.texture; own.wet.value = wet; own.dry.value = dry; own.seam.value = seam; own.aspect.value = aspect; own.ink.value = [1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255); renderer.setRenderTarget(null); renderer.render(scene, eye);
    },
    drop() { quad.geometry.dispose(); look.dispose(); },
  };
}
