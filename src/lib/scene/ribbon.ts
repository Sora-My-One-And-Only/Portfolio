import { link, type Uniforms } from '../finale/gl';

/**
 * 折れ線に幅を付けた、帯を描く（毛糸や、クレヨンの線）。場所は、画面の点（真ん中が 0、高さの半分が 1）。
 * 色は、それぞれのシェーダーが、way（幅の中の位置 -1〜1 と、はじめからの長さ）から決める
 */
export type Point = readonly [number, number];

const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec4 spot;
uniform float aspect;
uniform vec2 shift;
out vec2 way;
void main() { way = spot.zw; gl_Position = vec4((spot.x + shift.x) / aspect, spot.y + shift.y, 0.0, 1.0); }`;

/** 折れ線の点 1 つから、帯の両側の頂点 2 つを作る。half は、幅の半分 */
export function band(points: readonly Point[], half: number) {
  const out = new Float32Array(points.length * 8);
  let run = 0;
  points.forEach(([x, y], k) => {
    const [ax, ay] = points[Math.max(0, k - 1)], [bx, by] = points[Math.min(points.length - 1, k + 1)], long = Math.hypot(bx - ax, by - ay) || 1;
    if (k) run += Math.hypot(x - ax, y - ay);
    const [nx, ny] = [(ay - by) / long * half, (bx - ax) / long * half];
    out.set([x + nx, y + ny, -1, run, x - nx, y - ny, 1, run], k * 8);
  });
  return out;
}

export function ribbon(gl: WebGL2RenderingContext, fragment: string) {
  const program = link(gl, VERTEX, fragment), buffer = gl.createBuffer(), array = gl.createVertexArray();
  let others: WebGLVertexArrayObject | null | undefined;
  /** 頂点の置き場所は、この帯だけのもの。景色のほうの設定を変えないよう、使い終わったら戻す */
  function own(work: () => void) {
    if (others === undefined) others = gl.getParameter(gl.VERTEX_ARRAY_BINDING) as WebGLVertexArrayObject | null;
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    work();
    gl.bindVertexArray(others);
  }
  return {
    ready: program.ready,
    fill(data: Float32Array) {
      own(() => {
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      });
    },
    /** 透けた帯を、上に重ねる。work の中で、uniform を決めて、draw を呼ぶ。from と count は、折れ線の点で数える */
    paint(aspect: number, work: (put: Uniforms, draw: (from: number, count: number) => void) => void) {
      const put = program.use();
      gl.uniform1f(put('aspect'), aspect);
      gl.uniform2f(put('shift'), 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      own(() => work(put, (from, count) => gl.drawArrays(gl.TRIANGLE_STRIP, from * 2, count * 2)));
      gl.disable(gl.BLEND);
    },
  };
}
export type Ribbon = ReturnType<typeof ribbon>;
