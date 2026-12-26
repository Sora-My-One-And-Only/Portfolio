import { Color, HalfFloatType, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, type Texture, Vector2, WebGLRenderTarget, type WebGLRenderer } from 'three';

const VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
/** 画面いっぱいの 1 枚に、シェーダーを掛ける道具 */
export function screen() {
  const scene = new Scene(), eye = new OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new Mesh(new PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
  return { quad, look: (fragmentShader: string, uniforms: Record<string, { value: unknown }>) => new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: VERTEX, fragmentShader: `precision highp float; varying vec2 vUv;\n${fragmentShader}` }), pass(renderer: WebGLRenderer, look: ShaderMaterial, to: WebGLRenderTarget | null) { quad.material = look; renderer.setRenderTarget(to); renderer.render(scene, eye); }, drop() { quad.geometry.dispose(); } };
}
/**
 * 仕上げ：明るい所の光を、まわりへにじませ、明るさの幅を、画面に映る範囲へ収める。
 * grade は、最後の色（vec3 c。0〜1 の、画面の色）を直す GLSL。head は、その前に置く宣言、own は、そこで使う値
 */
export function glow({ grade = '', head = '', own = {}, levels = 5 }: { grade?: string; head?: string; own?: Record<string, { value: unknown }>; levels?: number } = {}) {
  const board = screen(), sizes = Array.from({ length: levels }, () => new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false }));
  const down = board.look(`uniform sampler2D from; uniform vec2 px; uniform float first; vec3 at(vec2 o) { vec3 c = min(texture2D(from, vUv + o * px).rgb, 24.0); if (first > 0.5) { float l = max(c.r, max(c.g, c.b)), k = max(0.0, l - 0.85); c *= k * k / (k + 0.6) / max(l, 0.0001); } return c; }
void main() { gl_FragColor = vec4(at(vec2(0.0)) * 0.25 + (at(vec2(-1.0, -1.0)) + at(vec2(1.0, -1.0)) + at(vec2(-1.0, 1.0)) + at(vec2(1.0, 1.0))) * 0.125 + (at(vec2(-2.0, 0.0)) + at(vec2(2.0, 0.0)) + at(vec2(0.0, -2.0)) + at(vec2(0.0, 2.0))) * 0.0625, 1.0); }`, { from: { value: null }, px: { value: new Vector2() }, first: { value: 0 } });
  const up = board.look(`uniform sampler2D from, base; uniform vec2 px; void main() { vec3 c = vec3(0.0); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) c += texture2D(from, vUv + vec2(i, j) * px).rgb * (i == 0 ? 2.0 : 1.0) * (j == 0 ? 2.0 : 1.0) / 16.0; gl_FragColor = vec4(texture2D(base, vUv).rgb + c, 1.0); }`, { from: { value: null }, base: { value: null }, px: { value: new Vector2() } });
  const last = board.look(`uniform sampler2D from, light, nook; uniform float amount, exposure, shaded; uniform vec3 dusk; ${head}
// すき間の陰り（lib/stage/nook）。光っている所には、掛けない
vec3 shade(vec3 c) { if (shaded < 0.01) return c; float k = mix(1.0, texture2D(nook, vUv).r, shaded * (1.0 - smoothstep(0.9, 2.4, max(c.r, max(c.g, c.b))))); return c * mix(dusk, vec3(1.0), k); }
void main() { vec3 x = (shade(texture2D(from, vUv).rgb) + texture2D(light, vUv).rgb * amount) * exposure, c = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); c = pow(c, vec3(1.0 / 2.2)); ${grade} gl_FragColor = vec4(c, 1.0); }`, { from: { value: null }, light: { value: null }, amount: { value: 0.1 }, exposure: { value: 1 }, nook: { value: null }, shaded: { value: 0 }, dusk: { value: new Color(0, 0, 0) }, ...own });
  const spare = sizes.slice(0, -1).map(() => new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false }));
  return {
    size(w: number, h: number) { sizes.forEach((one, i) => { const [x, y] = [Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))]; one.setSize(x, y); spare[i]?.setSize(x, y); }); },
    draw(renderer: WebGLRenderer, from: Texture, to: WebGLRenderTarget | null, { amount = 0.10, exposure = 1, nook, shaded = 1, dusk }: { amount?: number; exposure?: number; /** すき間の陰り（lib/stage/nook の texture）と、その強さ・陰りの色 */ nook?: Texture | null; shaded?: number; dusk?: Color } = {}) {
      let source = from; sizes.forEach((one, i) => { down.uniforms.from.value = source; (down.uniforms.px.value as Vector2).set(0.5 / one.width, 0.5 / one.height); down.uniforms.first.value = i ? 0 : 1; board.pass(renderer, down, one); source = one.texture; });
      for (let i = sizes.length - 2; i >= 0; i--) { up.uniforms.from.value = source; up.uniforms.base.value = sizes[i].texture; (up.uniforms.px.value as Vector2).set(1 / sizes[i + 1].width, 1 / sizes[i + 1].height); board.pass(renderer, up, spare[i]); source = spare[i].texture; }
      last.uniforms.from.value = from; last.uniforms.light.value = source; last.uniforms.amount.value = amount; last.uniforms.exposure.value = exposure; last.uniforms.nook.value = nook ?? null; last.uniforms.shaded.value = nook ? shaded : 0; if (dusk) (last.uniforms.dusk.value as Color).copy(dusk); board.pass(renderer, last, to);
    },
    drop() { [...sizes, ...spare].forEach(one => one.dispose()); [down, up, last].forEach(one => one.dispose()); board.drop(); },
  };
}
