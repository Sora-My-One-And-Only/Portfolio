import sheet from '../../assets/textures/ring/eggs.json';
import eggs from '../../assets/textures/ring/eggs.webp';
import type { Framing } from './plates';
import { bankCast, bankPins } from './ring-bank';
import { jarCast, jarPin } from './ring-jar';
import { noteCast, notePins } from './ring-messages';
import { RING_VEIL, RING_VEIL_NEEDS } from './ring-mist';
import { wallCast, wallPin } from './ring-wall';
import type { Moment, Painter } from './runner';
import { spriteSheet, whenIdle, type Sprite } from './sprites';

/**
 * ELDEN RING の彩蛋を、場面の上に描く：土にはまった壺（ring-jar.ts）・まぼろしの壁の奥（ring-wall.ts）・地面の書き置きと幻影（ring-messages.ts）・
 * お礼の岸（ring-bank.ts）。場面が替わるときは、同じ金色の霧に隠れる
 */
const cast = (framing: Framing, now: Moment): Sprite[] => {
  const own = framing.plate === 0 ? jarCast(framing, now) : framing.plate === 2 ? wallCast(framing, now) : framing.plate === 4 ? bankCast(framing, now) : [];
  return framing.plate === 1 ? [] : [...own, ...noteCast(framing, now)];
};
/** 前の場面と、次の場面。混ざっていないときは、前の場面だけが見えている */
const seen = (framings: readonly Framing[]) => framings.filter(({ mixing = 0 }, k) => (k ? mixing > 0 : mixing < 1));

export function ringPainter(gl: WebGL2RenderingContext, framings: readonly Framing[]): Painter {
  let noise: WebGLTexture | null = null;
  let arriving = 0;
  const sprites = spriteSheet(gl, eggs, sheet, RING_VEIL, RING_VEIL_NEEDS, (put, { clock }) => {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, noise);
    gl.uniform1i(put('lattice'), 1);
    gl.uniform1f(put('clock'), clock);
    gl.uniform1f(put('mixing'), framings[0].mixing ?? 0);
    gl.uniform1f(put('arriving'), arriving);
  });
  let asked = false;
  return {
    // 絵が届く前でも、景色は描き始める
    ready: () => true,
    draw(textures, now) {
      noise = textures.lattice;
      if (!asked) whenIdle(sprites.load);
      asked = true;
      if (!sprites.ready()) return;
      for (const framing of seen(framings)) {
        arriving = framing === framings[1] ? 1 : 0;
        sprites.draw(cast(framing, now), now);
      }
    },
  };
}

export function ringPins(now: Moment, framings: readonly Framing[]): Record<string, readonly [number, number]> {
  const pins: Record<string, readonly [number, number]> = {};
  for (const framing of seen(framings)) {
    if (framing.plate === 0) pins.jar = jarPin();
    if (framing.plate === 2) pins.wall = wallPin(framing);
    if (framing.plate === 4) Object.assign(pins, bankPins());
    Object.assign(pins, notePins(framing, now));
  }
  return pins;
}
