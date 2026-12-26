import { target, type Target } from '../finale/gl';
import { NOISE } from './kit';
import { family, type Room, type Stroke } from './pair-drawing';
import { band, ribbon, type Point } from './ribbon';

/** 幕のうしろの画用紙に、クレヨンの絵（pair-drawing.ts）を、2 本のクレヨンで同時に描いていく。描いた分は、画布に溜めておく */

const WAX = `#version 300 es
precision highp float;
in vec2 way; out vec4 color;
uniform vec3 ink; uniform float seed, half_, whole;
${NOISE}
void main() {
  // 線の両端は丸く、縁はまっすぐにならず、線に沿って、ろうの筋がかすれる
  float run = way.y / half_, tail = max(0.0, 1.0 - min(run, whole / half_ - run));
  float rim = length(vec2(way.x, tail)) + 0.34 * (noise(vec2(run * 0.9 + seed, seed * 3.7 + way.x)) - 0.5);
  float streak = noise(vec2(run * 0.20 + seed * 5.0, way.x * 5.2 + seed * 11.0)), press = noise(vec2(run * 0.10 + seed * 2.0, seed));
  float a = (1.0 - smoothstep(0.66, 1.0, rim)) * mix(0.46, 0.97, smoothstep(0.16, 0.60, streak + 0.35 * press));
  color = vec4(ink * (0.92 + 0.12 * streak) * a, a);
}`;

/** 手と手が出会うまでの秒数・線と線の間に、紙から離す秒数・そのあとのハートを描く速さ */
export const DRAWS = 7;
const LIFT = 0.07, LAST_PACE = 0.55;
/** 点と点の間の長さ */
const STEP = 0.006;

/** first は、帯の中の、はじめの点。from と to は、描く時刻。done は、描いた点の数。whole は、線の長さ */
interface Line extends Stroke { first: number; from: number; to: number; done: number; whole: number }
export interface Tip { x: number; y: number; ink: Stroke['ink']; lifted: boolean }

function spread(points: Point[]): Point[] {
  const out: Point[] = [points[0]];
  for (let k = 1; k < points.length; k++) {
    const [[ax, ay], [bx, by]] = [points[k - 1], points[k]], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / STEP));
    for (let i = 1; i <= n; i++) out.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]);
  }
  return out;
}
const lengthOf = ({ points }: Stroke) => points.length * STEP;

/** どちらの手も、同じ時刻に描き終わるように、線に時刻を割り当てる */
function schedule(strokes: Stroke[]): Line[] {
  let first = 0;
  const lines = strokes.map(stroke => ({ ...stroke, points: spread(stroke.points), first: 0, from: -1, to: -1, done: 0, whole: 0 }));
  for (const line of lines) { line.first = first; first += line.points.length; }
  for (const hand of [0, 1]) {
    const mine = lines.filter(line => line.hand === hand), main = mine.filter(({ when }) => !when);
    const pace = main.reduce((sum, line) => sum + lengthOf(line), 0) / (DRAWS - main.length * LIFT);
    let now = 0;
    for (const line of main) { line.from = now; now = line.to = now + lengthOf(line) / pace; now += LIFT; }
    now = DRAWS + 0.35;
    for (const line of mine.filter(({ when }) => when === 'last')) { line.from = now; now = line.to = now + lengthOf(line) / LAST_PACE; now += LIFT; }
  }
  return lines;
}

export function crayonAct(gl: WebGL2RenderingContext) {
  const brush = ribbon(gl, WAX);
  let paper: Target | null = null, blank: Target | null = null, lines: Line[] = [], asked: Room | null = null;
  const upTo = (line: Line, time: number) => (line.when === 'early' ? line.points.length - 1 : Math.floor(Math.min(1, Math.max(0, (time - line.from) / (line.to - line.from))) * (line.points.length - 1)));
  return {
    ready: brush.ready,
    /** 絵の割り付けを決める。窓の形が変わったら、もう一度 */
    lay(room: Room) {
      asked = room;
      lines = schedule(family(room));
      const data = new Float32Array(lines.reduce((sum, line) => sum + line.points.length, 0) * 8);
      for (const line of lines) {
        const strip = band(line.points, line.half);
        line.whole = strip.at(-1)!;
        data.set(strip, line.first * 8);
      }
      brush.fill(data);
      paper?.resize(2, 2);
    },
    laidFor: () => asked,
    /** 描き終わる時刻 */
    ends: () => lines.reduce((last, line) => Math.max(last, line.to), 0),
    /** time 秒まで描いた絵。幕が閉じている間（null）は、何もしない */
    draw(lattice: WebGLTexture, aspect: number, size: readonly number[], time: number | null): WebGLTexture {
      if (time === null || !lines.length || !brush.ready()) return (blank ??= target(gl, 1, 1)).texture;
      paper ??= target(gl, 2, 2);
      const fresh = paper.resize(size[0], size[1]), due = lines.filter(line => (fresh ? true : upTo(line, time) > line.done));
      if (!due.length) return paper.texture;
      gl.bindFramebuffer(gl.FRAMEBUFFER, paper.frame);
      gl.viewport(0, 0, size[0], size[1]);
      if (fresh) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      brush.paint(aspect, (put, draw) => {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, lattice);
        gl.uniform1i(put('lattice'), 0);
        for (const line of due) {
          if (fresh) line.done = 0;
          const end = upTo(line, time);
          if (end <= line.done) continue;
          gl.uniform3f(put('ink'), ...line.ink);
          gl.uniform1f(put('seed'), line.first * 0.0137 % 7);
          gl.uniform1f(put('half_'), line.half);
          gl.uniform1f(put('whole'), line.whole);
          draw(line.first + line.done, end - line.done + 1);
          line.done = end;
        }
      });
      return paper.texture;
    },
    /** 左右のクレヨンの先。描き終わったら null */
    tips(time: number): (Tip | null)[] {
      return [0, 1].map(hand => {
        const mine = lines.filter(line => line.hand === hand && line.when !== 'early'), k = mine.findIndex(({ to }) => time < to), line = mine[k];
        if (!line) return null;
        const at = line.points[upTo(line, time)];
        if (time >= line.from || !k) return { x: at[0], y: at[1], ink: line.ink, lifted: time < line.from };
        // 次の線のはじまりへ、紙から離して動く
        const last = mine[k - 1], [ax, ay] = last.points.at(-1)!, t = Math.min(1, (time - last.to) / (line.from - last.to));
        return { x: ax + (at[0] - ax) * t, y: ay + (at[1] - ay) * t, ink: line.ink, lifted: true };
      });
    },
  };
}
export type Crayon = ReturnType<typeof crayonAct>;
