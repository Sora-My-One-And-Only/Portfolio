import { link, SCREEN_VERTEX, target } from '../../finale/gl';
import { rest } from '../journey';
import { clamp, mix, ramp } from '../maths';
import { SKY, type Rgb } from './air';
import { AREAS, sideX, stopOf, type Spot } from './areas';
import type { Puppet } from './acts';
import { EMBER, type Decor } from './decor';
import { glows, LIGHT, type Glow } from './glow';
import { hare } from './hare';
import type { Box } from './pane';
import { ribbons, type Knot } from './ribbon';
import { sheets } from './sheets';
import type { View } from './spots';
import { water } from './water';
import { wood, type Placed } from './wood';

const blend = (a: Rgb, b: Rgb, k: number) => a.map((v, i) => mix(v, b[i], k)) as Rgb;
/** 章 i の、カメラの場所。帯の中だけに見せるときは、章ごとに決めた所 */
const homeOf = (view: View, i: number): Spot => (view.alone ? [0, 0] : stopOf(i, view.asp));
/** 部品の見え方：その章と、となりの章へ移る間だけ見せる */
function keep(view: View) { const p = view.i + view.f; return ({ area, when }: Placed) => (view.alone ? +(area === view.i) : when ? ramp(when[0] - 0.08, when[0] + 0.04, p) * (1 - ramp(when[1] - 0.04, when[1] + 0.08, p)) : 1 - ramp(0.56, 0.94, Math.abs(p - area))); }

