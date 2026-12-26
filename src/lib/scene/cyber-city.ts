import ads from '../../assets/textures/cyber-ads.webp';
import hare from '../../assets/textures/cyber-ads-hare.webp';
import { adsPainter, glowOf, putAds, wanted } from './cyber-ads';
import { CYBER_FINISH, CYBER_SCENE } from './cyber-shader';
import type { View } from './cyber-street';
import { ramp, tile, type Moment, type SceneSpec } from './runner';

/** カメラの置き方。シェーダーと、指している広告を探す所（cyber-ads.ts）の、両方が使う */
function viewOf({ clock, chapter, aspect }: Moment): View {
  // お礼の章では、連絡先の黄色い板に隠れている間に、表紙と同じ通りの高さへ下りておく
  const back = ramp(chapter, 4.45, 4.9);
  const inside = ramp(chapter, 0.3, 0.95) * (1 - back);
  return {
    clock, aspect,
    // 止まっていても、ゆっくり進み続ける。読み進めると、街の上のほうへ上がっていく
    travel: clock * 2.2 + chapter * 90,
    lift: 5.5 + chapter * 6 * (1 - back),
    // 表紙では黄色い板が左を覆うので、通りの奥を右へずらす
    side: aspect > 1.1 ? 0.46 * (1 - ramp(chapter, 0.3, 0.95)) : 0,
    // 停電の間は、星のほうへ、少しだけ顔を上げる
    tilt: -0.22 + 0.1 * inside - 0.2 * (1 - glowOf()),
  };
}

/** 乗っ取られた広告を読む（1 度だけ）。街が落ち着いたころか、広告を指したときの、早いほうで */
let more: (() => void) | null = null;

export const CYBER_CITY: SceneSpec = {
  scene: CYBER_SCENE,
  finish: CYBER_FINISH,
  async load(gl) {
    const usual = await tile(gl, ads, false);
    const made: Record<string, WebGLTexture> = { ads: usual, hare: usual };
    // 届かなければ、停電のあとも、いつもの広告のまま
    more = () => { more = null; if (!gl.isContextLost()) tile(gl, hare, false).then(one => { made.hare = one; }, () => {}); };
    setTimeout(() => more?.(), 5000);
    return made;
  },
  uniforms(put, gl, now) {
    if (wanted) more?.();
    const { travel, lift, side, tilt } = viewOf(now), glow = glowOf();
    for (const [name, value] of Object.entries({ travel, lift, side, tilt })) gl.uniform1f(put(name), value);
    gl.uniform1f(put('dim'), 0.66 * ramp(now.chapter, 0.3, 0.95) * (1 - ramp(now.chapter, 4.45, 4.9)));
    // 星が見えている間は、雨も弱まる
    gl.uniform1f(put('wet'), 0.3 + 0.7 * glow);
    putAds(put, gl);
  },
  paint: gl => adsPainter(gl, viewOf),
};
