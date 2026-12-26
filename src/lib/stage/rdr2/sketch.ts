import { BoxGeometry, type BufferGeometry, ConeGeometry, CylinderGeometry, Group, HalfFloatType, LinearFilter, Mesh, OrthographicCamera, PerspectiveCamera, PlaneGeometry, RingGeometry, Scene, ShaderMaterial, type Texture, TorusGeometry, Vector2, WebGLRenderTarget, type WebGLRenderer } from 'three';
import { part, weld } from '../forge';
import type { ProfileTopic } from '../../../content/profile';
import type { gang } from './folk';
import type { stable } from './horse';

type Hands = { herd: Awaited<ReturnType<typeof stable>>; crowd: Awaited<ReturnType<typeof gang>> };
export type Sketch = ProfileTopic | 'portrait';
/** 鉛筆の濃さだけを持つ形。向き・濃さ・奥行きを、1 枚に書き出す */
const lead = (tone?: number) => new ShaderMaterial({ uniforms: { tone: { value: tone ?? 0 }, own: { value: +(tone !== undefined) } }, side: 2,
  vertexShader: 'attribute vec3 color; varying vec3 vN; varying float vZ, vTone; void main() { vN = normalMatrix * normal; vec4 v = modelViewMatrix * vec4(position, 1.0); vZ = -v.z; vTone = dot(pow(max(color, vec3(0.0)), vec3(0.45)), vec3(0.3, 0.6, 0.1)); gl_Position = projectionMatrix * v; }',
  fragmentShader: 'uniform float tone, own; varying vec3 vN; varying float vZ, vTone; void main() { vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0); float l = dot(n, normalize(vec3(-0.45, 0.62, 0.64))); gl_FragColor = vec4(n.xy * 0.5 + 0.5, mix(vTone, tone, own) * (0.42 + 0.58 * smoothstep(-0.05, 0.75, l)), vZ); }' });
