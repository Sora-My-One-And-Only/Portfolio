import { link, SCREEN_VERTEX } from '../finale/gl';

/**
 * 作品や記事の絵を、ペンの下書きに直す。読みこんだときに 1 度だけ、端末の側で作るので、作品を足しても、線画を用意しなくてよい。
 * 1. 細かい模様をならす（面を平らにする） → 2. 明るさの境目の向きを調べる → 3. 向きと直角に、明るさの差を取る → 4. 向きにそって線をつなぎ、暗い所に斜線を入れる
 * 出来上がりは、赤が輪郭の線、緑が影の斜線（どちらも墨の濃さ）
 */

const HEAD = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D source, second;
uniform vec2 one;
`;
/** 面を平らにする（桑原のフィルター）。まわりの 4 つの升のうち、いちばんむらの少ない所の色にする。境目はぼけない */
const FLAT = `${HEAD}
void main() {
  vec3 best = vec3(0.0); float least = 1e3;
  for (int k = 0; k < 4; k++) {
    vec2 way = vec2(k % 2 == 0 ? -1.0 : 1.0, k < 2 ? -1.0 : 1.0);
    vec3 sum = vec3(0.0); float a = 0.0, b = 0.0;
    for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) {
      vec3 c = texture(source, uv + way * vec2(i, j) * one).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114));
      sum += c; a += l; b += l * l;
    }
    float uneven = b / 16.0 - a * a / 256.0;
    if (uneven < least) { least = uneven; best = sum / 16.0; }
  }
  float l = pow(dot(best, vec3(0.299, 0.587, 0.114)), 0.6);
  color = vec4(l, l, l, 1.0);
}`;
/** 明るさの境目の向き（構造テンソル）。青には、境目の強さを入れておく */
const WAYS = `${HEAD}
float at(float x, float y) { return texture(source, uv + vec2(x, y) * one).r; }
void main() {
  float x = (at(1.0, -1.0) + 2.0 * at(1.0, 0.0) + at(1.0, 1.0) - at(-1.0, -1.0) - 2.0 * at(-1.0, 0.0) - at(-1.0, 1.0)) * 0.25;
  float y = (at(-1.0, 1.0) + 2.0 * at(0.0, 1.0) + at(1.0, 1.0) - at(-1.0, -1.0) - 2.0 * at(0.0, -1.0) - at(1.0, -1.0)) * 0.25;
  float far = length(vec2(x, y)), keep = far > 1e-4 ? sqrt(far) / far : 0.0;
  vec2 d = vec2(x, y) * keep;
  color = vec4(d.x * d.x, d.y * d.y, d.x * d.y * 0.5 + 0.5, min(1.0, far * 3.0));
}`;
/** 境目にそった向き。まわりとならして、線がばらけないようにする */
const ALONG = `
vec2 along(vec2 p) {
  vec4 t = vec4(0.0);
  for (int i = 0; i < 5; i++) t += textureLod(second, p + (i == 0 ? vec2(0.0) : vec2(i < 3 ? 5.0 : -5.0, i % 2 == 0 ? 5.0 : -5.0)) * one, 2.6);
  t *= 0.2;
  float e = t.x, g = t.y, f = t.z * 2.0 - 1.0, big = 0.5 * (e + g + sqrt((e - g) * (e - g) + 4.0 * f * f));
  vec2 v = vec2(big - e, -f);
  return dot(v, v) > 1e-9 ? normalize(v) : vec2(0.0, 1.0);
}`;
/** 向きと直角に、細い窓と広い窓の明るさの差を取る。暗いほうの縁に線が立つ */
const EDGES = `${HEAD}${ALONG}
void main() {
  vec2 t = along(uv), n = vec2(-t.y, t.x) * one;
  float a = 0.0, b = 0.0, wa = 0.0, wb = 0.0;
  for (int i = -5; i <= 5; i++) {
    float x = float(i), l = texture(source, uv + n * x).r, u = exp(-x * x / 2.2), v = exp(-x * x / 9.0);
    a += l * u; wa += u; b += l * v; wb += v;
  }
  color = vec4(clamp(0.5 + (a / wa - 0.992 * b / wb) * 3.0, 0.0, 1.0));
}`;
const LINES = `${HEAD}${ALONG}
uniform sampler2D tone;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
/** 斜めの線の並び。1 本ずつ、始まりと終わりと太さが違う */
float hatch(vec2 p, float a, float gap, float dark, float seed) {
  float c = cos(a), s = sin(a); vec2 q = vec2(c * p.x + s * p.y, c * p.y - s * p.x);
  q.y += (noise(q * 0.012 + seed) - 0.5) * gap * 1.6;
  float row = floor(q.y / gap), off = abs(fract(q.y / gap) - 0.5) * gap, long_ = noise(vec2(q.x * 0.016 + row * 7.31, row + seed));
  float wide = mix(0.35, 1.05, dark) * (0.75 + 0.5 * noise(vec2(q.x * 0.05, row * 3.1)));
  return smoothstep(wide + 0.55, wide - 0.45, off) * smoothstep(0.62, 0.42, long_ - dark * 0.35);
}
void main() {
  // 線の向きにそって、前後へたどりながらならす
  float sum = texture(source, uv).r, w = 1.0;
  for (int side = -1; side <= 1; side += 2) {
    vec2 p = uv, t = along(uv) * float(side);
    for (int i = 1; i <= 9; i++) {
      p += t * one * 1.2;
      vec2 next = along(p); t = dot(next, t) < 0.0 ? -next : next;
      float k = exp(-float(i * i) / 34.0);
      sum += texture(source, p).r * k; w += k;
    }
  }
  float d = (sum / w - 0.5) / 3.0, busy = textureLod(second, uv, 4.5).a * 0.6 + textureLod(second, uv, 5.5).a * 0.4;
  float edge = smoothstep(0.0012, -0.0085, d) * smoothstep(0.022, 0.060, textureLod(second, uv, 2.0).a + busy * 0.12);
  vec2 px = uv / one;
  float l = textureLod(tone, uv, 2.5).r, near = smoothstep(0.035, 0.15, busy), dark = 1.0 - l;
  float shade = hatch(px, -0.80, 6.5, smoothstep(0.42, 0.85, dark), 3.0) * smoothstep(0.40, 0.52, dark);
  shade = max(shade, hatch(px, -0.32, 7.5, smoothstep(0.62, 0.95, dark), 11.0) * smoothstep(0.62, 0.72, dark));
  color = vec4(edge, shade * near, 0.0, 1.0);
}`;

export interface Drawing { /** もとの絵 */ paint: WebGLTexture; /** 赤が輪郭、緑が斜線 */ lines: WebGLTexture; width: number; height: number }

export function sketcher(gl: WebGL2RenderingContext) {
  const steps = [FLAT, WAYS, EDGES, LINES].map(source => link(gl, SCREEN_VERTEX, source));
  const blank = (w: number, h: number) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(Math.max(w, h))), gl.RGBA8, w, h);
    soft();
    return texture;
  };
  const soft = () => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const name of [gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, name, gl.LINEAR);
    for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
  };
  return {
    ready: () => steps.every(step => step.ready()),
    /** source は、もとの絵。width は、線画の横の画素数 */
    draw(source: TexImageSource & { width: number; height: number }, width: number): Drawing {
      const height = Math.round(width * source.height / source.width), frame = gl.createFramebuffer(), paint = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, paint);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      soft();
      const kept = gl.getParameter(gl.VERTEX_ARRAY_BINDING) as WebGLVertexArrayObject | null, plain = gl.createVertexArray();
      gl.bindVertexArray(plain);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.viewport(0, 0, width, height);
      const pass = (i: number, inputs: Record<string, WebGLTexture>) => {
        const out = blank(width, height), put = steps[i].use();
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, out, 0);
        Object.entries(inputs).forEach(([name, texture], k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, texture); gl.uniform1i(put(name), k); });
        gl.uniform2f(put('one'), 1 / width, 1 / height);
        gl.uniform1f(put('flip'), 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, out);
        gl.generateMipmap(gl.TEXTURE_2D);
        return out;
      };
      const flat = pass(0, { source: paint }), ways = pass(1, { source: flat }), edges = pass(2, { source: flat, second: ways }), lines = pass(3, { source: edges, second: ways, tone: flat });
      for (const done of [flat, ways, edges]) gl.deleteTexture(done);
      gl.deleteFramebuffer(frame);
      gl.bindVertexArray(kept);
      gl.deleteVertexArray(plain);
      return { paint, lines, width, height };
    },
  };
}
