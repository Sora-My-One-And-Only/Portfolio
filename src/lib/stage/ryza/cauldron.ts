import { SceneTextureLoader } from '../scene-textures';
import { DoubleSide, Group, InstancedMesh, LinearFilter, Matrix4, Mesh, NoColorSpace, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, SphereGeometry, Texture } from 'three';
import { clamp, dice, mix, ramp } from '../maths';
import { raw } from '../raw';
import type { View } from '../views';
import { INGREDIENTS } from './gear';
import { type Air, air, BRUSH, DAY, drawn } from './gouache';
import { brew } from './meadow';
import { pot, ring } from './things';

/** 調合の画面の光：深い青緑の水の中 */
const LIGHT = { ...DAY, warm: '#fff2cc', cool: '#5a86b4', mid: '#4fd0c4', mist: '#0c5a58', line: '#062a3c' };
/** 作品ごとの、釜の色（濃い・薄い） */
export const BREWS: [string, string][] = [['#2467c8', '#a9e2ff'], ['#c0532f', '#ffd9a0'], ['#c98a1c', '#ffeaa0'], ['#2c8f5c', '#c9f2ae'], ['#6a4bbd', '#e4c8ff']];

/** うしろの水：上から、光の帯が差しこむ */
export function deep(sky: Air) {
  const m = new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...sky, hub: { value: [0.3, 0.1] }, tone: { value: raw('#8fe9e2') } }, vertexShader: 'void main() { gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }', fragmentShader: `uniform vec4 pane; uniform vec2 hub; uniform vec3 tone; uniform float time; ${BRUSH}
    void main() {
      vec2 q = (gl_FragCoord.xy - pane.xy) / pane.zw, p = q * vec2(pane.z / pane.w, 1.0); float b = n3(vec3(p * vec2(1.6, 5.0), time * 0.03)) - 0.5;
      vec3 c = mix(vec3(0.020, 0.170, 0.205), vec3(0.055, 0.405, 0.400), smoothstep(-0.05, 1.05, q.y + b * 0.16));
      // 光の帯：左上から、扇のように開く
      vec2 d = p - vec2(0.30, 1.55); float a = atan(d.x, -d.y), ray = n3(vec3(a * 9.0, time * 0.05, 1.0)) * 0.6 + n3(vec3(a * 23.0, time * 0.08, 4.0)) * 0.4, soft = 1.0 - smoothstep(0.35, 1.45, length(d)); ray = smoothstep(0.50, 0.56, ray + b * 0.10) * 0.55 + smoothstep(0.62, 0.68, ray + b * 0.10) * 0.45; c += vec3(0.10, 0.26, 0.23) * ray * soft * (1.0 - 0.72 * smoothstep(0.50, 0.70, q.x)) * (pane.z > pane.w ? 1.0 : 0.30);
      // 釜の明かり。縦長の版面では、文章のうしろまで明るくしない
      vec2 g = (q - hub) * pane.zw / min(pane.w, pane.z * 0.62); c += tone * 0.34 * exp(-dot(g, g) * 7.0); gl_FragColor = vec4(c, 1.0);
    }` });
  const one = new Mesh(new PlaneGeometry(1, 1), m); one.frustumCulled = false; const scene = new Scene(); scene.add(one); return { scene, camera: new PerspectiveCamera(), m };
}

