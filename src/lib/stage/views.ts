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
export function lay(world: string, spots: { spots: Spots; camera: PerspectiveCamera; view: View }[], wide: number, high: number) {
  const known = new Map(spots.flatMap(one => Object.entries(one.spots).map(([name, spot]) => [name, spot && one.view.on ? { ...one, spot } : null] as const)));
  for (const one of document.querySelectorAll<HTMLElement>(`${world} [data-spot]`)) {
    const item = known.get(one.dataset.spot!); if (!item) { one.setAttribute('data-away', ''); continue; }
    const { x, y } = seenAt(item.spot.at, item.camera, item.view), far = -v.copy(item.spot.at).applyMatrix4(item.camera.matrixWorldInverse).z, r = Math.max(24, item.spot.r / far / Math.tan(item.camera.fov * Math.PI / 360) * item.view.h / 2);
    one.toggleAttribute('data-away', far < 0.3 || x < -r * 0.4 || x > wide + r * 0.4 || y < 40 || y > high + r * 0.4);
    one.style.transform = `translate(${(x - r).toFixed(1)}px, ${(y - r).toFixed(1)}px)`; one.style.width = one.style.height = `${(r * 2).toFixed(0)}px`;
  }
}
