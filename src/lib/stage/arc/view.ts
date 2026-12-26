import { PerspectiveCamera } from 'three';

/** どの場面も、同じ望遠のカメラで見る。z = 0 の面では、画面の高さが、ちょうど 10 になる */
const HALF = 5, FAR = 20;
export function eye() { const one = new PerspectiveCamera(Math.atan(HALF / FAR) * 360 / Math.PI, 1.6, 1, 140); one.position.z = FAR; one.updateMatrixWorld(); return one; }
/** ページの真上から、まっすぐ見る。down は、いま下りている長さ */
export function over(camera: PerspectiveCamera, down: number) { camera.position.set(0, -down - HALF, FAR); camera.updateMatrixWorld(); camera.updateProjectionMatrix(); }
/** 場面の原点が、ページの (x, y) に来るように、レンズだけをずらす。スクロールしても、見る角度が変わらない */
export function aim(camera: PerspectiveCamera, x: number, y: number, down: number) {
  camera.position.set(0, 0, FAR); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  const e = camera.projectionMatrix.elements; e[8] -= x / (HALF * camera.aspect); e[9] -= (y + down + HALF) / HALF; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
