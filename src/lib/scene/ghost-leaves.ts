import { compactGraphics } from '../graphics';
import { link, NOISE } from '../finale/gl';
import { wind } from '../ghost/wind';
import type { Moment, Painter } from './runner';

/** 葉 1 枚の、縦横の分け目 */
const GRID = compactGraphics() ? 4 : 8;

const VERTEX = `#version 300 es
precision highp float;
in vec2 plane;
in vec4 place;
in vec4 spin;
uniform float aspect;
out vec2 at;
out vec3 face;
out float seed, soft, fade;
mat3 about(vec3 a) {
  vec3 c = cos(a), s = sin(a);
  return mat3(c.z, s.z, 0.0, -s.z, c.z, 0.0, 0.0, 0.0, 1.0) * mat3(c.y, 0.0, -s.y, 0.0, 1.0, 0.0, s.y, 0.0, c.y) * mat3(1.0, 0.0, 0.0, 0.0, c.x, s.x, 0.0, -s.x, c.x);
}
void main() {
  at = plane; seed = spin.w; fade = fract(place.w) * 1.02; soft = floor(place.w) * 0.01;
  // 葉は平らではなく、扇の両端が少し起きて、先が反る
  vec3 p = vec3(plane, 0.20 * plane.x * plane.x + 0.13 * sin(plane.y * 2.2 + seed));
  vec3 n = normalize(vec3(-0.40 * plane.x, -0.29 * cos(plane.y * 2.2 + seed), 1.0));
  mat3 turn = about(spin.xyz);
  p = turn * p; face = turn * n;
  float near = 1.0 / (1.0 - p.z * place.z * 0.9);
  vec2 q = place.xy + p.xy * place.z * near;
  gl_Position = vec4(q.x / aspect * 2.0 - 1.0, q.y * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 at;
in vec3 face;
in float seed, soft, fade;
out vec4 color;
${NOISE}
void main() {
  float r = length(at), a = atan(at.x, at.y), side = abs(a);
  // 銀杏の葉：扇の縁は細かく波うち、真ん中に切れこみが入る
  float edge = 1.0 - 0.09 * a * a + 0.030 * sin(a * 15.0 + seed * 3.0) + 0.018 * sin(a * 37.0 + seed);
  float spread = 1.10 - 0.55 * smoothstep(0.34, 0.02, r);
  float fan = min(edge - r, (spread - side) * r);
  fan = min(fan, side * r - (r - 0.52 - 0.12 * fract(seed * 1.7)) * 0.15 * step(0.5, r));
  float stalk = min(0.026 + 0.018 * smoothstep(-0.4, -0.82, at.y) - abs(at.x - 0.10 * at.y * at.y * sin(seed * 5.0)), min(at.y + 0.86, 0.10 - at.y));
  float shape = max(fan, stalk), blur = max(fwidth(shape), soft);
  float cover = smoothstep(-blur, blur, shape) * fade;
  if (cover < 0.004) discard;
  bool front = gl_FrontFacing;
  vec3 n = normalize(front ? face : -face);
  float light = 0.70 + 0.42 * max(0.0, dot(n, normalize(vec3(-0.35, 0.62, 0.70))));
  // 根もとから広がる葉脈
  float veins = 0.5 + 0.5 * sin(a * 64.0 + 1.5 * sin(r * 9.0 + seed));
  veins = mix(1.0, veins, smoothstep(0.12, 0.40, r) * (1.0 - smoothstep(0.0, 0.05, soft)));
  vec3 gold = mix(vec3(0.80, 0.50, 0.06), vec3(0.93, 0.69, 0.16), smoothstep(0.05, 0.95, r + 0.16 * sin(seed * 11.0)));
  if (!front) gold = mix(gold, vec3(0.93, 0.78, 0.40), 0.5);
  gold *= light * (0.88 + 0.14 * veins);
  // 縁だけ、墨をにじませたように沈む
  gold *= 1.0 - 0.34 * smoothstep(0.075, 0.0, fan) * step(0.0, fan);
  if (fan < stalk) gold = vec3(0.60, 0.38, 0.07) * light;
  color = vec4(gold * cover, cover);
}`;

/** 1 枚の葉の場所と向き。size は画面の高さに対する大きさ、blur は 0〜1（手前と奥のぼけ）、alpha は 0〜1 */
export interface Leaf { x: number; y: number; size: number; rx: number; ry: number; rz: number; seed: number; blur: number; alpha: number }

