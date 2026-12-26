import { link, NOISE } from '../../finale/gl';
import type { Rgb } from './air';
import type { Fit } from './wood';

/** 光の帯（うさぎの通ったあと・伸びていくつる）。点は [x, y, 太さ]。画面の位置 */
export type Knot = [number, number, number];
const VERTEX = `#version 300 es
in vec4 spot; uniform vec3 fit; out vec2 q; void main() { q = spot.zw; gl_Position = vec4(spot.x / fit.x, (spot.y - fit.z) / fit.y, 0.0, 1.0); }`;
const FRAGMENT = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform vec3 tint; uniform vec4 look; uniform float time;
${NOISE}
// look：濃さ・どこまで伸びたか・尾の消え方・筆の筋
void main() { float v = abs(q.y), u = q.x, line = exp(-v * v * 9.0) * 0.75 + exp(-v * v * 60.0) * 0.6, hair = noise(vec2(u * 9.0, q.y * 5.0 + 9.0)) * 0.6 + noise(vec2(u * 23.0, q.y * 13.0)) * 0.4, tail = mix(1.0, smoothstep(0.0, 1.0, u), look.z), a = line * tail * mix(1.0, smoothstep(0.62 - 0.55 * u, 1.0 - 0.45 * u, hair + 0.2), look.w) * smoothstep(look.y, look.y - 0.03, u) * look.x * smoothstep(1.0, 0.7, v); o = vec4(mix(tint, vec3(1.0), 0.65 * exp(-v * v * 40.0)) * a, a * 0.25); }`;

export function ribbons(gl: WebGL2RenderingContext) {
  const program = link(gl, VERTEX, FRAGMENT), buffer = gl.createBuffer(), array = gl.createVertexArray(); let bound = false;
  return {
    ready: program.ready,
    draw(knots: Knot[], fit: Fit, time: number, { tint, see, upto = 1.05, tail = 0, hair = 0 }: { tint: Rgb; see: number; upto?: number; tail?: number; hair?: number }) {
      if (knots.length < 2 || see <= 0.004) return; const data = new Float32Array(knots.length * 8);
      knots.forEach(([x, y, w], i) => { const a = knots[Math.max(0, i - 1)], b = knots[Math.min(knots.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w, u = i / (knots.length - 1); data.set([x + nx, y + ny, u, 1, x - nx, y - ny, u, -1], i * 8); });
      const at = program.use(); gl.bindVertexArray(array); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); if (!bound) { bound = true; const spot = gl.getAttribLocation(program.id, 'spot'); gl.enableVertexAttribArray(spot); gl.vertexAttribPointer(spot, 4, gl.FLOAT, false, 16, 0); }
      gl.uniform3f(at('fit'), ...fit); gl.uniform1f(at('time'), time); gl.uniform3f(at('tint'), ...tint); gl.uniform4f(at('look'), see, upto, tail, hair); gl.drawArrays(gl.TRIANGLE_STRIP, 0, knots.length * 2); gl.bindVertexArray(null);
    },
  };
}
