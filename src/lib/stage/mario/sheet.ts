import { type Camera, CustomBlending, DepthTexture, DirectionalLight, DoubleSide, HalfFloatType, HemisphereLight, LinearFilter, type Material, MaxEquation, Mesh, NoBlending, type Object3D, OneFactor, PCFShadowMap, PerspectiveCamera, Scene, ShaderMaterial, Vector2, WebGLRenderTarget, WebGLRenderer } from 'three';
import { screen } from '../glow';
import { nook } from '../nook';
import { studio } from '../studio';
import type { Press } from './ink';

const FOV = 24, /** 日の来る向き（左上の手前） */ SUN = [-0.62, 0.86, 0.95] as const;
/** 紙に落ちる影の、高さ 1 あたりのずれ */
const SLANT = [-SUN[0] / SUN[2] * 0.72, -SUN[1] / SUN[2] * 0.72];
/**
 * 紙の上の撮影台。ページの上に重ねる、透けた 1 枚の画布に、紙の面（z = 0）から起き上がった物と、その影を描く。
 * 1 は、およそ手のひらの幅（unit 画素）。窓の真ん中が原点で、カメラは、紙をまっすぐ見下ろす
 */
export async function sheet(canvas: HTMLCanvasElement, small: boolean) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = !small; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = true;
  const env = await studio(renderer, '#6d6459', [['#fff3dc', 13, [-5, 5.6, 5], [6, 0.1, 5]], ['#fff8ea', 1.5, [0, -5.8, 2], [14, 0.1, 9]], ['#2a2622', 1, [0, -1.2, -9.6], [18, 2.2, 0.1]], ['#9fd4ff', 2.6, [9.4, 2, 1], [0.1, 5, 7]], ['#ffd6a0', 2.2, [-9.4, 0, -1], [0.1, 6, 5]], ['#ffffff', 5, [3, 4.5, 8], [1.2, 3.4, 0.1]]]);
  const scene = new Scene(), eye = new PerspectiveCamera(FOV, 1, 1, 60), sun = new DirectionalLight('#fff0d8', 3.1), sky = new HemisphereLight('#dfeaff', '#b07c4c', 0.55); scene.environment = env.texture; scene.environmentIntensity = 0.34; scene.add(sun, sun.target, sky);
  sun.castShadow = !small; sun.shadow.mapSize.setScalar(2048); sun.shadow.radius = 2.4; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.018;
  const raw = new WebGLRenderTarget(4, 4, { samples: small ? 2 : 4, type: HalfFloatType, ...(small ? {} : { depthTexture: new DepthTexture(4, 4) }) }), soft = { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false } as const, casts = [0, 1, 2].map(() => new WebGLRenderTarget(4, 4, soft)), pits = small ? null : nook({ reach: 0.16, power: 1.1 }), board = screen();
  // 影：立っている物を、日の向きへ倒して、紙の上に平たく写す。赤に濃さ、緑に、紙からの高さ
  const cast = new ShaderMaterial({ side: DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: CustomBlending, blendEquation: MaxEquation, blendSrc: OneFactor, blendDst: OneFactor, uniforms: { rise: { value: 1 }, slant: { value: new Vector2(...SLANT) } }, vertexShader: `uniform float rise; uniform vec2 slant; varying float vTall; void main() { vec4 p = vec4(position, 1.0);
#ifdef USE_INSTANCING
p = instanceMatrix * p;
#endif
p = modelMatrix * p; vTall = max(0.0, p.z * rise); gl_Position = projectionMatrix * viewMatrix * vec4(p.xy + slant * vTall, 0.0, 1.0); }`, fragmentShader: 'varying float vTall; void main() { gl_FragColor = vec4(smoothstep(0.01, 0.12, vTall), vTall, 0.0, 1.0); }' });
  const blur = board.look('uniform sampler2D from; uniform vec2 px; void main() { vec4 c = vec4(0.0); float sum = 0.0; for (int i = -5; i <= 5; i++) { float k = exp(-float(i * i) / 9.0); c += texture2D(from, vUv + px * float(i)) * k; sum += k; } gl_FragColor = c / sum; }', { from: { value: null }, px: { value: new Vector2() } });
  const last = board.look(`uniform sampler2D from, near, far, pits; uniform float deep, dark; uniform vec2 hole[4]; float side(vec2 a, vec2 b) { vec2 d = b - a; return (d.x * (vUv.y - a.y) - d.y * (vUv.x - a.x)) / max(length(d), 1e-5); } void main() { vec4 t = texture2D(from, vUv); float a = min(1.0, t.a); vec3 x = a > 0.002 ? min(t.rgb / a, vec3(12.0)) : vec3(0.0); if (deep > 0.5) x *= mix(vec3(0.34, 0.22, 0.20), vec3(1.0), texture2D(pits, vUv).r); vec3 c = pow(clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0), vec3(1.0 / 2.2));
  vec2 n = texture2D(near, vUv).rg, w = texture2D(far, vUv).rg; float high = w.g / max(w.r, 0.05), s = mix(n.r * 0.46, w.r * 0.34, smoothstep(0.10, 0.85, high)) * dark * (1.0 - a) * (1.0 - smoothstep(-0.004, 0.0, min(min(side(hole[3], hole[2]), side(hole[2], hole[1])), min(side(hole[1], hole[0]), side(hole[0], hole[3]))))); gl_FragColor = vec4(c * a + vec3(0.13, 0.07, 0.10) * s, a + s); }`, { from: { value: null }, near: { value: null }, far: { value: null }, pits: { value: null }, deep: { value: small ? 0 : 1 }, dark: { value: 1 }, hole: { value: [0, 1, 2, 3].map(() => new Vector2(-9, -9)) } });
  last.blending = NoBlending; let [W, H, far] = [1, 1, 10];
  return {
    renderer, scene, eye, sun, env: env.texture, raw, /** いまの、1 あたりの画素 */ unit: 220,
    /** 物を、影の仲間に入れる。起き上がっていないあいだは、影も落とさない */
    cast(root: Object3D, press: Press) { root.traverse(one => { if (!(one instanceof Mesh) || !one.castShadow) return; one.layers.enable(1); one.castShadow = !small; one.receiveShadow = !small; one.onBeforeRender = (_r, _s, _c: Camera, _g, material: Material) => { if (material === cast) { cast.uniforms.rise.value = Math.max(0, press.rise.value); cast.uniformsNeedUpdate = true; } }; }); },
    /** 影を落とさない四角（左上・右上・右下・左下。窓の割合で、下が 0）。広告箱の口の中の絵を、暗くしないため */
    hole(at: [number, number][] | null) { (last.uniforms.hole.value as Vector2[]).forEach((one, i) => { if (at) one.set(...at[i]); else one.set(-9, -9); }); },
    /** w・h は、CSS の画素。scale は、描く細かさ */
    size(w: number, h: number, scale: number, unit: number) {
      this.unit = unit; W = Math.max(2, Math.round(w * scale)); H = Math.max(2, Math.round(h * scale)); renderer.setSize(W, H, false); raw.setSize(W, H); casts.forEach(one => one.setSize(Math.ceil(W / 3), Math.ceil(H / 3))); pits?.size(W, H);
      const high = h / unit; far = high / 2 / Math.tan(FOV * Math.PI / 360); eye.aspect = w / h; eye.near = Math.max(0.5, far - 6); eye.far = far + 3; eye.position.set(0, 0, far); eye.updateProjectionMatrix(); eye.updateMatrixWorld();
      const half = Math.max(high, w / unit) / 2 + 1.2, box = sun.shadow.camera; Object.assign(box, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 26 }); box.updateProjectionMatrix(); sun.position.set(SUN[0] * 8, SUN[1] * 8, SUN[2] * 8);
    },
    draw(dark = 1) {
      eye.layers.set(1); scene.overrideMaterial = cast; const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(casts[0]); renderer.clear(); renderer.render(scene, eye); scene.overrideMaterial = null; renderer.shadowMap.autoUpdate = auto; eye.layers.enableAll();
      const px = blur.uniforms.px.value as Vector2, go = (from: WebGLRenderTarget, to: WebGLRenderTarget, x: number, y: number) => { blur.uniforms.from.value = from.texture; px.set(x / to.width, y / to.height); board.pass(renderer, blur, to); }, k = W / 1430;
      go(casts[0], casts[2], 0.42 * k, 0); go(casts[2], casts[1], 0, 0.42 * k); go(casts[1], casts[2], 2.3 * k, 0); go(casts[2], casts[0], 0, 2.3 * k);
      renderer.setRenderTarget(raw); renderer.clear(); renderer.render(scene, eye); if (pits) { pits.draw(renderer, raw.depthTexture!, eye); last.uniforms.pits.value = pits.texture; }
      last.uniforms.from.value = raw.texture; last.uniforms.near.value = casts[1].texture; last.uniforms.far.value = casts[0].texture; last.uniforms.dark.value = dark; renderer.setRenderTarget(null); renderer.clear(); board.pass(renderer, last, null);
    },
    drop() { scene.traverse(one => { if (one instanceof Mesh) one.geometry.dispose(); }); [raw, ...casts].forEach(one => one.dispose()); [cast, blur, last].forEach(one => one.dispose()); pits?.drop(); env.dispose(); board.drop(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
export type Sheet = Awaited<ReturnType<typeof sheet>>;
