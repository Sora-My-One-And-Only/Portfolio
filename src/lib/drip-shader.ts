import type { Drop } from './drips';

/**
 * しずくを、厚みのある液体として描く。
 * 1 回目で、しずくごとの厚み（px）を足し合わせた「高さの地図」を作り、2 回目で、その厚みから濃さを、傾きから光を決める。
 * 縁を線で囲まず、薄い所ほど透けるようにする（囲むと、貼りつけた絵に見える）。
 * 厚みを足すので、触れ合ったしずくは、境目なくつながって見える。
 */
const HEIGHT_VERTEX = `#version 300 es
in vec2 at; in vec4 head; in vec4 way;
uniform vec2 size;
out vec2 p; flat out vec4 h; flat out vec4 w;
void main() { p = at; h = head; w = way; gl_Position = vec4(at.x / size.x * 2.0 - 1.0, 1.0 - at.y / size.y * 2.0, 0.0, 1.0); }`;
const HEIGHT_FRAGMENT = `#version 300 es
precision highp float;
in vec2 p; flat in vec4 h; flat in vec4 w; // h = 頭の x・y・半径と筋の長さ、w = くせ・曲がり・伸び
out vec4 thick;
// lib/drips.ts の pathAt と同じ式
float path(float y) { return w.y * (sin(y * 0.009 + w.x) + 0.45 * sin(y * 0.023 + w.x * 2.1)); }
void main() {
  float dx = p.x - h.x - path(p.y);
  float dy = p.y - h.y;
  float r = h.z;
  // 頭。流れている間は、上へなだらかに伸びる
  vec2 q = vec2(dx, dy < 0.0 ? dy * mix(1.0, 0.5, w.z) : dy) / r;
  float turn = atan(q.y, q.x);
  float d = dot(q, q) * (1.0 + (0.16 * sin(turn * 2.0 + w.x) + 0.1 * sin(turn * 3.0 + w.x * 2.7)) * (1.0 - 0.7 * w.z));
  float drop = max(0.0, 1.0 - d) * r * 0.55;
  // 通ったあとに残る筋。上ほど細く、薄い。太さのむらは場所で決まるので、頭が進んでも動かない
  float up = clamp(-dy / max(h.w, 1.0), 0.0, 1.0);
  float wide = r * mix(0.62, 0.2, smoothstep(0.0, 0.5, up)) * (1.0 + 0.22 * sin(p.y * 0.031 + w.x * 3.0)) * (1.0 - 0.75 * up) + 0.6;
  float line = dy < 0.0 && h.w > r ? max(0.0, 1.0 - dx * dx / (wide * wide)) * min(wide, r) * 0.42 * (1.0 - smoothstep(0.7, 1.0, up)) : 0.0;
  thick = vec4((drop + line * (1.0 - clamp(drop / (r * 0.4), 0.0, 1.0))) / SCALE);
}`;
const LIGHT_VERTEX = `#version 300 es
in vec2 p; out vec2 uv; void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
const LIGHT_FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D map;
uniform vec2 px;   // CSS の 1px
uniform float ink; // 0 = ほとんど水、1 = 溶けた文字で濁っている
uniform float dark;
float at(vec2 o) { return texture(map, uv + o * px).r * SCALE; }
void main() {
  float h = at(vec2(0.0));
  vec2 slope = vec2(at(vec2(1.0, 0.0)) - at(vec2(-1.0, 0.0)), at(vec2(0.0, 1.0)) - at(vec2(0.0, -1.0))) * 0.5;
  // 縁からの距離で、1px 分だけなめらかに切る
  float body = clamp(h / max(length(slope), 0.12), 0.0, 1.0);
  float shade = clamp((at(vec2(-0.6, 1.6)) + at(vec2(-1.2, 3.0)) - 0.6) * 0.06, 0.0, 0.16) * (1.0 - body) * mix(1.0, 0.5, dark);
  vec3 n = normalize(vec3(-slope * 1.5, 1.0));
  // 厚い所ほど、光を通さない
  float deep = 1.0 - exp(-h * mix(0.05, 0.62, ink));
  // 暗いページでは、溶けた文字のほうが白い
  vec3 liquid = mix(mix(vec3(0.24, 0.23, 0.22), vec3(0.035, 0.03, 0.032), ink), vec3(0.62, 0.61, 0.57), dark);
  // しずくの中では景色が逆さになる：上の縁は暗く、下の縁に光が集まる
  float top = smoothstep(0.15, 0.95, n.y);
  float low = smoothstep(0.2, 0.95, -n.y);
  float a = max(deep, top * mix(0.34, 0.5, ink));
  vec3 c = liquid * a;
  vec3 lit = mix(vec3(0.97, 0.95, 0.91), vec3(0.93, 0.92, 0.88), dark);
  float shine = smoothstep(0.93, 0.985, dot(n, normalize(vec3(-0.34, 0.5, 0.8)))) * smoothstep(1.2, 3.0, h);
  float glow = clamp(shine * 0.85 + low * mix(0.5, 0.2, ink) + pow(1.0 - n.z, 3.0) * 0.12, 0.0, 1.0);
  c = c * (1.0 - glow) + lit * glow;
  a = a + (1.0 - a) * glow;
  c *= body; a *= body;
  a = a + (1.0 - a) * shade;
  color = vec4(c, a);
}`;

