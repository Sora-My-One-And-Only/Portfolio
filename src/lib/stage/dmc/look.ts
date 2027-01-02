import type { MeshStandardMaterial, WebGLRenderer } from 'three';
import { studio as room } from '../studio';

export { DoubleSide, lamp, NOISE, stuff } from '../stuff';
/** 物に映りこむ、暗い撮影所：上に冷たい大きな灯り、右に赤、左に青緑、細い縦の灯りが何本か */
export const studio = (renderer: WebGLRenderer) => room(renderer, '#0a0f1a', [
  ['#cfe0ff', 9, [-3, 5.6, 2], [6, 0.1, 4]], ['#9fb8e8', 3.2, [4, 5.0, -4], [5, 0.1, 3]], ['#ff2a3c', 5.5, [9.4, 0.6, 1], [0.1, 3.4, 5]], ['#1fd0c4', 3.2, [-9.4, 0.2, -1], [0.1, 2.6, 4]], ['#ffffff', 13, [-5.5, 1.5, 9.2], [0.5, 6, 0.1]],
  ['#dfe9ff', 9, [2.6, 2.0, 9.4], [0.28, 7, 0.1]], ['#dfe9ff', 6, [6.5, 1.0, 8.2], [1.4, 3.0, 0.1], 0.4], ['#8aa4d8', 2.2, [0, 1.0, -9.6], [9, 3.4, 0.1]], ['#1a2233', 1, [0, -5.9, 0], [18, 0.1, 18]],
]);
/** 映りこむ部屋（撮影所）を、この材料にだけ見せない。街の石や道に映ると、ないはずの白い板が見える */
export function unlit<T extends MeshStandardMaterial>(look: T) { const base = look.onBeforeCompile; look.onBeforeCompile = (shader, renderer) => { base.call(look, shader, renderer); shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_maps>', ''); }; return look; }
