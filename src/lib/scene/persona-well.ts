import { PAPER_CUT } from '../persona/paper';
import { stage } from '../persona/stage';
import { ramp, type Moment, type SceneSpec } from './runner';

/**
 * 星形の穴を開けた紙を、何枚も重ねた井戸。上の紙は、下の紙に、くっきりした影を落とす。穴は、ゆっくり外へ広がり続ける。
 * 時計を 1/12 秒に丸めて、動画の原画のように、止まりながら動かす。粒もぼかしも使わない
 */
const SCENE = `#version 300 es
precision highp float;
in vec2 uv;
uniform float aspect, clock, pixel, grown, dim;
uniform vec2 eye, spot, lean;
uniform float size;
uniform int here, there;
out vec4 color;
const float TAU = 6.2831853;
${PAPER_CUT}/** 角の数・へこみ・不ぞろい・回り方 */
vec4 cutOf(int kind) { return kind == 1 ? vec4(7.0, 0.62, 0.9, 0.0) : kind == 2 ? vec4(18.0, 0.8, 0.12, 0.05) : kind == 3 ? vec4(4.0, 0.7071, 0.0, 0.0) : kind == 4 ? vec4(48.0, 0.985, 0.0, 0.0) : vec4(9.0, 0.56, 0.42, 0.03); }
vec3 paper(int kind, float j, vec2 p, float r) {
  float k = mod(j, 4.0), near = clamp(1.0 - r * 0.8, 0.0, 1.0);
  if (kind == 1) return k < 1.0 ? vec3(0.955, 0.95, 0.94) : k < 2.0 ? vec3(0.86, 0.85, 0.835) : k < 3.0 ? vec3(0.955, 0.95, 0.94) : mix(vec3(0.955, 0.95, 0.94), vec3(0.03), dots(p, 46.0, 0.12 + near * 0.3));
  if (kind == 2) return k < 1.0 ? vec3(0.72, 0.07, 0.075) : k < 2.0 ? vec3(0.62, 0.05, 0.055) : k < 3.0 ? vec3(0.72, 0.07, 0.075) : mix(vec3(0.72, 0.07, 0.075), vec3(0.1, 0.0, 0.005), dots(p, 46.0, 0.12 + near * 0.3));
  if (kind == 3) return k < 1.0 ? vec3(0.955, 0.95, 0.94) : k < 2.0 ? vec3(0.05) : k < 3.0 ? vec3(0.955, 0.95, 0.94) : vec3(0.84, 0.83, 0.815);
  vec3 ink = vec3(0.024, 0.022, 0.024);
  return k < 1.0 ? ink : k < 2.0 ? vec3(0.085, 0.075, 0.078) : k < 3.0 ? ink : mix(ink, vec3(0.62, 0.05, 0.06), dots(p, 46.0, 0.1 + near * 0.34));
}
vec3 well(int kind, vec2 p) {
  vec4 c = cutOf(kind);
  float tick = floor(clock * 12.0) / 12.0, flow = tick * 0.055, step_ = 0.7, base = floor(flow), part = fract(flow);
  vec3 col = vec3(0.0);
  vec2 drop = vec2(-0.011, 0.017);
  bool light = kind == 1 || kind == 3;
  for (int i = 8; i >= 0; i--) {
    float j = float(i) - base, r = size * pow(step_, float(i) - part), spin = (rnd(j + 3.0) - 0.5) * (c.w > 0.0 ? 1.4 : 0.0) + tick * c.w * (mod(j, 2.0) < 1.0 ? 1.0 : -1.0);
    vec2 q = p - lean * (0.05 - 0.05 * float(i) / 8.0) * 0.6;
    float fade = float(i) > 7.5 ? 1.0 : 0.0;
    vec3 tint = paper(kind, j, p, r);
    if (fade > 0.5) { col = tint; continue; }
    // 上の紙の影：ぼかさず、ずらしただけの形
    float shade = star(q + drop * (0.5 + r), r, c.x, c.y, c.z, spin, j * 13.0);
    col = mix(col, col * (light ? 0.62 : 0.28), smoothstep(-pixel, pixel, shade));
    float over = star(q, r, c.x, c.y, c.z, spin, j * 13.0);
    // 紙の切り口が、細く光る
    col = mix(col, light ? vec3(0.6) : tint + vec3(0.13, 0.11, 0.11), smoothstep(-pixel * 2.4, -pixel * 1.2, over) * step(over, 0.0));
    col = mix(col, tint, smoothstep(-pixel * 0.7, pixel * 0.7, over));
  }
  return col;
}
void main() {
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec3 col;
  float open = grown <= 0.0 ? 1.0 : grown >= 3.0 ? -1.0 : star(p - spot, grown, 11.0, 0.66, 0.6, 0.4 + grown, 5.0);
  // 白い紙の縁を残して、下から次の舞台が開く
  if (open < 0.0) col = well(there, p - eye);
  else if (open < 0.02 * min(1.0, grown * 3.0) && grown > 0.0) col = vec3(0.97, 0.965, 0.955);
  else col = well(here, p - eye);
  color = vec4(col * dim, 1.0);
}`;

const FINISH = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D view;
out vec4 color;
void main() { color = vec4(texture(view, uv).rgb, 1.0); }`;

const wide = () => innerWidth >= 1024;
/** 穴の真ん中（横は画面の幅、縦は高さの割合。下が 0）と、いちばん外の穴の大きさ。章ごとに移る */
const EYES: [number, number, number][] = [[0.3, 0.57, 2.1], [0.34, 0.54, 2.3], [0.34, 0.54, 2.3], [0.5, 0.5, 2.1], [0.5, 0.5, 2.1], [0.5, 0.5, 2.1]];
const SLIM: [number, number, number][] = [[0.5, 0.64, 1.7], [0.5, 0.62, 1.7], [0.5, 0.62, 1.7], [0.5, 0.5, 1.7], [0.5, 0.5, 1.7], [0.5, 0.5, 1.7]];
function eyeAt({ chapter }: Moment) {
  const all = wide() ? EYES : SLIM, i = Math.min(4, Math.max(0, Math.floor(chapter))), k = ramp(chapter - i, 0.86, 1);
  return all[i].map((v, n) => v + (all[i + 1][n] - v) * k);
}

export const PERSONA_WELL: SceneSpec = {
  scene: SCENE,
  finish: FINISH,
  pixels: 3_700_000,
  load: async () => ({}),
  uniforms(put, gl, now) {
    const [x, y, size] = eyeAt(now);
    // 表紙とプロフィールでは、いつも黒い星。そのあとは、作品ごとの舞台
    const show = now.chapter < 1.5 ? null : stage;
    gl.uniform2f(put('eye'), x * now.aspect, y);
    gl.uniform1f(put('size'), size);
    gl.uniform2f(put('lean'), now.pointer[0], now.pointer[1]);
    gl.uniform2f(put('spot'), (show?.x ?? 0) * now.aspect, 1 - (show?.y ?? 0));
    gl.uniform1i(put('here'), show?.from ?? 0);
    gl.uniform1i(put('there'), show?.to ?? 0);
    // 5 コマで、画面の外まで開く
    gl.uniform1f(put('grown'), show ? [0.0001, 0.16, 0.5, 1.15, 2.1, 3][Math.min(5, Math.max(0, Math.floor((performance.now() - show.since) / 83)))] : 3);
    gl.uniform1f(put('dim'), 1 - now.aside * 0.35);
  },
};