/** 書き出した 1 枚を、鉛筆の線に起こす。輪郭は 2 度なぞり、暗い所は、斜めの線で埋める。seed を替えると、描き直した別の 1 枚になる */
const pencil = () => new ShaderMaterial({ transparent: true, depthTest: false, uniforms: { plate: { value: null as Texture | null }, size: { value: new Vector2(1, 1) }, seed: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main() { vUv = position.xy + 0.5; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D plate; uniform vec2 size; uniform float seed; varying vec2 vUv;
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    vec4 at(vec2 p) { return texture2D(plate, p / size); }
    float edge(vec2 p, float r) { vec4 a = at(p + vec2(r, 0)), b = at(p - vec2(r, 0)), c = at(p + vec2(0, r)), d = at(p - vec2(0, r)); float deep = min(a.w, min(b.w, min(c.w, d.w))), far = (abs(a.w - b.w) + abs(c.w - d.w)) / max(0.2, deep), bend = length(a.xy - b.xy) + length(c.xy - d.xy), ton = abs(a.z - b.z) + abs(c.z - d.z); return max(smoothstep(0.07, 0.13, far), max(smoothstep(0.62, 0.95, bend) * 0.85, smoothstep(0.42, 0.60, ton) * 0.8)); }
    void main() {
      vec2 p = vUv * size, w = vec2(noise(p * 0.019 + seed * 7.1), noise(p * 0.019 + 40.0 + seed * 3.7)) - 0.5, z = vec2(noise(p * 0.052 + seed * 9.3), noise(p * 0.052 + 90.0 + seed * 5.1)) - 0.5, q = p + w * 9.0 + z * 3.0, r = p - w * 8.0 - z * 4.0 + vec2(1.5, -1.0);
      float line = max(edge(q, 1.15), edge(r, 0.9) * 0.50) * (0.70 + 0.55 * noise(p * 0.035 + seed)), dark = 1.0 - at(q).z, empty = step(90.0, at(q).w); dark *= 1.0 - empty;
      float s = (p.x * 0.80 + p.y + w.x * 14.0) / 7.5, u = (p.y - p.x * 0.55 + w.y * 14.0) / 7.0, a = abs(fract(s) - 0.5) * 2.0, b = abs(fract(u) - 0.5) * 2.0, n1 = noise(vec2(floor(s) * 3.7, p.y * 0.018 + seed)), n2 = noise(vec2(floor(u) * 5.1, p.x * 0.02 + seed));
      float hatch = smoothstep(1.0 - clamp((dark - 0.30) * 1.10, 0.0, 0.62), 1.15 - clamp((dark - 0.30) * 1.10, 0.0, 0.62), a * (0.80 + 0.35 * n1)) * step(0.30, dark), cross_ = smoothstep(1.0 - clamp((dark - 0.66) * 1.9, 0.0, 0.60), 1.12 - clamp((dark - 0.66) * 1.9, 0.0, 0.60), b * (0.82 + 0.32 * n2)) * step(0.66, dark), k = clamp(max(line, max(hatch * 0.72, cross_ * 0.85)), 0.0, 1.0);
      gl_FragColor = vec4(vec3(0.165, 0.095, 0.075) * k, k);
    }` });

/** 日記の、鉛筆画。模型を 1 度だけ描いて、線に起こし、紙に貼る絵として取っておく。同じ絵を 3 度描き、指している間は、描き直し続けているように見せる */
export async function sketches(renderer: WebGLRenderer, { herd, crowd }: Hands, rest: () => Promise<void>, [W, H] = [660, 540]) {
  const plate = new WebGLRenderTarget(W, H, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, samples: 0 }), ink = pencil(), page = new Scene(), flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new Mesh(new PlaneGeometry(1, 1), ink); sheet.frustumCulled = false; page.add(sheet); ink.uniforms.plate.value = plate.texture; ink.uniforms.size.value.set(W, H);
  const bits = lead(), dress = (coat = 0.34, fur = 1) => ({ coat: lead(coat), fur: lead(fur), hat: lead(0.20), ears: lead(0.46), bits }), put = (scene: Scene | Group, shape: BufferGeometry, tone?: number) => { const one = new Mesh(shape, lead(tone)); scene.add(one); return one; };
  const views: Record<Sketch, () => [Scene, PerspectiveCamera]> = {
    portrait() { const s = new Scene(), c = new PerspectiveCamera(24, W / H, 0.1, 100), one = crowd(dress(), true); one.stand(); one.root.rotation.y = 0.52; one.head.rotation.set(-0.02, -0.16, 0.04); one.chest.rotation.x = 0.03; s.add(one.root); c.position.set(0, 0.80, 3.35); c.lookAt(0.0, 0.79, 0); return [s, c]; },
    intro() {
      const s = new Scene(), c = new PerspectiveCamera(25, W / H, 0.1, 100), one = crowd(dress(), true), nag = herd(lead(0.96), lead(0.22), lead(0.18)); one.stand(); one.root.position.set(-0.72, 0.60, 0.02); one.root.rotation.y = 1.18; one.pose(one.arms[1], 1.62, 0.02, 0.30); one.pose(one.arms[0], 1.38, 0.08, 0.35); one.head.rotation.set(-0.16, 0.05, 0);
      nag.root.position.set(1.42, -0.42, -0.06); nag.root.rotation.y = -Math.PI / 2 + 0.24; nag.crest.rotation.x = 0.36; s.add(one.root, nag.root); c.position.set(0.10, 1.32, 5.0); c.lookAt(0.12, 1.10, 0); return [s, c];
    },
    qa() {
      const s = new Scene(), c = new PerspectiveCamera(24, W / H, 0.1, 100), back = crowd(dress(), true), inside = crowd(dress(), true); back.stand(); back.root.position.set(-0.46, -0.20, 0.95); back.root.rotation.y = Math.PI - 0.62; back.head.rotation.y = 0.15; back.pose(back.arms[0], 1.9, 0.55, 1.1); s.add(back.root);
      inside.stand(); inside.root.position.set(0.52, -0.04, -0.95); inside.root.rotation.y = -0.42; s.add(inside.root); put(s, new RingGeometry(0.60, 6, 48), 1).position.set(0.50, 0.92, -0.30); put(s, part(new TorusGeometry(0.635, 0.050, 10, 48), '#8a6a50', { at: [0.50, 0.92, -0.28] })); put(s, part(new CylinderGeometry(0.02, 0.02, 0.5, 6), '#5a3a28', { at: [0.50, 1.80, -0.28] }));
      put(s, weld([part(new CylinderGeometry(0.075, 0.06, 0.17, 14), '#e8dcc8', { at: [0.92, 0.06, 0.05] }), part(new BoxGeometry(1.7, 0.05, 0.42), '#a08060', { at: [0.55, -0.05, 0.0] }), part(new CylinderGeometry(0.014, 0.014, 0.26, 6), '#604028', { at: [0.95, 0.22, 0.05], turn: [0, 0, -0.35] })])); c.position.set(0.10, 0.82, 4.8); c.lookAt(0.10, 0.80, 0); return [s, c];
    },
    playlog() {
      const s = new Scene(), c = new PerspectiveCamera(24, W / H, 0.1, 100), fan = new Group(); [0, 1, 2, 3, 4].forEach(i => { const card = new Group(), a = (i - 2) * -0.25; put(card, new BoxGeometry(0.62, 0.92, 0.012), 1); put(card, part(new BoxGeometry(0.52, 0.82, 0.004), '#ffffff', { at: [0, 0, 0.0085] }));
        const dots: [number, number][] = [[[0, 0]], [[-0.13, 0.22], [0.13, -0.22]], [[-0.13, 0.25], [0, 0], [0.13, -0.25]], [[-0.13, 0.22], [0.13, 0.22], [-0.13, -0.22], [0.13, -0.22]], [[-0.13, 0.25], [0.13, 0.25], [0, 0], [-0.13, -0.25], [0.13, -0.25]]][i] as [number, number][]; put(card, weld(dots.map(([x, y]) => part(new CylinderGeometry(0.062, 0.062, 0.02, 16), '#0c0707', { at: [x, y, 0.012], turn: [Math.PI / 2, 0, 0] })))); card.position.set(-Math.sin(a) * 1.0, Math.cos(a) * 1.0 - 0.62, i * 0.030); card.rotation.z = a; fan.add(card); });
      fan.position.set(0.05, 0.10, 0); s.add(fan); put(s, weld([part(new CylinderGeometry(0.15, 0.20, 0.75, 16), '#7a6a60', { at: [0.02, -0.80, -0.02], turn: [0.05, 0, 0.06] })])); const paw = new CylinderGeometry(0.105, 0.115, 0.34, 14); put(s, weld([-0.19, -0.02, 0.15].map((x, i) => part(paw, '#ffffff', { at: [x, -0.40 + (i === 1 ? 0.03 : 0), 0.21], turn: [0.45, 0, -x * 0.9] })))); put(s, part(paw, '#ffffff', { at: [0.29, -0.33, 0.24], turn: [0.3, 0, 0.75] })); c.position.set(0, 0.05, 4.7); c.lookAt(0, 0.02, 0); return [s, c];
    },
    skills() {
      const s = new Scene(), c = new PerspectiveCamera(25, W / H, 0.1, 100), rope = weld([0, 1, 2, 3, 4].map(i => part(new TorusGeometry(0.60 + 0.030 * Math.sin(i * 2.2), 0.040, 7, 60), '#c8b090', { at: [-0.62 + 0.045 * Math.cos(i * 1.9), 0.18 + 0.045 * Math.sin(i * 2.7), i * 0.050], turn: [0.06 * Math.sin(i * 3), 0.06 * Math.cos(i * 2), 0] }))); put(s, rope); put(s, part(new CylinderGeometry(0.038, 0.038, 0.95, 8), '#c8b090', { at: [-0.18, -0.62, 0.12], turn: [0, 0, 0.95] }));
      put(s, weld([part(new CylinderGeometry(0.075, 0.088, 0.62, 12), '#4a3024', { at: [0.52, -0.42, 0.10], turn: [0, 0, 0.50], size: [1, 1, 0.7] }), part(new BoxGeometry(0.27, 0.045, 0.09), '#d8d0c4', { at: [0.355, -0.115, 0.10], turn: [0, 0, 0.50] }), part(new ConeGeometry(0.092, 1.02, 4), '#ffffff', { at: [0.095, 0.365, 0.10], turn: [0, 0, 0.50], size: [1, 1, 0.22] })]));
      put(s, weld([part(new CylinderGeometry(0.052, 0.052, 1.10, 6), '#c09a50', { at: [1.10, 0.10, 0.10], turn: [0, 0, -0.22] }), part(new ConeGeometry(0.052, 0.17, 6), '#ffffff', { at: [1.239, 0.72, 0.10], turn: [0, 0, -0.22] }), part(new ConeGeometry(0.018, 0.06, 6), '#0c0707', { at: [1.252, 0.778, 0.10], turn: [0, 0, -0.22] })])); put(s, part(new TorusGeometry(0.29, 0.070, 6, 30, Math.PI * 1.56), '#8a8078', { at: [0.74, 0.62, 0.02], turn: [0, 0, Math.PI * 1.70], size: [1, 1.12, 0.55] })); c.position.set(0.10, 0.02, 4.9); c.lookAt(0.10, 0.02, 0); return [s, c];
    },
  };
  const pictures = {} as Record<Sketch, HTMLCanvasElement[]>; renderer.setSize(W, H, false); renderer.setScissorTest(false);
  for (const name of Object.keys(views) as Sketch[]) {
    const [scene, camera] = views[name](); pictures[name] = [];
    for (let i = 0; i < 3; i++) { ink.uniforms.seed.value = i * 1.7 + name.length; renderer.setRenderTarget(plate); renderer.setViewport(0, 0, W, H); renderer.setClearColor('#ffffff', 99); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.setViewport(0, 0, W, H); renderer.setClearColor('#000000', 0); renderer.clear(); renderer.render(page, flat); const copy = Object.assign(document.createElement('canvas'), { width: W, height: H }); copy.getContext('2d')!.drawImage(renderer.domElement, 0, 0); pictures[name].push(copy); }
    await rest();
  }
  plate.dispose();
  return pictures;
}