/** 遠くの章へ飛ぶ間の、暗がり */
const CLOAK = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform float veil; uniform vec3 skyT; void main() { o = vec4(skyT * 0.35 * veil, veil); }`;

/** 1 か所分の絵を描くもの：空・森・光・うさぎ・水 */
export async function painter(gl: WebGL2RenderingContext, small: boolean, gone: () => boolean) {
  const sky = link(gl, SCREEN_VERTEX, SKY), lights = glows(gl), trail = ribbons(gl), who = hare(gl), last = water(gl), cloak = link(gl, SCREEN_VERTEX, CLOAK), { texture, wide: texels, tops } = await sheets(gl, small, gone), trees = wood(gl, texture, texels), all = [sky, lights, trail, who, last, trees, cloak], room = target(gl, 2, 2);
  let [wide, high, scale] = [2, 2, 1]; const colours = new Float32Array(AREAS.flatMap(one => one.colours.flat()));
  /** 空気の色と、光の芯。章の間では、混ぜていく */
  function air(at: ReturnType<typeof sky.use>, view: View, time: number) {
    const a = AREAS[view.i], b = AREAS[Math.min(5, view.i + 1)], k = ramp(0.15, 0.85, view.f), n = view.f < 0.5 ? view.i : view.i + 1, { sun } = AREAS[n], home = homeOf(view, n), dim = view.f === 0 ? 1 : Math.abs(1 - 2 * k);
    gl.uniform3fv(at('skyT'), blend(a.sky[0], b.sky[0], k)); gl.uniform3fv(at('skyM'), blend(a.sky[1], b.sky[1], k)); gl.uniform3fv(at('skyL'), blend(a.sky[2], b.sky[2], k)); gl.uniform3fv(at('sunC'), blend(a.sun.tint, b.sun.tint, k)); gl.uniform4f(at('sun'), sideX(sun.side, sun.x, view.asp) - (view.cam[0] - home[0]) / (view.alone ? 1 : 3), sun.y - (view.cam[1] - home[1]) / (view.alone ? 1 : 3), sun.tight, sun.gain * dim);
    gl.uniform2f(at('cam'), ...view.cam); gl.uniform3f(at('fit'), ...view.fit); gl.uniform1f(at('time'), time);
  }
  return {
    all, tops, trees,
    sized(w: number, h: number, s: number) { [wide, high, scale] = [w, h, s]; gl.canvas.width = Math.round(w * s); gl.canvas.height = Math.round(h * s); room.resize(gl.canvas.width, gl.canvas.height); },
    /** level：水面の高さ（森の座標。なければ null）。hand：マウスの光（px と、強さ）。picture：この場所に掛ける絵 */
    draw(view: View, me: Puppet, extra: Decor, { path, pace, hand, time, dt, level, veil, picture }: { path: Spot[]; pace: number; hand: { x: number; y: number; see: number }; time: number; dt: number; level: number | null; veil: number; picture?: (size: [number, number], shift: Spot) => void }) {
      const [x, y, w, h] = view.box, s = scale, a = AREAS[view.i], b = AREAS[Math.min(5, view.i + 1)], k = ramp(0.15, 0.85, view.f), { cam, fit } = view, scr = ([px, py]: Spot): Spot => [px - cam[0], py - cam[1]];
      gl.bindFramebuffer(gl.FRAMEBUFFER, room.frame); gl.viewport(Math.round(x * s), Math.round((high - y - h) * s), Math.round(w * s), Math.round(h * s)); gl.disable(gl.BLEND); gl.bindVertexArray(null);
      let at = sky.use(); air(at, view, time); gl.uniform1f(at('stars'), mix(a.stars, b.stars, k)); gl.uniform1f(at('rays'), mix(a.rays, b.rays, k)); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); trees.fill(cam, fit, view.unit, keep(view)); at = trees.program.use(); air(at, view, time); gl.uniform1i(at('sheet'), 0); gl.uniform3fv(at('pal'), colours);
      gl.uniform4fv(at('lamps'), new Float32Array(AREAS.flatMap((one, i) => { const home = homeOf(view, i), far = view.alone ? 1 : 1.6; return [sideX(one.lamp.side, one.lamp.x, view.asp) - (cam[0] - home[0]) / far, one.lamp.y - (cam[1] - home[1]) / far, one.lamp.fade, one.lamp.gain]; })));
      gl.uniform4f(at('hare'), me.at[0], me.at[1] + me.size * 0.5, 9, me.see * 0.8); gl.uniform3f(at('hareC'), 0.62, 0.74, 1); gl.uniform4f(at('hand'), (hand.x - x - w / 2) / view.unit, fit[2] + (y + h / 2 - hand.y) / view.unit, 7, hand.see * 0.75); trees.draw(0);
      // 光るものは、うさぎの奥のものから。絵は、その光の上に掛ける
      const frames = extra.back.filter(one => one.kind === LIGHT.frame), others = extra.back.filter(one => one.kind !== LIGHT.frame); lights.draw(frames, fit, cam, time); picture?.([w, h], [-x, -y]); for (const { knots, see, upto } of extra.vines) trail.draw(knots.map(([kx, ky, kw]): Knot => [...scr([kx, ky]), kw]), fit, time, { tint: view.i === 1 ? [1, 0.84, 0.48] : [0.6, 1, 0.85], see, upto }); lights.draw([...others, ...me.back], fit, cam, time);
      if (path.length > 2 && pace > 0.02) trail.draw(path.map((p, i): Knot => [...scr(p), me.size * 0.20 * (0.2 + 0.8 * i / path.length)]), fit, time, { tint: [0.42, 0.62, 1], see: pace * 0.85, tail: 1, hair: 1 });
      /** うさぎと、その手前のもの */
      const fore = () => {
        const seen = me.see > 0.01 ? who.draw({ pose: me.pose, at: me.at, size: me.size, face: me.face, ball: 0, see: me.see }, scr, fit, view.unit * s, dt, time, blend([1, 1, 1], blend(a.colours[4], b.colours[4], k), 0.12), view.alone ? view.i + 1 : 0) : null;
        lights.draw([...extra.front, ...me.front], fit, cam, time); trees.program.use(); trees.draw(1); return seen;
      };
      // 水に浮かぶもの（葉・うさぎ・手前の草）は、水面を描いたあとに重ねる
      const wet = level !== null; let seen = wet ? null : fore();
      gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); at = last.program.use(); air(at, view, time); gl.uniform4f(at('pane'), x / wide, (high - y - h) / high, w / wide, h / high); gl.uniform1f(at('level'), wet ? level - cam[1] : -9); gl.uniform3f(at('deepC'), 0.03, 0.12, 0.34); gl.uniform1f(at('veil'), veil); last.draw(room);
      if (wet) { gl.enable(gl.BLEND); lights.draw(extra.float, fit, cam, time); seen = fore(); if (veil > 0.002) { const on = cloak.use(); gl.uniform1f(on('veil'), veil); gl.uniform3fv(on('skyT'), blend(a.sky[0], b.sky[0], k)); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3); } }
      return seen;
    },
    /** 絵を掛ける所を、場所の中の px へ */
    boxOf: (view: View, { x, y, w, h }: { x: number; y: number; w: number; h: number }, [dx, dy]: Spot): Box => ({ x: view.box[0] + dx + view.box[2] / 2 + (x - view.cam[0] - w / 2) * view.unit, y: view.box[1] + dy + view.box[3] / 2 - (y - view.cam[1] - view.fit[2] + h / 2) * view.unit, w: w * view.unit, h: h * view.unit }),
    clear() { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gl.canvas.width, gl.canvas.height); gl.clearColor(0.03, 0.02, 0.08, 1); gl.clear(gl.COLOR_BUFFER_BIT); },
    async warm() { while (!gone() && !all.every(one => one.ready())) await rest(); },
  };
}
/** 章から章へはじかれて昇るときの、宙の光 */
export const steps = (a: Spot, b: Spot): Spot[] => [[mix(a[0], b[0], 0.5) + 0.45, a[1] + 0.55], [mix(a[0], b[0], 0.5) - 0.35, a[1] + 1.25]];
export const stepLights = (list: Spot[], f: number): Glow[] => list.map(([x, y], i) => ({ kind: LIGHT.seed, x, y: y - 0.03, r: 0.12 * (1 + 0.6 * Math.exp(-(((f - (i ? 0.62 : 0.37)) / 0.05) ** 2))), tint: EMBER, see: ramp(0.02, 0.2, f) * (1 - ramp(0.8, 0.98, f)) }));
export const soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
