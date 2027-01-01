import { Matrix4, PerspectiveCamera } from 'three';
import { LIT } from './look';
import { END, onward } from './plan';

const step = new Matrix4();
/** 開いた戸の先の、次の廊下を見るカメラ：いまのカメラを、次の廊下の中での場所に置きなおす。back なら、反対に、ふり返って、前の廊下を見る */
export function peer(eye: PerspectiveCamera, long = 0, to = new PerspectiveCamera(), back = false) {
  onward(long, step); if (!back) step.invert(); to.projectionMatrix.copy(eye.projectionMatrix); to.projectionMatrixInverse.copy(eye.projectionMatrixInverse); to.matrixAutoUpdate = false; to.matrix.copy(eye.matrixWorld).premultiply(step); to.matrixWorld.copy(to.matrix); to.matrixWorldInverse.copy(to.matrix).invert(); to.matrixWorldAutoUpdate = false; to.layers.mask = eye.layers.mask; return to;
}
export const stretch = (long: number) => { LIT.uEnd.value = END + long; };
