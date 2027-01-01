import { type Camera, type PerspectiveCamera, Vector3, type Vector4, type WebGLRenderer } from 'three';
import type { Spots } from './marks';

/** 画面の部品 1 つの場所（CSS の px。左上が原点） */
export interface View { x: number; y: number; w: number; h: number; on: boolean }
export type Point = { x: number; y: number };

export const box = (one: Element, high: number): View => { const r = one.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, on: r.width > 1 && r.bottom > 3 && r.top < high - 3 }; };
/** 場面を描く所（data-view）を、毎コマ、画面の部品から読む。文章が動けば、絵も、一緒に動く。world は、世界の外枠のクラス */
export function viewsIn(world: string, high: number) { const views: Record<string, View> = {}; for (const one of document.querySelectorAll<HTMLElement>(`${world} > main [data-view]`)) views[one.dataset.view!] = box(one, high); return views; }

const v = new Vector3();
/** 場面の中の点が、画面のどこに見えるか */
export function seenAt(at: Vector3, camera: Camera, view: View): Point { v.copy(at).project(camera); return { x: view.x + (v.x + 1) / 2 * view.w, y: view.y + (1 - v.y) / 2 * view.h }; }

/** これから描く所を、部品の場所に合わせる。画面からはみ出していてもよい */
export function frame(renderer: WebGLRenderer, view: View, camera: PerspectiveCamera, sky: { pane: { value: Vector4 } }, high: number, unit: number) {
  const [x, y, w, h] = [view.x * unit, (high - view.y - view.h) * unit, view.w * unit, view.h * unit];
  renderer.setViewport(x, y, w, h); renderer.setScissor(Math.max(0, x), Math.max(0, y), Math.max(0, Math.min(w, w + x)), Math.max(0, Math.min(h, h + y))); renderer.setScissorTest(true);
  if (Math.abs(camera.aspect - w / h) > 0.0005) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
  sky.pane.value.set(x, y, w, h);
}

/** 場面の中のものを押せる、見えないボタンを、物の見えている所へ合わせる */
export type Targets = Record<string, { x: number; y: number; r: number } | null>;
export function projectTargets(spots: { spots: Spots; camera: PerspectiveCamera; view: View }[], wide: number, high: number) {
  const targets: Targets = {};
  for (const item of spots) {
    for (const [name, spot] of Object.entries(item.spots)) {
      if (!spot || !item.view.on) { targets[name] = null; continue; }
      const far = -v.copy(spot.at).applyMatrix4(item.camera.matrixWorldInverse).z;
      const r = Math.max(24, spot.r / far / Math.tan(item.camera.fov * Math.PI / 360) * item.view.h / 2);
      const { x, y } = seenAt(spot.at, item.camera, item.view);
      targets[name] = far < 0.3 || x < -r * 0.4 || x > wide + r * 0.4 || y < 40 || y > high + r * 0.4 ? null : {x, y, r};
    }
  }
  return targets;
}

const placed = new WeakMap<HTMLElement, string>();
export function placeTargets(world: string, targets: Targets) {
  for (const one of document.querySelectorAll<HTMLElement>(`${world} [data-spot]`)) {
    const hit = targets[one.dataset.spot!];
    one.toggleAttribute('data-away', !hit);
    if (!hit) continue;
    const { x, y, r } = hit;
    const move = `translate(${(x - r).toFixed(1)}px, ${(y - r).toFixed(1)}px)`;
    const size = `${(r * 2).toFixed(0)}px`;
    if (move !== placed.get(one)) { one.style.transform = move; placed.set(one, move); }
    if (size !== one.style.width) one.style.width = one.style.height = size;
  }
}

export function lay(world: string, ...args: Parameters<typeof projectTargets>) {
  placeTargets(world, projectTargets(...args));
}
