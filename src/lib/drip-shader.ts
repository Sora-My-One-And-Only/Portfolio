import type { Drop } from './drips';

/**
 * しずくを、ふくらみのある液体として描く。
 * 1 回目で、しずくごとの厚みを足し合わせた「高さの地図」を作り、2 回目で、その傾きから光と縁の濃さを決める。
 * 厚みを足すので、触れ合ったしずくは、境目なくつながって見える。
 */
const HEIGHT_VERTEX = `
attribute vec2 at; attribute vec2 local; attribute vec2 kind; attribute vec2 warp;
uniform vec2 size;
varying vec2 p; varying vec2 k; varying vec2 w;
void main() { p = local; k = kind; w = warp; gl_Position = vec4(at.x / size.x * 2.0 - 1.0, 1.0 - at.y / size.y * 2.0, 0.0, 1.0); }`;
const HEIGHT_FRAGMENT = `
precision mediump float;
varying vec2 p; varying vec2 k; varying vec2 w; // k = 上の細さと厚み、w = ゆがみのくせと強さ
void main() {
  float up = max(0.0, -p.y);
  float d = length(vec2(p.x / mix(1.0, 0.22, up * k.x), p.y));
  // きれいな円だと玉に見えるので、しずくごとに輪郭をゆがめる
  float turn = atan(p.y, p.x);
  d *= 1.0 + w.y * (0.8 + sin(turn * 2.0 + w.x) * 0.55 + sin(turn * 3.0 + w.x * 2.7) * 0.4 + sin(turn * 5.0 + w.x * 4.1) * 0.18);
  float h = max(0.0, 1.0 - d * d);
  gl_FragColor = vec4(h * sqrt(h) * k.y);
}`;
const LIGHT_VERTEX = 'attribute vec2 p; varying vec2 uv; void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }';
const LIGHT_FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D map;
uniform vec2 px;
uniform float ink; // 0 = ほとんど水、1 = 溶けた文字で濁っている
uniform float dark;
float at(vec2 o) { return texture2D(map, uv + o * px).r; }
void main() {
  float h = at(vec2(0.0));
  float body = smoothstep(0.17, 0.25, h);
  // 紙に落ちる、下へずれた淡い影
  float shade = smoothstep(0.24, 0.7, at(vec2(-0.6, 2.4))) * (1.0 - body) * mix(0.2, 0.1, dark);
  vec2 slope = vec2(at(vec2(1.5, 0.0)) - at(vec2(-1.5, 0.0)), at(vec2(0.0, 1.5)) - at(vec2(0.0, -1.5)));
  vec3 n = normalize(vec3(-slope * 4.2, 1.0));
  float spec = pow(max(0.0, dot(n, normalize(vec3(-0.42, 0.62, 0.72)))), 46.0);
  // 上から入った光が、しずくの底に集まる
  float pool = smoothstep(0.15, 0.85, -n.y) * smoothstep(0.2, 0.5, h);
  float rim = 1.0 - smoothstep(0.2, 0.62, h);
  vec3 liquid = mix(vec3(0.17, 0.165, 0.155), vec3(0.05, 0.044, 0.042), ink);
  // 暗いページでは、溶けた文字のほうが白い
  liquid = mix(liquid, mix(vec3(0.3), vec3(0.5, 0.49, 0.46), ink), dark);
  vec3 lit = mix(vec3(0.95, 0.93, 0.88), vec3(0.86, 0.85, 0.8), dark);
  float a = body * mix(0.16 + 0.42 * rim, mix(0.56, 0.3, dark) + 0.38 * rim, ink);
  vec3 c = liquid * a;
  float glow = body * (spec * 0.95 + pool * mix(0.36, 0.24, ink));
  c = c * (1.0 - glow) + lit * glow;
  a = a + (1.0 - a) * glow;
  a = a + (1.0 - a) * shade;
  gl_FragColor = vec4(c, a);
}`;

const CORNERS = [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]] as const;
/** 1 つの角の値：画面の位置 2、しずくの中の位置 2、形 2、ゆがみ 2 */
const STRIDE = 8;

/** しずくの形。落ちている間は細長く、当たった瞬間は横につぶれ、垂れている間は上が細く尾を引く */
function shapeOf({ r, vy, land, squash }: Drop) {
  if (land !== undefined) return { rx: r * 0.5, ry: r * 3.2, taper: 1, thick: 1, warp: 0 };
  const pull = Math.min(1, vy / 130);
  const flat = squash * squash * 0.5;
  // 高さの地図では、縁のほうが切り捨てられるので、半径より大きく描く。
  return { rx: r * 1.35 * (1 - pull * 0.12 + flat), ry: r * 1.35 * (1 + pull * 1.1 - flat * 0.6), taper: 0.2 + pull * 0.6, thick: Math.min(1, 0.5 + r / 22), warp: 0.13 * (1 - pull * 0.6) };
}

/** 使えない端末では null を返す */
export function createDripPainter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const link = (vertex: string, fragment: string) => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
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
  const screen = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, screen);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const map = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, map);
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  }
  const frame = gl.createFramebuffer();
  let made = '';
  gl.blendFunc(gl.ONE, gl.ONE);

  const feed = (program: WebGLProgram, names: readonly string[], stride: number) => names.forEach((name, i) => {
    const place = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, 2, gl.FLOAT, false, stride * 4, i * 8);
  });
  const at = (program: WebGLProgram, name: string) => gl.getUniformLocation(program, name);
  const spots = { size: at(height, 'size'), px: at(light, 'px'), ink: at(light, 'ink'), dark: at(light, 'dark') };

  return {
    /** scale は、CSS の 1px を何画素で描くか */
    draw(list: readonly Drop[], scale: number, ink: number, dark: boolean) {
      const { width, height: tall } = canvas;
      if (made !== `${width}x${tall}`) {
        made = `${width}x${tall}`;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, tall, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
      }
      const data = new Float32Array(list.length * 2 * CORNERS.length * STRIDE);
      let i = 0;
      /** foot は、下をどこまで描くか（1 で下の端まで） */
      const put = (x: number, y: number, rx: number, ry: number, foot: number, ...rest: number[]) => {
        for (const [cx, corner] of CORNERS) {
          const cy = corner > 0 ? foot : corner;
          data.set([x + cx * rx, y + cy * ry, cx, cy, ...rest], i);
          i += STRIDE;
        }
      };
      for (const drop of list) {
        const { rx, ry, taper, thick, warp } = shapeOf(drop);
        // 尾は上へだけ伸ばし、下の端の位置は変えない。
        put(drop.x, drop.y - (ry - rx) * 0.5, rx, ry, 1, taper, thick, drop.sway, warp);
        // 垂れてきた跡。しずくの中から始まって、上ほど細く、薄くなる。
        if (drop.run > drop.r) put(drop.x, drop.y - drop.r * 0.4, drop.r * 0.8, drop.run + drop.r, 0.05, 1, 0.4, drop.sway, 0);
      }
      gl.viewport(0, 0, width, tall);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.useProgram(height);
      gl.uniform2f(spots.size, width / scale, tall / scale);
      gl.bindBuffer(gl.ARRAY_BUFFER, drops);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW);
      feed(height, ['at', 'local', 'kind', 'warp'], STRIDE);
      gl.drawArrays(gl.TRIANGLES, 0, i / STRIDE);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.BLEND);
      gl.useProgram(light);
      gl.uniform2f(spots.px, scale / width, scale / tall);
      gl.uniform1f(spots.ink, ink);
      gl.uniform1f(spots.dark, Number(dark));
      gl.bindBuffer(gl.ARRAY_BUFFER, screen);
      feed(light, ['p'], 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}
