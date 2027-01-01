import { MathUtils, Vector3, type PerspectiveCamera } from 'three';
import type { Moment } from '../scene/runner';
import type { Mood } from './stage';
import type { road } from './road';

/** 撮影の計算は共通。小さな画面のカメラは横長の版面に沿って走らないので、DOM を読まずに済む。 */
export function framing(camera: PerspectiveCamera, light: boolean, fixed = false) {
  const [eye, aim, side] = [new Vector3(), new Vector3(), new Vector3()];
  return (mood: Mood & { follow: ReturnType<typeof road> }, now: Moment, seconds: number, width: number, height: number, wide = false) => {
    const { ride, follow, steer, sway = 0.35 } = mood;
    const portrait = wide ? 0 : 1 - MathUtils.smoothstep(camera.aspect, 0.8, 1.45);
    let { fov, tall, shift, steady } = follow(now.chapter, eye, aim, wide);
    const box = ride && !light && document.getElementById(ride.section);
    const walk = box ? box.offsetHeight - innerHeight : 0;
    const riding = box && walk > innerHeight * 0.5;
    if (riding) { fov = ride!.go(MathUtils.clamp(-box.getBoundingClientRect().top / walk, 0, 1), camera.aspect, eye, aim); tall = shift = 0; }
    const held = import.meta.env.DEV && typeof window !== 'undefined' && (window as unknown as { eye?: { at: number[]; to: number[]; fov?: number } }).eye;
    if (held) { eye.fromArray(held.at); aim.fromArray(held.to); fov = held.fov ?? 40; tall = shift = 0; }
    camera.fov = riding ? fov : MathUtils.lerp(fov, Math.min(74, fov * 1.32), portrait);
    if ((steady || fixed) && portrait < 0.2 && camera.aspect < 16 / 9) camera.fov = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(fov / 2)) * 16 / 9 / camera.aspect));
    if (!held) steer?.(now, seconds, eye, aim);
    side.subVectors(aim, eye).cross(camera.up).normalize();
    aim.addScaledVector(side, tall * portrait);
    if (!riding) {
      // マウスの分のずれに、手で持っているような、ゆっくりした揺れを足す
      eye.addScaledVector(side, sway * (now.pointer[0] + 0.12 * Math.sin(now.clock * 0.37)));
      eye.y += sway * 0.45 * (now.pointer[1] + 0.16 * Math.sin(now.clock * 0.29 + 1.3));
    }
    camera.position.copy(eye);
    camera.lookAt(aim);
    // setViewOffset が投影行列も更新する。
    camera.setViewOffset(width, height, -shift * (1 - portrait) * width / 2, 0, width, height);
    camera.updateMatrixWorld();
  };
}
