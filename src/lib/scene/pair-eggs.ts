import SHEET from '../../assets/textures/pair/eggs.json';
import eggs from '../../assets/textures/pair/eggs.webp';
import type { Uniforms } from '../finale/gl';
import { keepDrawing } from '../stage/egg';
import { scatter, screenNow } from './bits';
import { bookAct } from './pair-book';
import { crayonAct } from './pair-crayon';
import { hang, SHUT } from './pair-curtain';
import { dollsAct, type Figure } from './pair-dolls';
import { familyAct } from './pair-family';
import { CREST, driftOf } from './pair-ground';
import { band, ribbon, type Point } from './ribbon';
import type { Baker, Moment, Painter } from './runner';
import { spriteSheet, whenIdle, type Sprite } from './sprites';

/**
 * It Takes Two の世界の彩蛋：糸を引いて幕を開ける 2 匹（pair-dolls.ts）と、うしろの絵（pair-crayon.ts）・説教好きの本（pair-book.ts）・
 * お礼の章に並ぶ家族（pair-family.ts）を、布の景色の上に描く
 */

/** 丘のうしろにいる間は、稜線より下を隠し、縁に近い所ほど、陰を落とす */
const VEIL = `if (den.x > -0.5) {
    vec2 q = (uv * 2.0 - 1.0) * vec2(aspect, 1.0);
    float slide = 0.62 - 0.11 * den.x, top = crest(q.x + drift.x * den.y * slide + den.x * 3.1, den.x, den.y * 1.7);
    if (drift.z > 0.0) top = mix(top, crest(q.x + drift.y * slide + den.x * 3.1, den.x, 0.0), drift.z);
    c.rgb *= 1.0 - 0.45 * exp(min(0.0, top - q.y) * 15.0);
    c *= smoothstep(-0.0012, 0.0012, q.y - top);
  }`;
const NEEDS = `uniform vec2 den; uniform vec3 drift;
${CREST}`;

/** 糸の太さの半分と、まわりの陰まで入れた、帯の幅の倍率 */
const HALF = 0.0076, RIM = 1.8;
/** 縫い目と同じ、撚った糸。ink の a が 1 より小さければ、うしろへ落ちる影 */
const YARN = `#version 300 es
precision highp float;
in vec2 way; out vec4 color;
uniform vec4 ink;
void main() {
  float x = way.x * ${RIM.toFixed(1)}, core = 1.0 - smoothstep(0.74, 1.0, abs(x));
  vec3 c = ink.rgb * (0.80 + 0.30 * sqrt(max(0.0, 1.0 - x * x)) + 0.10 * cos((x * 0.13 + way.y / 0.036) * 11.0));
  // 重なった所では、上の糸が、下の糸に、細い陰を落とす。輪になっていても、1 本ずつ見える
  float dark = 0.38 * (1.0 - smoothstep(0.8, ${RIM.toFixed(1)}, abs(x))) * step(1.0, ink.a);
  color = vec4(c * core, core + dark * (1.0 - core)) * ink.a;
}`;

function troupe(gl: WebGL2RenderingContext) {
  const bits = scatter(), crayon = crayonAct(gl), dolls = dollsAct(crayon), book = bookAct(), kin = familyAct(bits, dolls);
  let den: readonly [number, number] = [-1, 1];
  const sheet = spriteSheet(gl, eggs, SHEET, VEIL, NEEDS, (put, now) => {
    const { pan, panOne, join } = driftOf(now);
    gl.uniform2f(put('den'), ...den);
    gl.uniform3f(put('drift'), pan, panOne, join);
  });
  const yarn = ribbon(gl, YARN);
  let last = 0, asked = false, figures: Figure[] = [], yarns: Point[][] = [];
  return {
    crayon, dolls, book, kin,
    /** 1 コマに 1 度、描く前に進める。絵が届くまでは、だれもいない */
    step(moment: Moment) {
      if (!asked) whenIdle(sheet.load);
      asked = true;
      figures = []; yarns = [];
      if (!sheet.ready()) return;
      const now = performance.now() / 1000, delta = Math.min(0.1, last ? now - last : 0.016), screen = screenNow();
      last = now;
      const acted = dolls.step(now, delta, moment);
      yarns = acted.yarns;
      figures = [...acted.figures, ...book.step(now, delta, moment), ...kin.step(now, moment, screen), ...bits.step(now, delta, screen).map(sprite => ({ sprite }))];
      if (bits.busy()) keepDrawing();
    },
    paint(moment: Moment) {
      const show = (sprites: Sprite[], where: readonly [number, number]) => { den = where; sheet.draw(sprites, moment); };
      for (const one of figures) if (one.den) show([one.sprite], one.den);
      for (const points of yarns) {
        yarn.fill(band(points, HALF * RIM));
        yarn.paint(moment.aspect, (put, draw) => {
          gl.uniform4f(put('ink'), 0.12, 0.04, 0.02, 0.24);
          gl.uniform2f(put('shift'), 0.006, -0.012);
          draw(0, points.length);
          gl.uniform4f(put('ink'), 0.85, 0.20, 0.17, 1);
          gl.uniform2f(put('shift'), 0, 0);
          draw(0, points.length);
        });
      }
      show(figures.filter(one => !one.den).map(one => one.sprite), [-1, 1]);
    },
  };
}
let cast: ReturnType<typeof troupe> | null = null;

export function pairPainter(gl: WebGL2RenderingContext): Painter {
  const mine = cast = troupe(gl);
  return { ready: () => true, draw: (_, moment) => mine.paint(moment) };
}
/** 幕のうしろの絵。景色より先に描くので、1 コマの進みも、ここで決める */
export const pairBaker = (): Baker => ({
  ready: () => true,
  draw({ lattice }, moment, size) {
    cast!.step(moment);
    return { drawing: cast!.crayon.draw(lattice, moment.aspect, size, cast!.dolls.drawn()) };
  },
});
export const hangCurtain = (put: Uniforms, gl: WebGL2RenderingContext) => hang(put, gl, cast?.dolls.hanging() ?? SHUT);

/** 押す所の場所（左上から）。いない間は、画面の外へ */
const seat = (at?: readonly [number, number] | null) => at ? [at[0], 1 - at[1]] as const : [-1, -1] as const;
export function pairPins(): Record<string, readonly [number, number]> {
  const [a, b] = cast?.dolls.pins() ?? [], { book, say } = cast?.book.pins() ?? {};
  return { 'doll-a': seat(a), 'doll-b': seat(b), book: seat(book), 'book-say': seat(say), family: seat(cast?.kin.pin()) };
}
