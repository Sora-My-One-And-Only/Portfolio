import { PerspectiveCamera } from 'three';

/** どの海報も、同じ望遠のカメラで刷る。z = 0 の面では、画面の高さが、ほぼ 10 m になる */
export const HALF = 5, FAR = 20;
export function eye() { const one = new PerspectiveCamera(Math.atan(HALF / FAR) * 360 / Math.PI, 1.6, 1, 120); one.position.z = FAR; one.updateMatrixWorld(); return one; }
/** 海報を、画面の高さの rise 倍だけ、上へずらして刷る（絵の歪みは変えない） */
export function shift(camera: PerspectiveCamera, rise: number, shake = 0) { camera.updateProjectionMatrix(); camera.projectionMatrix.elements[9] -= rise * 2 + shake; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); }
/** 画面の横の割合（0〜1）から、z = 0 の面の x */
export const across = (k: number, aspect: number) => (k * 2 - 1) * HALF * aspect;
/** いまの窓の形 */
export interface Frame { aspect: number; slim: boolean }
export interface Moment { /** 海報が、画面の高さの何倍だけ上へずれているか */ rise: number; dt: number; time: number; calm: boolean }
