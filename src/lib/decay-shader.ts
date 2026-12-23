/**
 * 表版の最後の問いかけで、画面の端から染み込んでくる黴と血管のシェーダー。
 * 画像や図形を貼るのではなく、乱れた境界線を少しずつ内側へ進めるので、同じ汚れがつながったまま広がっていく。
 */
const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform vec2 focus;  // 質問の中心。ここだけは読めるように残す
uniform vec2 clear;  // 残す広さ
uniform float time;
uniform float rage;  // 0〜1。段階が上がるたびに、なめらかに近づく
uniform float shock; // 断った瞬間に 1、すぐに 0 へ戻る
uniform float beat;  // 鼓動
uniform float dark;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= 0.5; }
  return v;
}
/** 細い筋。0 に近いほど筋の中心。傾きで割って、なだらかな所でも太い塊にならないようにする */
float crease(vec2 p) {
  float v = noise(p) - 0.5;
  vec2 slope = vec2(noise(p + vec2(0.05, 0.0)) - 0.5 - v, noise(p + vec2(0.0, 0.05)) - 0.5 - v) / 0.05;
  return abs(v) / (length(slope) + 0.22);
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = (gl_FragCoord.xy - 0.5 * size) / min(size.x, size.y);
  vec2 q = vec2(fbm(p * 1.7 + 3.1), fbm(p * 1.7 + vec2(8.2, 1.7)));
  float n = fbm(p * 2.6 + q * 2.4 + time * 0.006);

  // 端からの近さ（中心 0、辺の中央 1、四角はそれ以上）
  vec2 b = abs(uv - 0.5) * 2.0;
  float edge = pow(pow(b.x, 3.0) + pow(b.y, 3.0), 1.0 / 3.0);
  float depth = edge + (n - 0.5) * 1.15 - mix(1.34, 0.5, rage);

  // 黴：濃淡のある本体、染みが乾いた輪、先に飛んだ細かい点
  float body = smoothstep(0.0, 0.42, depth);
  float mottled = body * (0.62 + 0.55 * fbm(p * 11.0 + q * 3.0));
  float ring = smoothstep(-0.004, 0.008, depth) * smoothstep(0.05, 0.008, depth);
  float inner = smoothstep(0.17, 0.18, depth) * smoothstep(0.215, 0.18, depth) * 0.5;
  float specks = smoothstep(0.64, 0.72, fbm(p * 27.0 + q * 11.0)) * smoothstep(-0.3, 0.12, depth) * 0.8;

  // 上から壁を伝った跡。細い縦の筋の束で、下へ行くほど薄くなる
  float lane = fbm(vec2(p.x * 7.0 + q.y * 0.5, 2.0));
  float reach = (1.0 - uv.y) / max(0.001, rage * (0.35 + lane * 1.1));
  float run = pow(fbm(vec2(p.x * 34.0 + q.x * 0.9, p.y * 0.9)), 2.2) * smoothstep(1.0, 0.1, reach) * smoothstep(0.42, 0.62, lane) * 2.1;

  // 血管：黴より先に伸びて、鼓動のたびに太く、赤くなる
  float front = smoothstep(-0.36, 0.02, depth) * smoothstep(0.15, 0.45, rage);
  float wide = 0.012 + 0.02 * beat;
  vec2 w = p + (q - 0.5) * 0.3;
  float vein = smoothstep(wide * 1.5, 0.0, crease(w * 3.1)) + 0.65 * smoothstep(wide * 2.2, 0.0, crease(w * 7.3 + 4.0)) + 0.35 * smoothstep(wide * 3.2, 0.0, crease(w * 15.0 + 9.0));
  vein = min(vein, 1.0) * front * (0.45 + 0.55 * beat) * smoothstep(0.3, 0.6, fbm(p * 2.0 + 11.0) + rage * 0.25);

  // 四角から迫る暗がり。鼓動に合わせて、わずかに縮む
  float gloom = smoothstep(mix(1.05, 0.28, rage) - beat * 0.05 * rage, 1.5, edge + (n - 0.5) * 0.25) * mix(0.45, 1.0, rage);

  float stain = clamp(mottled * 0.92 + ring * 0.55 + inner * 0.4 + specks + run * 0.75, 0.0, 1.0);
  vec2 away = (gl_FragCoord.xy - focus) / clear;
  float keep = mix(0.22, 1.0, smoothstep(0.7, 1.9, length(away)));
  stain *= keep;
  vein *= keep;
  gloom *= mix(0.6, 1.0, keep);

  vec3 mold = mix(vec3(0.075, 0.05, 0.04), vec3(0.16, 0.055, 0.045), dark);
  vec3 rust = mix(vec3(0.2, 0.075, 0.04), vec3(0.3, 0.09, 0.06), dark);
  vec3 color = mix(mold, rust, clamp(ring + inner + run * 0.6 + (n - 0.5) * 0.8, 0.0, 1.0));
  float grain = hash(gl_FragCoord.xy + fract(time * 7.0) * 91.0);

  float a = stain * 0.9;
  vec3 c = color * a;
  c = mix(c, vec3(0.42, 0.015, 0.03), vein * 0.85); a = mix(a, 1.0, vein * 0.8);
  c *= 1.0 - gloom * 0.88; a = a + (1.0 - a) * gloom * 0.93;
  // 粒子は、暗いところほどざらつかせる
  a = clamp(a + (grain - 0.5) * 0.13 * (0.25 + rage), 0.0, 1.0);
  a = mix(a, 1.0, shock); c *= 1.0 - shock;
  gl_FragColor = vec4(min(c, vec3(a)), a);
}`;

const UNIFORMS = ['size', 'focus', 'clear', 'time', 'rage', 'shock', 'beat', 'dark'] as const;

/** 使えない端末では null を返す */
export function createDecay(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('decay shader', gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(UNIFORMS.map(name => [name, gl.getUniformLocation(program, name)]));

  return {
    draw(values: Record<typeof UNIFORMS[number], number | readonly [number, number]>) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      for (const name of UNIFORMS) {
        const value = values[name];
        if (typeof value === 'number') gl.uniform1f(at[name], value);
        else gl.uniform2f(at[name], value[0], value[1]);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}
