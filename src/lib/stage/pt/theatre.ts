import { DepthTexture, HalfFloatType, LessEqualCompare, LinearFilter, type Material, MeshBasicMaterial, type Object3D, PerspectiveCamera, Scene, type ShaderMaterial, Texture, Vector3, WebGLRenderer, WebGLRenderTarget } from 'three';
import { rest } from '../../rest';
import { glow } from '../glow';
import { LIT } from './look';

/** 画布の中の四角（px） */
export interface Spot { x: number; y: number; w: number; h: number }
/** 舞台：1 つの廊下を、カメラと明かりを替えて、続けて 2 度描けるようにする（開いた戸の先に、次の廊下が見える） */
export async function theatre(canvas: HTMLCanvasElement, small: boolean) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.autoClear = false;
  const scene = new Scene(), eye = new PerspectiveCamera(40, 1, 0.05, 60), raw = new WebGLRenderTarget(4, 4, { samples: small ? 2 : 4, type: HalfFloatType }), finish = glow({ levels: 6 }), flat = new MeshBasicMaterial(); let [W, H, unit] = [1, 1, 1];
  /** 吊り灯りの影：真上から見おろした、奥行きの絵 */
  const dark = [0, 1].map(() => { const to = new WebGLRenderTarget(1024, 1024, { depthTexture: new DepthTexture(1024, 1024) }), map = to.depthTexture!; map.compareFunction = LessEqualCompare; map.minFilter = map.magFilter = LinearFilter; const from = new PerspectiveCamera(112, 1, 0.16, 6); from.layers.set(1); return { to, from }; }); LIT.tDark1.value = dark[0].to.depthTexture; LIT.tDark2.value = dark[1].to.depthTexture; const aim = new Vector3();
  return {
    renderer, scene, eye, raw, finish,
    sized(wide: number, high: number, scale: number) { unit = scale; W = Math.max(2, Math.round(wide * scale)); H = Math.max(2, Math.round(high * scale)); renderer.setSize(W, H, false); raw.setSize(W, H); finish.size(W, H); },
    /** 影の絵を描き直す。灯りが揺れているか、物が動いたときだけ */
    shade(which: 0 | 1) {
      const { to, from } = dark[which], at = LIT[which ? 'uBulb2' : 'uBulb1'].value, axis = LIT[which ? 'uAxis2' : 'uAxis1'].value; from.position.copy(at); from.up.set(0, 0, -1); from.lookAt(aim.copy(at).add(axis)); from.updateMatrixWorld(); LIT[which ? 'uDark2' : 'uDark1'].value.multiplyMatrices(from.projectionMatrix, from.matrixWorldInverse);
      scene.overrideMaterial = flat; renderer.setRenderTarget(to); renderer.clear(); renderer.render(scene, from); scene.overrideMaterial = null;
    },
    wipe() { raw.scissorTest = false; raw.viewport.set(0, 0, W, H); renderer.setRenderTarget(raw); renderer.setClearColor(0x000000, 1); renderer.clear(); },
    /** いまのカメラで描く。spot は、画布の中の四角（px。なければ、いっぱい）、cut は、そのうちの、見せる所 */
    shoot(camera = eye, spot: Spot | null = null, cut: Spot | null = spot) {
      if (spot && cut) { const flip = (one: Spot) => [one.x * unit, H - (one.y + one.h) * unit, one.w * unit, one.h * unit], [x, y, w, h] = flip(cut), [l, b] = [Math.max(0, x), Math.max(0, y)]; raw.viewport.set(...(flip(spot) as [number, number, number, number])); raw.scissor.set(l, b, Math.max(0, Math.min(W, x + w) - l), Math.max(0, Math.min(H, y + h) - b)); raw.scissorTest = true; } else { raw.viewport.set(0, 0, W, H); raw.scissorTest = false; }
      renderer.setRenderTarget(raw); renderer.render(scene, camera);
    },
    done(exposure = 1, amount = 0.07, to: WebGLRenderTarget | null = null) { raw.scissorTest = false; raw.viewport.set(0, 0, W, H); finish.draw(renderer, raw.texture, to, { amount, exposure }); },
    drop() { dark.forEach(one => { one.to.depthTexture?.dispose(); one.to.dispose(); }); flat.dispose(); raw.dispose(); finish.drop(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
export type Theatre = Awaited<ReturnType<typeof theatre>>;
/** 物に着せた絵を、1 枚ずつ、先に GPU へ送っておく（はじめて描くときに、まとめて送ると、画面が止まる） */
export async function send(renderer: WebGLRenderer, scene: Scene) {
  const all = new Set<Texture>(); scene.traverse((one: Object3D & { material?: Material | Material[] }) => { for (const look of [one.material ?? []].flat()) for (const { value } of Object.values((look as ShaderMaterial).uniforms ?? {})) if (value instanceof Texture && value.image && !value.isRenderTargetTexture && !(value as DepthTexture).isDepthTexture) all.add(value); });
  for (const one of all) { renderer.initTexture(one); await rest(); }
}
