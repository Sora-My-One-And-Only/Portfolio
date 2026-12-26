import { link, NOISE, SCREEN_VERTEX } from '../finale/gl';
import { picture, THICKET } from './thicket';

/** 枝が画面を閉じきるまで（ミリ秒）と、また引いていくまで */
export const SHUT_MS = 560;
const OPEN_MS = 680;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x: number) => Math.max(0, Math.min(1, x)), soft = (x: number) => x * x * (3 - 2 * x);
const FRAGMENT = `#version 300 es
precision highp float; in vec2 uv; out vec4 color; uniform sampler2D art; uniform float asp, grow, hole, orb, time;
${NOISE}
${THICKET}
void main() { vec2 p = vec2((uv.x * 2.0 - 1.0) * asp, 1.0 - uv.y * 2.0); vec4 c = vec4(0.0);
  // 奥の暗がり → 奥の枝 → 手前の枝。どれも、真ん中の小さな光に照らされる
  float d = length(p * vec2(mix(1.0, 1.0 / asp, 0.45), 1.0)), dark = smoothstep(hole, hole + 0.62, d + 0.10 * (fbm(p * 2.0) - 0.5)); c = vec4(vec3(0.045, 0.026, 0.135) + vec3(0.05, 0.07, 0.24) * exp(-dot(p, p) * 2.2), 1.0) * dark;
  vec4 k = thicket(vec2(-p.x, p.y) * 0.80, asp, grow * 1.06 - 0.05, 0.55); c = c * (1.0 - k.a) + k; k = thicket(p * 1.02, asp, grow, 1.0); c = c * (1.0 - k.a) + k;
  float r = length(p - vec2(0.0, 0.02 * sin(time * 3.0))); c.rgb += orb * (vec3(0.40, 0.58, 1.0) * (0.55 * exp(-r * 6.0) + 0.9 * exp(-r * r * 260.0)) + vec3(0.9) * exp(-r * r * 900.0)); c.a = clamp(c.a, 0.0, 1.0); color = c; }`;
interface Desk { canvas: HTMLCanvasElement; gl: WebGL2RenderingContext; program: ReturnType<typeof link>; art: WebGLTexture | null }
let desk: Desk | null | undefined, frame = 0, shut = false, born = 0, opens = 0, wants = false;

/** 道具は、はじめて使うときに 1 度だけ作り、あとは使い回す */
function ready(): Desk | null {
  if (desk !== undefined) return desk; const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return (desk = null);
  canvas.className = 'or-cover'; canvas.setAttribute('aria-hidden', 'true'); canvas.addEventListener('webglcontextlost', () => { drop(); desk = undefined; }); const made: Desk = { canvas, gl, program: link(gl, SCREEN_VERTEX, FRAGMENT), art: null }; void picture(gl).then(art => { made.art = art; }).catch(() => {}); return (desk = made);
}
/** 枝が伸び始めるのは、はじめて描けた瞬間から（ページの入れ替えで手が止まっても、伸びるところを飛ばさない）。閉じきってから、引いていく */
function paint() {
  frame = requestAnimationFrame(paint); if (!desk) return; const { canvas, gl, program, art } = desk, now = performance.now(); if (!born) born = now; const t = clamp((now - born) / SHUT_MS); if (wants && t >= 1 && !opens) opens = now; const out = opens ? clamp((now - opens) / OPEN_MS) : 0; if (out >= 1) return drop(); if (!art || !program.ready()) return;
  const k = soft(t) * (1 - soft(out)), at = program.use(); gl.viewport(0, 0, canvas.width, canvas.height); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, art);
  gl.uniform1i(at('art'), 0); gl.uniform1f(at('flip'), 0); gl.uniform1f(at('asp'), canvas.width / canvas.height); gl.uniform1f(at('time'), now / 1000 % 99); gl.uniform1f(at('grow'), k * 1.24 - 0.10); gl.uniform1f(at('hole'), 2.2 - 2.95 * clamp(k * 1.05)); gl.uniform1f(at('orb'), clamp(k * 2.6 - 1.1)); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function drop() { cancelAnimationFrame(frame); desk?.canvas.remove(); shut = wants = false; opens = born = 0; }
/** ページの切り替え：枝が四方から伸びて、小さな光のまわりを閉じる。次のページの用意ができたら、また引いていく */
export const branches = {
  falling: () => shut,
  /** 場面の組み立てが済んだら、道具を先に用意しておく */
  warm: () => { if (!calm) ready(); },
  shut(_home: boolean) { drop(); if (calm) return; const made = ready(); if (!made) return; shut = true; const scale = Math.min(1, 1400 / innerWidth); made.canvas.width = Math.round(innerWidth * scale); made.canvas.height = Math.round(innerHeight * scale); document.body.append(made.canvas); paint(); },
  open() { shut = false; wants = true; if (!desk?.canvas.isConnected) wants = false; },
  drop,
};
