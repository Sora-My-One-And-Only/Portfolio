/** WebGL2 の下ごしらえ。どの幕切れの絵も、ここから作る */
export type Uniforms = (name: string) => WebGLUniformLocation | null;
export interface Program { use: () => Uniforms; id: WebGLProgram; /** 組み立て終わったか。まちがいがあれば、エラーを投げる */ ready: () => boolean }
export interface Target { texture: WebGLTexture; frame: WebGLFramebuffer; width: number; height: number; /** 大きさが変わると、描いたものは消える。消えたら true */ resize: (width: number, height: number) => boolean }

/** 0〜1 の乱数・なめらかなむら。どのシェーダーでも同じものを使う */
export const NOISE = `
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 hash3(float n) { return fract(sin(vec3(n * 91.7, n * 47.3 + 1.7, n * 73.1 + 4.1)) * vec3(43758.5, 22578.1, 19642.3)); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; } return v / 0.9375; }
`;

/** 画面いっぱいの三角形。uv は左上が (0, 0)。材料になる絵は 1 行目を上にして持ち、画面へ出すときだけ上下を返す（flip） */
export const SCREEN_VERTEX = `#version 300 es
uniform float flip;
out vec2 uv; void main() { vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0); uv = vec2(p.x, flip > 0.5 ? -p.y : p.y) * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

/**
 * たくさんの小さな光の粒。1 粒を、三角形 2 枚（頂点 CORNERS つ）の四角で描く：mote() が何粒めか、corner() がその四隅（-1〜1。上が正）。
 * 点（gl.POINTS）では描かない。Windows では、1 粒ずつ幾何シェーダーで四角に広げることになり、CPU に付いた小さな GPU では、数が多いとドライバーごと止まって、画面が何秒も固まる
 */
export const CORNERS = 6;
export const MOTE = `
int mote() { return gl_VertexID / ${CORNERS}; }
vec2 corner() { int k = gl_VertexID % ${CORNERS}; return vec2(k == 1 || k > 3 ? 1.0 : -1.0, k == 2 || k == 3 || k == 5 ? 1.0 : -1.0); }
`;

export function link(gl: WebGL2RenderingContext, vertex: string, fragment: string): Program {
  // 終わる前に結果を尋ねると、組み立てが済むまで画面が固まる。頼む前に開いておくこと：あとから開くと、済んだかを尋ねるたびに、GPU の仕事が片づくまで待たされる
  const quick = gl.getExtension('KHR_parallel_shader_compile');
  const id = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(id, shader);
  }
  gl.linkProgram(id);
  const places = new Map<string, WebGLUniformLocation | null>();
  let done = false;
  return {
    id,
    ready() {
      // 毎コマ尋ねる所があるので、一度できあがったら、もう尋ねない
      if (done) return true;
      if (quick && !gl.getProgramParameter(id, quick.COMPLETION_STATUS_KHR)) return false;
      if (gl.getProgramParameter(id, gl.LINK_STATUS)) return done = true;
      const why = gl.getAttachedShaders(id)?.map(shader => gl.getShaderInfoLog(shader)).join('\n');
      throw Error(`finale shader: ${gl.getProgramInfoLog(id)} ${why}`);
    },
    use() {
      gl.useProgram(id);
      return (name) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(id, name));
        return places.get(name)!;
      };
    },
  };
}

function smooth(gl: WebGL2RenderingContext) {
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  }
}

/** 描いたものを、次の絵の材料に使うための画面。上下は uv と同じ（1 行目が上） */
export function target(gl: WebGL2RenderingContext, width: number, height: number): Target {
  const texture = gl.createTexture();
  const frame = gl.createFramebuffer();
  const made: Target = {
    texture, frame, width: 0, height: 0,
    resize(w, h) {
      if (made.width === w && made.height === h) return false;
      [made.width, made.height] = [w, h];
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      return true;
    },
  };
  made.resize(width, height);
  smooth(gl);
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return made;
}

/** 絵を 1 枚読ませる。keyed は、透けた所のある絵（縁に白や黒がにじまないよう、先に濃さを掛けておく） */
export function picture(gl: WebGL2RenderingContext, source: TexImageSource, keyed = false) {
  const texture = gl.createTexture();
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, keyed);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  smooth(gl);
  if (keyed) {
    // 小さく描いたときに、掌紋がちらつかないようにする。
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }
  return texture;
}
