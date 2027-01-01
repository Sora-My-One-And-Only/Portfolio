import { compactGraphics } from '../graphics';
import { link, NOISE } from '../finale/gl';
import { wind } from '../ghost/wind';
import type { Painter } from './runner';

const BLADES = compactGraphics() ? 148 : 230;
/** 1 本の草の、節の数 */
const KNOTS = compactGraphics() ? 7 : 10;

const VERTEX = `#version 300 es
precision highp float;
in vec4 one;
in vec2 two;
uniform float aspect, clock, tall, blow, drawn, spare;
uniform vec4 stir;
out vec2 at;
out float near, seed;
${NOISE}
void main() {
  float h = float(gl_VertexID / 2) / ${KNOTS - 1}.0, side = float(gl_VertexID % 2) * 2.0 - 1.0;
  // one：場所（0〜1）・手前か奥か（0〜1）・背丈・はじめの傾き　two：太さ・ずれ
  near = one.y; seed = two.y; at = vec2(side, h);
  float x = (one.x * 1.16 - 0.08) * aspect, foot = mix(0.055, -0.055, near);
  // 突風は、左から右へ、草の上を渡っていく
  float gust = noise(vec2(x * 1.3 - clock * (0.55 + 0.4 * abs(blow)), seed * 0.02 + clock * 0.05));
  float lean = one.w + blow * (0.16 + 0.62 * gust) + 0.05 * sin(clock * (1.7 + seed * 0.07) + seed * 9.0);
  // マウスの通った所は、押し分けられる
  float d = distance(vec2(x, foot + tall * 0.5), stir.xy);
  lean += stir.z * 0.55 * exp(-d * d * 26.0);
  // お礼の章では、左下の署名の前に、草を生やさない
  float size = tall * one.z * mix(0.62, 1.0, near) * drawn * mix(1.0, smoothstep(0.17, 0.30, one.x), spare), a = lean * 1.35;
  // 根もとは立ち、先へ行くほど曲がる
  vec2 p = vec2(x, foot) + size * h * vec2(sin(a * h), cos(a * h * 0.92));
  vec2 way = normalize(vec2(sin(a * h * 1.8), cos(a * h * 1.8)));
  p += vec2(way.y, -way.x) * side * two.x * mix(0.55, 1.0, near) * pow(1.0 - h * 0.985, 0.72);
  gl_Position = vec4(p.x / aspect * 2.0 - 1.0, p.y * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 at;
in float near, seed;
out vec4 color;
${NOISE}
void main() {
  // 筆の毛の筋：先へ行くほど、墨が切れる
  float hair = noise(vec2(at.x * 2.6 + seed * 7.0, at.y * 5.0 + seed)), dry = smoothstep(0.35, 1.05, at.y) * 0.8;
  float ink = smoothstep(dry - 0.12, dry + 0.10, hair) * smoothstep(1.02, 0.72, abs(at.x));
  ink *= mix(0.20, 0.94, near * near);
  color = vec4(vec3(0.082, 0.075, 0.059) * ink, ink);
}`;

/** 画面の下の縁に生える草。1 本が 1 筆で、風になびく。tall は背丈（画面の高さに対する割合） */
export function grass(gl: WebGL2RenderingContext, tall: (chapter: number, aside: number) => number, drawn: () => number, spare: (chapter: number) => number): Painter {
  const program = link(gl, VERTEX, FRAGMENT), data = new Float32Array(BLADES * 6);
  const rand = (n: number) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
  for (let i = 0; i < BLADES; i++) {
    // 奥から手前へ並べて、手前の濃い草を、あとから重ねる。株ごとに寄せて、すき間も作る
    const near = i / BLADES, clump = Math.floor(rand(i) * 17) / 17;
    data.set([(clump + (rand(i + 300) ** 2 - 0.3) * 0.11 + 1) % 1, near, 0.38 + rand(i + 600) ** 2 * 0.72, (rand(i + 900) - 0.42) * 0.5, 0.0016 + rand(i + 1200) ** 2 * 0.0042, i % 97], i * 6);
  }
  const shape = gl.createVertexArray(), buffer = gl.createBuffer();
  let bound = false;
  return {
    ready: program.ready,
    draw(_, now) {
      const height = tall(now.chapter, now.aside);
      if (height < 0.004) return;
      const old = gl.getParameter(gl.VERTEX_ARRAY_BINDING), put = program.use();
      gl.bindVertexArray(shape);
      if (!bound) {
        bound = true;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        for (const [name, size, from] of [['one', 4, 0], ['two', 2, 16]] as const) {
          const place = gl.getAttribLocation(program.id, name);
          gl.enableVertexAttribArray(place);
          gl.vertexAttribPointer(place, size, gl.FLOAT, false, 24, from);
          gl.vertexAttribDivisor(place, 1);
        }
      }
      gl.uniform1f(put('aspect'), now.aspect);
      gl.uniform1f(put('clock'), now.clock);
      gl.uniform1f(put('tall'), height);
      gl.uniform1f(put('blow'), wind.blow);
      gl.uniform1f(put('drawn'), drawn());
      gl.uniform1f(put('spare'), spare(now.chapter));
      gl.uniform4f(put('stir'), (now.pointer[0] + 1) / 2 * now.aspect, (now.pointer[1] + 1) / 2, wind.stir[0], 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, KNOTS * 2, BLADES);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(old);
    },
  };
}
