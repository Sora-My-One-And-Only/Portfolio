import type { PerspectiveCamera, Vector3Tuple } from 'three';

/** 画面の中の、絵を収める枠（px。左上が原点） */
export interface Pane { x: number; y: number; w: number; h: number }
/** 1 章の絵の構え：枠の真ん中に来る点・枠に収める高さと幅（m）・カメラまでの遠さ・目の高さ */
export interface Shot { mid: Vector3Tuple; tall: number; wide: number; far: number; eye: number }

/**
 * 絵を、画面の好きな所へ、傾けずに置く。カメラは、いつもまっすぐ前を向き、画面の真ん中からのずれは、レンズのほうをずらして作る
 * （建物の縦の線がすぼまらず、1 枚の舞台の絵に見える）。返すのは、1 m が何 px か
 */
export function aim(camera: PerspectiveCamera, { mid, tall, wide, far, eye }: Shot, pane: Pane, w: number, h: number, sway: [number, number] = [0, 0], reach = 60) {
  const unit = Math.max(8, Math.min(pane.h / tall, pane.w / wide)); camera.fov = Math.atan(h / unit / 2 / far) * 360 / Math.PI; camera.aspect = w / h; camera.near = 0.3; camera.far = reach;
  camera.position.set(mid[0] + sway[0], eye + sway[1], mid[2] + far); camera.rotation.set(0, 0, 0);
  camera.setViewOffset(w, h, w / 2 + (mid[0] - camera.position.x) * unit - (pane.x + pane.w / 2), h / 2 - (mid[1] - camera.position.y) * unit - (pane.y + pane.h / 2), w, h); camera.updateMatrixWorld(true); return unit;
}
