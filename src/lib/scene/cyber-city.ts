import ads from '../../assets/textures/cyber-ads.webp';
import hare from '../../assets/textures/cyber-ads-hare.webp';
import rooms from '../../assets/textures/cyber-rooms.webp';
import things from '../../assets/textures/cyber-things.webp';
import form from '../../assets/textures/cyber-walls-form.webp';
import glass from '../../assets/textures/cyber-walls-glass.webp';
import lamps from '../../assets/textures/cyber-walls-lamps.webp';
import light from '../../assets/textures/cyber-walls-light.webp';
import walls from '../../assets/textures/cyber-walls.webp';
import { adsPainter, glowOf, putAds, wanted } from './cyber-ads';
import { CYBER_FINISH } from './cyber-finish';
import { nearBlades } from './cyber-hang';
import { hangPainter } from './cyber-hang-paint';
import { CYBER_SCENE, WET } from './cyber-shader';
import type { View } from './cyber-street';
import { townTexture } from './cyber-town';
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

/** 色ではなく、数（奥行き・ガラスと照り）を持つ絵。明るさを直さずに、そのまま渡す。pair は、赤と緑に、別の数が入っているか */
async function numbers(gl: WebGL2RenderingContext, url: string, mips: boolean, pair = false) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, pair ? gl.RG8 : gl.R8, pair ? gl.RG : gl.RED, gl.UNSIGNED_BYTE, image);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
  if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST);
  return texture;
}

/** 斜めに見る壁の絵を、ぼやけさせない */
function slant(gl: WebGL2RenderingContext, texture: WebGLTexture) {
  const more = gl.getExtension('EXT_texture_filter_anisotropic');
  gl.bindTexture(gl.TEXTURE_2D, texture);
  if (more) gl.texParameterf(gl.TEXTURE_2D, more.TEXTURE_MAX_ANISOTROPY_EXT, 4);
}

export const CYBER_CITY: SceneSpec = {
  scene: CYBER_SCENE,
  finish: CYBER_FINISH,
  async load(gl) {
    const [usual, inside, hanging, w, l, m, g, f] = await Promise.all([tile(gl, ads, false), tile(gl, rooms, false), tile(gl, things, false), tile(gl, walls), tile(gl, light), tile(gl, lamps), numbers(gl, glass, true, true), numbers(gl, form, false)]);
    for (const one of [usual, hanging, w, l, m, g]) slant(gl, one);
    const made: Record<string, WebGLTexture> = { ads: usual, hare: usual, rooms: inside, things: hanging, walls: w, light: l, lamps: m, glass: g, form: f, town: townTexture(gl) };
    // 届かなければ、停電のあとも、いつもの広告のまま
    more = () => { more = null; if (!gl.isContextLost()) tile(gl, hare, false).then(one => { slant(gl, one); made.hare = one; }, () => {}); };
    setTimeout(() => more?.(), 5000);
    return made;
  },
  uniforms(put, gl, now) {
    if (wanted) more?.();
    const view = viewOf(now), { travel, lift, side, tilt } = view, glow = glowOf(), blades = put('blades');
    for (const [name, value] of Object.entries({ travel, lift, side, tilt })) gl.uniform1f(put(name), value);
    gl.uniform1f(put('dim'), 0.66 * ramp(now.chapter, 0.3, 0.95) * (1 - ramp(now.chapter, 4.45, 4.9)));
    // 星が見えている間は、雨も弱まる
    gl.uniform1f(put('wet'), 0.3 + 0.7 * glow);
    if (blades) gl.uniform4fv(blades, nearBlades(view, WET));
    putAds(put, gl);
  },
  paint(gl) {
    const [hung, sparks] = [hangPainter(gl, viewOf), adsPainter(gl, viewOf)];
    return { ready: hung.ready, draw(textures, now) { hung.draw(textures, now); sparks.draw(textures, now); } };
  },
};