/** 葉をまとめて描く。動かし方は、move に任せる */
export function leaves(gl: WebGL2RenderingContext, most: number, move: (now: Moment) => readonly Leaf[]): Painter {
  const program = link(gl, VERTEX, FRAGMENT), shape = gl.createVertexArray(), [corners, order, live] = [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()];
  const data = new Float32Array(most * 8), grid: number[] = [], faces: number[] = [];
  for (let j = 0; j <= GRID; j++) for (let i = 0; i <= GRID; i++) {
    grid.push(i / GRID * 2.1 - 1.05, j / GRID * 1.98 - 0.9);
    if (i < GRID && j < GRID) { const k = j * (GRID + 1) + i; faces.push(k, k + 1, k + GRID + 1, k + 1, k + GRID + 2, k + GRID + 1); }
  }
  let bound = false;
  return {
    ready: program.ready,
    draw(_, now) {
      const all = move(now), count = Math.min(most, all.length);
      if (!count) return;
      const old = gl.getParameter(gl.VERTEX_ARRAY_BINDING), put = program.use();
      gl.bindVertexArray(shape);
      if (!bound) {
        bound = true;
        gl.bindBuffer(gl.ARRAY_BUFFER, corners);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW);
        const plane = gl.getAttribLocation(program.id, 'plane');
        gl.enableVertexAttribArray(plane);
        gl.vertexAttribPointer(plane, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, live);
        gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
        for (const [name, from] of [['place', 0], ['spin', 16]] as const) {
          const at = gl.getAttribLocation(program.id, name);
          gl.enableVertexAttribArray(at);
          gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 32, from);
          gl.vertexAttribDivisor(at, 1);
        }
      }
      for (let i = 0; i < count; i++) {
        const l = all[i];
        // ぼけと濃さは、1 つの数にまとめて渡す
        data.set([l.x, l.y, l.size, Math.round(l.blur * 40) + Math.min(0.98, Math.max(0, l.alpha * 0.98)), l.rx, l.ry, l.rz, l.seed], i * 8);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, live);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, count * 8));
      gl.uniform1f(put('aspect'), now.aspect);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawElementsInstanced(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0, count);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(old);
    },
  };
}

const rand = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

/** 風に乗って、画面を渡っていく葉。表紙に多く、読む章では、2〜3 枚だけにする。clear は、文章の上など、葉を薄くする所（0〜1） */
export function drifting(count: number, share: (now: Moment) => number, clear: (now: Moment, x: number, y: number) => number = () => 1) {
  const all = Array.from({ length: count }, (_, i) => {
    const deep = rand(i + 5) ** 1.7;
    return { x: rand(i) * 2, y: rand(i + 40), size: 0.016 + deep * 0.046, rx: rand(i + 80) * 6, ry: rand(i + 120) * 6, rz: rand(i + 160) * 6, seed: rand(i + 200) * 10, blur: deep > 0.62 ? (deep - 0.62) * 1.7 : 0, alpha: 0, vx: 0, vy: 0, deep };
  });
  let last = 0;
  return (now: Moment) => {
    const dt = Math.min(0.05, now.clock - last), seen = share(now) * count, [mx, my] = [(now.pointer[0] + 1) / 2 * now.aspect, (now.pointer[1] + 1) / 2];
    last = now.clock;
    all.forEach((l, i) => {
      const w = wind.blow, sway = Math.sin(now.clock * (0.9 + l.seed * 0.13) + l.seed * 7);
      const d2 = (l.x - mx) ** 2 + (l.y - my) ** 2, push = Math.exp(-d2 * 22) * 0.9;
      const goal = [(0.05 + w * 0.15) * (0.5 + l.deep) + push * wind.stir[0] * 0.5, -0.028 - l.deep * 0.03 + sway * 0.03 + push * wind.stir[1] * 0.5];
      const ease = 1 - Math.exp(-dt * 2.6);
      l.vx += (goal[0] - l.vx) * ease; l.vy += (goal[1] - l.vy) * ease;
      l.x += l.vx * dt; l.y += l.vy * dt;
      const fast = 0.5 + Math.abs(w) * 0.7 + push * 3;
      l.rx += dt * (0.7 + l.seed * 0.06) * fast; l.ry += dt * (0.5 + (l.seed % 3) * 0.24) * fast; l.rz += dt * sway * 0.7;
      const pad = l.size * 1.4;
      if (l.x > now.aspect + pad) { l.x = -pad; l.y = 0.12 + rand(i + now.clock) * 0.98; } else if (l.x < -pad) l.x = now.aspect + pad;
      if (l.y < -pad) { l.y = 1 + pad; l.x = rand(i + now.clock) * now.aspect; } else if (l.y > 1 + pad) l.y = -pad;
      l.alpha += ((i < seen ? clear(now, l.x, l.y) : 0) - l.alpha) * (dt ? 1 - Math.exp(-dt * 1.8) : 1);
    });
    return all.filter(l => l.alpha > 0.01);
  };
}