/** 画面の下から、口だけをのぞかせた大きな釜 */
export function mouth(sky: Air) {
  const scene = new Scene(), camera = new PerspectiveCamera(6, 3, 1, 12), kettle = drawn(pot(), sky, { grain: 4.4, rag: 0.26, thick: 0.0010 }), soup = brew(sky), drops = new InstancedMesh(new SphereGeometry(1, 10, 7), new ShaderMaterial({ uniforms: { tone: { value: raw('#8fe9e2') } }, vertexShader: 'varying float vUp; void main() { vUp = normal.y * 0.5 - normal.x * 0.4; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 tone; varying float vUp; void main() { gl_FragColor = vec4(vUp > 0.32 ? vec3(1.0) : tone * (vUp > -0.15 ? 1.0 : 0.72), 1.0); }' }), 16), m = new Matrix4(), tilt = 0.30;
  soup.position.y = 0.80; soup.scale.setScalar(1.0); drops.frustumCulled = false; scene.add(kettle, soup, drops); let [spin, burst] = [0, 9];
  camera.position.set(0, 0.84 + Math.sin(tilt) * 6, Math.cos(tilt) * 6);
  return {
    scene, camera, soup, splash: () => { burst = 0; },
    /** 口の真ん中と、半分の幅（画面の px） */
    lip: (view: View) => ({ x: view.x + view.w / 2, y: view.y + view.h * 0.44, r: view.w * 0.353 }),
    tick(view: View, dt: number, stir: number, tones: [Parameters<typeof raw>[0], Parameters<typeof raw>[0]], first: boolean) {
      const high = 1.56 / (view.w / view.h); camera.fov = 2 * Math.atan(high / 2 / 6) * 180 / Math.PI; camera.lookAt(0, 0.80 - high * 0.06, 0); camera.updateProjectionMatrix(); burst += dt; spin -= dt * (0.7 + stir * 5.5); soup.tone.spin.value = spin; soup.tone.wake.value += (stir * 0.5 - soup.tone.wake.value) * Math.min(1, dt * 5);
      const k = first ? 1 : 1 - Math.exp(-dt * 5); soup.tone.deep.value.lerp(raw(tones[0]), k); soup.tone.pale.value.lerp(raw(tones[1]), k); ((drops.material as ShaderMaterial).uniforms.tone.value as { copy(c: unknown): void }).copy(soup.tone.pale.value); drops.visible = burst < 1.1;
      if (drops.visible) { for (let i = 0; i < 16; i++) { const a = dice(i, 1) * Math.PI * 2, go = 0.35 + dice(i, 2) * 0.55, y = 0.82 + (1.0 + dice(i, 3) * 0.9) * burst - 2.4 * burst * burst, r = y > 0.78 ? 0.012 + 0.020 * dice(i, 4) : 0; drops.setMatrixAt(i, m.makeScale(r, r * 1.2, r).setPosition(Math.cos(a) * (0.10 + go * burst), y, Math.sin(a) * (0.10 + go * burst) * 0.7)); } drops.instanceMatrix.needsUpdate = true; }
    },
  };
}

/** 材料をひとつずつ入れた、ガラスの玉。current：いま釜に入っているもの（玉の中は空になる） */
export function orbs(sky: Air) {
  const glass = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { on: { value: 0 }, full: { value: 0 }, low: { value: raw('#0f7f94') }, tone: { value: raw('#8fe9e2') } }, vertexShader: 'varying vec3 vN; void main() { vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float on, full; uniform vec3 low, tone; varying vec3 vN; void main() { float f = 1.0 - vN.z; vec3 c = mix(vec3(0.30, 0.78, 0.76), vec3(0.86, 0.98, 0.94), smoothstep(0.52, 0.58, f)); float a = 0.10 + 0.10 * on + 0.55 * smoothstep(0.52, 0.58, f) * (0.55 + 0.45 * on); float h = dot(normalize(vec3(-0.55, 0.62, 0.56)), vN), g = dot(normalize(vec3(0.52, -0.60, 0.60)), vN); a = max(a, 0.92 * smoothstep(0.955, 0.965, h)); a = max(a, 0.42 * smoothstep(0.90, 0.91, g) * (1.0 - smoothstep(0.945, 0.955, dot(normalize(vec3(0.42, -0.50, 0.75)), vN)))); c = mix(c, vN.y > 0.10 + 0.12 * vN.x ? tone : low, full * 0.9); a = mix(a, 0.94, full); if (h > 0.955 || g > 0.90) c = mix(c, vec3(1.0), h > 0.955 ? 1.0 : 0.6); gl_FragColor = vec4(c, a); }' }), ball = new SphereGeometry(0.60, 40, 28), hoop = ring([0, 0, 0], 0.635, 0.024, '#dba642', [0, 0, 0]);
  return INGREDIENTS.map((make, i) => {
    const scene = new Scene(), bare = new Scene(), camera = new PerspectiveCamera(24, 1, 0.5, 9), item = drawn(make(), sky, { grain: 6, rag: 0.18, thick: 0.0016 }), twin = item.clone(), skin = glass.clone(), all = new Group(); all.add(item); scene.add(all, new Mesh(ball, skin), drawn(hoop, sky, { grain: 8, rag: 0.16, thick: 0.0010 })); bare.add(twin); camera.position.set(0, 0, 3.45); let on = 0;
    return { scene, bare, camera, sky, tick(time: number, dt: number, goal: boolean, inside: number, [low, pale]: [string, string]) { on += (+goal - on) * (dt ? 1 - Math.exp(-dt * 8) : 1); skin.uniforms.on.value = on; skin.uniforms.full.value = inside; (skin.uniforms.low.value as { copy(c: unknown): void }).copy(raw(low)); (skin.uniforms.tone.value as { copy(c: unknown): void }).copy(raw(pale)); for (const one of [all, twin]) { one.rotation.set(0.10 * Math.sin(time * 0.6 + i), time * 0.35 + i + on * 0.6, 0.06 * Math.sin(time * 0.8 + i * 2)); one.position.y = 0.022 * Math.sin(time * 1.1 + i * 1.3); } all.scale.setScalar(Math.max(0.001, 1 - inside)); all.visible = inside < 0.98; } };
  });
}