const CORNERS = [[-1, 0], [1, 0], [-1, 1], [-1, 1], [1, 0], [1, 1]] as const;
/** 1 つの角の値：画面の位置 2、頭 4、くせ 4 */
const PARTS = [['at', 2], ['head', 4], ['way', 4]] as const;
const STRIDE = 10;

/** 使えない端末では null を返す */
export function createDripPainter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  // 厚みを 256 段階で持つと、ふくらみに段が見える。細かく持てない端末でだけ、縮めて収める。
  const fine = Boolean(gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float'));
  const link = (vertex: string, fragment: string) => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source.replaceAll('SCALE', fine ? '1.0' : '14.0'));
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
    console.warn('drip shader', gl.getProgramInfoLog(program));
    return null;
  };
  const height = link(HEIGHT_VERTEX, HEIGHT_FRAGMENT);
  const light = link(LIGHT_VERTEX, LIGHT_FRAGMENT);
  if (!height || !light) return null;

  const drops = gl.createBuffer();
  const dropShape = gl.createVertexArray();
  gl.bindVertexArray(dropShape);
  gl.bindBuffer(gl.ARRAY_BUFFER, drops);
  let offset = 0;
  for (const [name, count] of PARTS) {
    const place = gl.getAttribLocation(height, name);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, count, gl.FLOAT, false, STRIDE * 4, offset * 4);
    offset += count;
  }
  const screenShape = gl.createVertexArray();
  gl.bindVertexArray(screenShape);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(light, 'p'));
  gl.vertexAttribPointer(gl.getAttribLocation(light, 'p'), 2, gl.FLOAT, false, 0, 0);

  const map = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, map);
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  }
  const frame = gl.createFramebuffer();
  let made = '';
  gl.blendFunc(gl.ONE, gl.ONE);
  const at = (program: WebGLProgram, name: string) => gl.getUniformLocation(program, name);
  const spots = { size: at(height, 'size'), px: at(light, 'px'), ink: at(light, 'ink'), dark: at(light, 'dark') };

  return {
    /** scale は、CSS の 1px を何画素で描くか */
    draw(list: readonly Drop[], scale: number, ink: number, dark: boolean) {
      const { width, height: tall } = canvas;
      if (made !== `${width}x${tall}`) {
        made = `${width}x${tall}`;
        if (fine) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, tall, 0, gl.RGBA, gl.HALF_FLOAT, null);
        else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, tall, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
      }
      const data = new Float32Array(list.length * CORNERS.length * STRIDE);
      let i = 0;
      for (const { x, y, r, run, phase, bend, vy } of list) {
        if (r < 0.3) continue;
        const half = r * 1.4 + bend * 1.5 + 2;
        const top = y - Math.max(run, r * 2.4) - 2;
        const bottom = y + r * 1.4 + 2;
        for (const [cx, cy] of CORNERS) {
          data.set([x + cx * half, top + cy * (bottom - top), x, y, r, run, phase, bend, Math.min(1, vy / 90), 0], i);
          i += STRIDE;
        }
      }
      gl.viewport(0, 0, width, tall);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.useProgram(height);
      gl.uniform2f(spots.size, width / scale, tall / scale);
      gl.bindVertexArray(dropShape);
      gl.bindBuffer(gl.ARRAY_BUFFER, drops);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, i / STRIDE);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.BLEND);
      gl.useProgram(light);
      gl.uniform2f(spots.px, scale / width, scale / tall);
      gl.uniform1f(spots.ink, ink);
      gl.uniform1f(spots.dark, Number(dark));
      gl.bindVertexArray(screenShape);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}
