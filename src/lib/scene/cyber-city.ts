import ads from '../../assets/textures/cyber-ads.webp';
import { ramp, tile, type SceneSpec } from './runner';
import { CYBER_FINISH, CYBER_SCENE } from './cyber-shader';

export const CYBER_CITY: SceneSpec = {
  scene: CYBER_SCENE,
  finish: CYBER_FINISH,
  load: async gl => ({ ads: await tile(gl, ads, false) }),
  uniforms(put, gl, { clock, chapter, aspect }) {
    // お礼の章では、連絡先の黄色い板に隠れている間に、表紙と同じ通りの高さへ下りておく
    const back = ramp(chapter, 4.45, 4.9);
    const inside = ramp(chapter, 0.3, 0.95) * (1 - back);
    // 止まっていても、ゆっくり進み続ける。読み進めると、街の上のほうへ上がっていく
    gl.uniform1f(put('travel'), clock * 2.2 + chapter * 90);
    gl.uniform1f(put('lift'), 5.5 + chapter * 6 * (1 - back));
    // 表紙では黄色い板が左を覆うので、通りの奥を右へずらす
    gl.uniform1f(put('side'), aspect > 1.1 ? 0.46 * (1 - ramp(chapter, 0.3, 0.95)) : 0);
    gl.uniform1f(put('tilt'), -0.22 + 0.1 * inside);
    gl.uniform1f(put('dim'), 0.66 * inside);
  },
};