/** 作品の絵が、ねじれながら釜へ吸いこまれ、ねじれながら出てくる。k = 0 で、画面の部品の絵とぴったり重なる */
export function swallow(pictures: string[], upload: (one: Texture) => void) {
  const loader = new SceneTextureLoader();
  const load = (src: string, ready: (one: Texture) => void) => {
    if (typeof document !== 'undefined') return loader.load(src, ready);
    const one = new Texture();
    void fetch(src).then(response => response.blob())
      .then(blob => createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none' }))
      .then(image => { one.image = image; one.needsUpdate = true; ready(one); })
      .catch(error => console.warn('No artwork', error));
    return one;
  };
  const maps: (Texture | null)[] = pictures.map(() => null), done = new Set<number>(), get = (i: number) => (maps[i] ??= Object.assign(load(pictures[i], one => { upload(one); done.add(i); }), { colorSpace: NoColorSpace, minFilter: LinearFilter, generateMipmaps: false })), scene = new Scene();
  const m = new ShaderMaterial({ side: DoubleSide, uniforms: { rect: { value: [0, 0, 1, 1] }, mouth: { value: [0, 0, 1] }, k: { value: 0 }, map: { value: null }, mat: { value: 0 }, glow: { value: raw('#8fe9e2') } }, vertexShader: `uniform vec4 rect; uniform vec3 mouth; uniform float k; varying vec2 vUv; varying float vTurn, vNear;
    void main() {
      vUv = uv; float s = clamp(k * 1.86 - uv.y * 0.86, 0.0, 1.0), e = s * s * (3.0 - 2.0 * s), a = 6.2831853 * 1.25 * s * s; vec2 c = rect.xy + rect.zw * 0.5;
      float wide = mix(rect.z * 0.5, mouth.z * 0.34, smoothstep(0.0, 0.66, s)) * (1.0 - 0.7 * smoothstep(0.8, 1.0, s)), side = (uv.x - 0.5) * 2.0 * wide, z = sin(a) * side, x = mix(c.x, mouth.x, e) + cos(a) * side * (1.0 + z / 2200.0), y = mix(rect.y + rect.w * (1.0 - uv.y), mouth.y, s * s * (1.6 - 0.6 * s)) + z * 0.14 * (1.0 - s);
      vTurn = cos(a); vNear = s; gl_Position = projectionMatrix * vec4(x, y, clamp(z * 0.0006, -0.9, 0.9), 1.0);
    }`, fragmentShader: `uniform sampler2D map; uniform vec4 rect; uniform vec3 glow; uniform float mat; varying vec2 vUv; varying float vTurn, vNear;
    void main() {
      if (vNear > 0.985) discard; vec2 px = vUv * rect.zw, d = min(px, rect.zw - px); float edge = min(d.x, d.y); vec3 c = texture2D(map, (px - mat) / (rect.zw - mat * 2.0)).rgb;
      if (edge < mat) c = edge > mat - 1.6 ? vec3(0.78, 0.58, 0.24) : vec3(1.0, 0.973, 0.90); if (vTurn < 0.0) c = mix(c, vec3(0.13, 0.17, 0.42), 0.62);
      c *= mix(1.0, 0.60 + 0.44 * abs(vTurn), smoothstep(0.0, 0.10, vNear)); gl_FragColor = vec4(mix(c, glow, smoothstep(0.62, 0.98, vNear) * 0.85), 1.0);
    }` }), one = new Mesh(new PlaneGeometry(1, 1, 26, 44), m); one.frustumCulled = false; scene.add(one);
  return { scene, warm: (i: number) => { get(i); }, ready: (i: number) => { get(i); return done.has(i); }, drop: () => { maps.forEach(one => one?.dispose()); }, set(i: number, view: View, lip: { x: number; y: number; r: number }, k: number, mat: number, glow: unknown) { const u = m.uniforms; u.map.value = get(i); u.rect.value = [view.x, view.y, view.w, view.h]; u.mouth.value = [lip.x, lip.y, lip.r]; u.k.value = k; u.mat.value = mat; (u.glow.value as { copy(c: unknown): void }).copy(glow); } };
}
export const orbLight = () => air(LIGHT, [50, 90]);
export const arc = (a: { x: number; y: number }, b: { x: number; y: number }, t: number, lift: number) => { const k = clamp(t); return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k * k) - Math.sin(k * Math.PI) * lift * (1 - 0.3 * ramp(0.5, 1, k)) }; };
