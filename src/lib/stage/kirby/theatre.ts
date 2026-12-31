import { Color, DepthTexture, DirectionalLight, HalfFloatType, HemisphereLight, PCFShadowMap, PerspectiveCamera, PointLight, Scene, WebGLRenderer, WebGLRenderTarget } from 'three';
import { glow } from '../glow';
import { nook } from '../nook';
import { studio } from '../studio';
import type { Light } from './hours';
import { SUN } from './looks';

const FOV = 28, LEAN = Math.tan((FOV * Math.PI) / 360);
/** 物の正面の四角（m）。まんなかの x・y、幅、高さ、奥行きの位置 */
export interface Face { x: number; y: number; w: number; h: number; z: number }
/** 画面の上の四角（px） */
export interface Spot { x: number; y: number; w: number; h: number }
/** カメラの置き方：場所と、正面からの距離、地平線の高さ（画面の割合。-1 が下の端） */
export interface View { x: number; y: number; z: number; shift: number }
/** 物の正面が、画面の四角にぴったり重なる、カメラの置き方。横はカメラごと動き、縦は、レンズをずらして、建物の縦の線を、まっすぐに保つ */
export function viewOf(face: Face, spot: Spot, W: number, H: number, horizon = -0.34): View {
  const k = Math.max(face.h / Math.max(8, spot.h), face.w / Math.max(8, spot.w)), half = (k * H) / 2, far = half / LEAN;
  return { x: face.x - (spot.x + spot.w / 2 - W / 2) * k, y: face.y - half * (1 - (2 * (spot.y + spot.h / 2)) / H - horizon), z: face.z + far, shift: horizon };
}
export const between = (a: View, b: View, t: number): View => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, shift: a.shift + (b.shift - a.shift) * t });
/** 舞台：カメラ・日・空の照り返し・仕上げ。場面は 1 つで、カメラが横へ動く */
export async function theatre(canvas: HTMLCanvasElement, small: boolean) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const env = await studio(renderer, '#8ecbf2', [['#fff3d8', 15, [-5.4, 5.6, 4.6], [4.4, 0.1, 4]], ['#ffffff', 2.0, [0, 5.8, -2], [17, 0.1, 9]], ['#74a344', 0.8, [0, -5.8, 0], [19, 0.1, 19]], ['#ffffff', 3.2, [3.6, 3.4, 9], [3.4, 2.6, 0.1]], ['#ffffff', 2.2, [-4.6, 2.2, 9], [1.4, 3.4, 0.1]], ['#dff2ff', 1.6, [-9.4, 1, 0], [0.1, 6, 8]], ['#46707f', 1, [0, -1.0, 9.6], [19, 1.4, 0.1]]]);
  const scene = new Scene(), eye = new PerspectiveCamera(FOV, 1, 0.3, 160), sun = new DirectionalLight('#ffffff', 3), dome = new HemisphereLight('#ffffff', '#888888', 1), /** 街灯の灯り。はじめから場面に入れておき、ふだんは消しておく */ lamp = new PointLight('#ffb866', 0, 9, 1.6); scene.environment = env.texture; scene.environmentIntensity = 0.42; scene.add(sun, sun.target, dome, lamp);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.radius = 3.2; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.022; Object.assign(sun.shadow.camera, { left: -4.6, right: 4.6, top: 4.2, bottom: -3.2, near: 1, far: 26 }); sun.shadow.camera.updateProjectionMatrix();
  const raw = new WebGLRenderTarget(4, 4, { samples: small ? 2 : 4, type: HalfFloatType, ...(small ? {} : { depthTexture: new DepthTexture(4, 4) }) }), pits = small ? null : nook({ reach: 0.30, power: 1.15 }), finish = glow({ levels: 5 }), shade = new Color('#4a3327'); let [W, H, unit] = [1, 1, 1];
  return {
    renderer, scene, eye, sun, dome, lamp, env: env.texture, raw, finish,
    sized(wide: number, high: number, scale: number) { unit = scale; W = Math.max(2, Math.round(wide * scale)); H = Math.max(2, Math.round(high * scale)); renderer.setSize(W, H, false); raw.setSize(W, H); pits?.size(W, H); finish.size(W, H); },
    /** カメラを置く。aspect は、描く四角の、幅 ÷ 高さ */
    look({ x, y, z, shift }: View, aspect: number) { eye.aspect = aspect; eye.updateProjectionMatrix(); eye.projectionMatrix.elements[9] = -shift; eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); eye.position.set(x, y, z); eye.updateMatrixWorld(); },
    /** いまの光にそろえる。日の影は、x のまわりだけに落とす */
    light(now: Light, x: number) { sun.color.copy(now.sun); sun.intensity = now.power; dome.color.copy(now.dome); dome.groundColor.copy(now.floor); dome.intensity = now.fill; scene.environmentIntensity = 0.16 + now.fill * 0.22; sun.target.position.set(x, 1, 0); sun.position.copy(sun.target.position).addScaledVector(SUN, 13); sun.target.updateMatrixWorld(); },
    /** 描き始める前に、描き先をぜんぶ消す */
    wipe() { raw.scissorTest = false; raw.viewport.set(0, 0, W, H); renderer.setRenderTarget(raw); renderer.setClearColor(0x3f9fe6, 1); renderer.clear(); },
    /** いまのカメラで、画布の中の四角（px。なければ、いっぱい）に描く */
    shoot(spot: Spot | null = null) {
      if (spot) { const [x, y, w, h] = [spot.x * unit, H - (spot.y + spot.h) * unit, spot.w * unit, spot.h * unit], [l, b] = [Math.max(0, x), Math.max(0, y)]; raw.viewport.set(x, y, w, h); raw.scissor.set(l, b, Math.max(0, Math.min(W, x + w) - l), Math.max(0, Math.min(H, y + h) - b)); raw.scissorTest = true; } else { raw.viewport.set(0, 0, W, H); raw.scissorTest = false; }
      renderer.setRenderTarget(raw); renderer.render(scene, eye);
    },
    /** 仕上げて、画面へ。物のすき間の陰りは、窓いっぱいに 1 枚だけ描いたときに付ける */
    done(whole: boolean, to: WebGLRenderTarget | null = null) { raw.scissorTest = false; raw.viewport.set(0, 0, W, H); const deep = whole ? pits : null; if (deep) deep.draw(renderer, raw.depthTexture!, eye); finish.draw(renderer, raw.texture, to, { amount: 0.035, exposure: 0.86, nook: deep ? deep.texture : undefined, shaded: 0.85, dusk: shade }); },
    draw(to: WebGLRenderTarget | null = null) { this.wipe(); this.shoot(); this.done(true, to); },
    drop() { raw.dispose(); pits?.drop(); finish.drop(); env.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
export type Theatre = Awaited<ReturnType<typeof theatre>>;
