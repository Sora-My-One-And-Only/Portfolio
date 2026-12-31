import { Color, DepthTexture, DirectionalLight, Fog, Group, HalfFloatType, HemisphereLight, type Material, type Object3D, PCFShadowMap, PerspectiveCamera, PointLight, Scene, type ShaderMaterial, Texture, WebGLRenderer, WebGLRenderTarget } from 'three';
import { LOOK, type Look, R, skyline } from '../../forest/view';
import { rest } from '../../rest';
import { glow } from '../glow';
import { nook } from '../nook';
import { studio } from '../studio';
import type { Light } from './days';

/** 画布の中の四角（px） */
export interface Spot { x: number; y: number; w: number; h: number }
/** 舞台：動かないカメラと、回る筒（roll）・日・灯り・仕上げ */
export async function theatre(canvas: HTMLCanvasElement, small: boolean) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const env = await studio(renderer, '#a9cfe8', [['#fff3dc', 14, [4.4, 5.6, 3.6], [4.4, 0.1, 4]], ['#ffffff', 1.9, [0, 5.8, -2], [17, 0.1, 9]], ['#8aa85a', 0.7, [0, -5.8, 0], [19, 0.1, 19]], ['#ffffff', 2.6, [-3.6, 3.4, 9], [3.4, 2.6, 0.1]], ['#ffffff', 1.8, [4.6, 2.2, 9], [1.4, 3.4, 0.1]], ['#dff2ff', 1.4, [9.4, 1, 0], [0.1, 6, 8]]]);
  const scene = new Scene(), roll = new Group(), eye = new PerspectiveCamera(LOOK.fov, 1, 0.8, 120), sun = new DirectionalLight('#ffffff', 3), dome = new HemisphereLight('#ffffff', '#888888', 1), /** 灯り（たき火・窓・舞台）。はじめから入れておき、昼は消しておく */ lamps = [0, 1].map(() => new PointLight('#ffb35c', 0, 9, 1.7)), fog = new Fog('#ffffff', 24, 118);
  roll.position.y = -R; scene.environment = env.texture; scene.fog = fog; scene.add(roll, sun, sun.target, dome, ...lamps);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.radius = 2.6; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.target.position.set(0, -2.2, -6.5); Object.assign(sun.shadow.camera, { left: -15.5, right: 15.5, top: 13.5, bottom: -13.5, near: 2, far: 60 }); sun.shadow.camera.updateProjectionMatrix();
  const raw = new WebGLRenderTarget(4, 4, { samples: small ? 2 : 4, type: HalfFloatType, ...(small ? {} : { depthTexture: new DepthTexture(4, 4) }) }), pits = small ? null : nook({ reach: 0.42, power: 1.1 }), finish = glow({ levels: 5 }), shade = new Color('#4d3a4a'); let [W, H, unit, look] = [1, 1, 1, LOOK];
  return {
    renderer, scene, roll, eye, sun, dome, lamps, env: env.texture, raw, finish, get look() { return look; },
    sized(wide: number, high: number, scale: number) { unit = scale; W = Math.max(2, Math.round(wide * scale)); H = Math.max(2, Math.round(high * scale)); renderer.setSize(W, H, false); raw.setSize(W, H); pits?.size(W, H); finish.size(W, H); },
    /** カメラを置く。aspect は、描く四角の、幅 ÷ 高さ。地平線の高さ（-1〜1）を返す */
    aim(to: Look, aspect: number) { look = to; eye.fov = to.fov; eye.aspect = aspect; eye.updateProjectionMatrix(); eye.position.set(to.side ?? 0, to.high, to.back); eye.rotation.set((-to.tilt * Math.PI) / 180, 0, 0); eye.updateMatrixWorld(); return skyline(to).line; },
    /** いまの光にそろえる */
    light(now: Light) { sun.color.copy(now.sun); sun.intensity = now.power; dome.color.copy(now.dome); dome.groundColor.copy(now.floor); dome.intensity = now.fill; scene.environmentIntensity = 0.05 + 0.11 * now.power * (now.stars > 0.3 ? 0.4 : 1); fog.color.copy(now.haze); sun.position.copy(sun.target.position).addScaledVector(now.way, 30); sun.target.updateMatrixWorld(); },
    wipe() { raw.scissorTest = false; raw.viewport.set(0, 0, W, H); renderer.setRenderTarget(raw); renderer.setClearColor(0x7bcdfa, 1); renderer.clear(); },
    /** いまのカメラで、画布の中の四角（px。なければ、いっぱい）に描く。cut は、そのうちの、見せる所 */
    shoot(spot: Spot | null = null, cut: Spot | null = spot) {
      if (spot && cut) { const flip = (one: Spot) => [one.x * unit, H - (one.y + one.h) * unit, one.w * unit, one.h * unit], [x, y, w, h] = flip(cut), [l, b] = [Math.max(0, x), Math.max(0, y)]; raw.viewport.set(...(flip(spot) as [number, number, number, number])); raw.scissor.set(l, b, Math.max(0, Math.min(W, x + w) - l), Math.max(0, Math.min(H, y + h) - b)); raw.scissorTest = true; } else { raw.viewport.set(0, 0, W, H); raw.scissorTest = false; }
      renderer.setRenderTarget(raw); renderer.render(scene, eye);
    },
    /** 仕上げて、画面へ。物のすき間の陰りは、窓いっぱいに 1 枚だけ描いたときに付ける */
    done(whole: boolean, night: number, to: WebGLRenderTarget | null = null) { raw.scissorTest = false; raw.viewport.set(0, 0, W, H); const deep = whole ? pits : null; if (deep) deep.draw(renderer, raw.depthTexture!, eye); finish.draw(renderer, raw.texture, to, { amount: 0.04 + 0.05 * night, exposure: 1, nook: deep ? deep.texture : undefined, shaded: 0.62, dusk: shade }); },
    drop() { raw.dispose(); pits?.drop(); finish.drop(); env.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
export type Theatre = Awaited<ReturnType<typeof theatre>>;
/** 物に着せた絵を、1 枚ずつ、先に GPU へ送っておく（はじめて描くときに、まとめて送ると、0.2 秒ほど止まる） */
export async function send(renderer: WebGLRenderer, scene: Scene) {
  const all = new Set<Texture>(); scene.traverse((one: Object3D & { material?: Material | Material[] }) => { for (const look of [one.material ?? []].flat()) for (const { value } of Object.values((look as ShaderMaterial).uniforms ?? {})) if (value instanceof Texture && value.image && !value.isRenderTargetTexture) all.add(value); });
  for (const one of all) { renderer.initTexture(one); await rest(); }
}
