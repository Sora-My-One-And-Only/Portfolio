import SHEET from '../../assets/textures/rebirth/eggs.json';
import eggs from '../../assets/textures/rebirth/eggs.webp';
import front from '../../assets/textures/rebirth/front.webp';
import { keepDrawing } from '../stage/egg';
import { scatter, screenNow } from './bits';
import { cutout } from './cutout';
import { bloomAct } from './rebirth-bloom';
import { cactusAct } from './rebirth-cactus';
import { chickAct } from './rebirth-chick';
import { hillOf, hillside, ON_HILL } from './rebirth-hill';
import type { Moment, Painter } from './runner';
import { spriteSheet, whenIdle, type Sprite } from './sprites';

/**
 * ファイナルファンタジー VII の世界の彩蛋：花にまぎれたサボテン（rebirth-cactus.ts）・ついてくる雛（rebirth-chick.ts）・
 * 隕石を見上げる花（rebirth-bloom.ts）を、景色の上に描く
 */

/** 丘の中にいる間は、手前の花に隠し、花に近い所ほど、陰を落とす（front は、手前の花だけの濃さ） */
const VEIL = `if (nested > 0.5) {
    vec2 q = onHill((uv * 2.0 - 1.0) * vec2(aspect, 1.0));
    c.rgb *= 1.0 - 0.32 * smoothstep(0.25, 1.0, textureLod(front, q - vec2(0.0, 0.012), 4.0).r);
    c *= 1.0 - texture(front, vec2(q.x, clamp(q.y, 0.004, 0.99))).r;
  }`;
const NEEDS = `uniform sampler2D front;
uniform float nested, clock;
${ON_HILL}`;
/** 手前の花の絵を置く、テクスチャの差しこみ口 */
const SLOT = 7;

const troupe = () => {
  const bits = scatter();
  return { bits, cactus: cactusAct(bits), chick: chickAct(bits), bloom: bloomAct(bits) };
};
let cast: ReturnType<typeof troupe> | null = null;

export function rebirthPainter(gl: WebGL2RenderingContext): Painter {
  const { bits, cactus, chick, bloom } = cast = troupe();
  let cover: WebGLTexture | null = null, nested = 0, asked = false, last = 0;
  const sheet = spriteSheet(gl, eggs, SHEET, VEIL, NEEDS, (put, now) => {
    gl.activeTexture(gl.TEXTURE0 + SLOT);
    gl.bindTexture(gl.TEXTURE_2D, cover);
    gl.uniform1i(put('front'), SLOT);
    gl.uniform1f(put('nested'), nested);
    gl.uniform1f(put('clock'), now.clock);
    gl.uniform3f(put('hillside'), ...hillside(hillOf(now)));
    gl.activeTexture(gl.TEXTURE0);
  });
  return {
    // 絵が届く前でも、景色は描き始める
    ready: () => true,
    draw(_, moment) {
      if (!asked) whenIdle(() => {
        sheet.load();
        void cutout(gl, front).then(made => { cover = made; keepDrawing(); }, error => console.warn('Egg pictures unavailable', error));
      });
      asked = true;
      if (!cover || !sheet.ready()) return;
      const now = performance.now() / 1000, delta = Math.min(0.1, last ? now - last : 0.016), screen = screenNow(), hill = hillOf(moment);
      last = now;
      const green = cactus.step(now, delta, hill, moment, screen), yellow = chick.step(now, hill, moment, screen, moment.chapter > 4.6 && bloom.gazing(now));
      const flowers = bloom.step(now, delta, moment, screen, cactus.met()), dust = bits.step(now, delta, screen);
      const show = (hidden: boolean, sprites: Sprite[]) => { nested = hidden ? 1 : 0; sheet.draw(sprites, moment); };
      show(true, [...(yellow.hidden ? yellow.sprites : []), ...green]);
      show(false, [...flowers, ...(yellow.hidden ? [] : yellow.sprites), ...dust]);
      // 動きを減らす設定でも、散った物が消えきるまでは描き続ける
      if (bits.busy()) keepDrawing();
    },
  };
}

/** 隕石を受けとめる強さと、指されたときの震え */
export const rebirthForce = () => cast?.bloom.force() ?? [0, 0];

/** 押す所の場所（左上から）。いない間は、画面の外へ */
const seat = (at?: readonly [number, number] | null) => at ? [at[0], 1 - at[1]] as const : [-1, -1] as const;
export function rebirthPins({ chapter }: Moment): Record<string, readonly [number, number]> {
  return { cactus: seat(cast?.cactus.pin()), chick: seat(cast?.chick.pin()), ...(chapter > 4 && { meteor: [0.5, 0.275] as const }) };
}
