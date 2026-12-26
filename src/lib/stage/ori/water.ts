import { link, SCREEN_VERTEX, type Target } from '../../finale/gl';
import { AIR } from './air';

/** 仕上げ。水面の下には、上の景色が、ゆらゆらと逆さに映る。level は水面の高さ（画面の位置。画面より下なら、水はない） */
const FRAGMENT = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D view; uniform float level, veil; uniform vec3 deepC;
${AIR}
uniform vec4 pane; // 描いた絵の、どこを使うか
vec3 look(vec2 s) { vec2 q = clamp(vec2(s.x / fit.x, (s.y - fit.z) / fit.y), -0.998, 0.998) * 0.5 + 0.5; return texture(view, pane.xy + q * pane.zw).rgb; }
void main() { vec2 s = vec2((uv.x * 2.0 - 1.0) * fit.x, (uv.y * 2.0 - 1.0) * fit.y + fit.z); vec3 c = look(s);
  if (s.y < level) { float d = level - s.y, z = 1.0 / (0.10 + d), wob = (noise(vec2(s.x * 1.6 + cam.x + time * 0.10, z * 3.2 + time * 0.55)) - 0.5) * (0.012 + 0.075 * d) + (noise(vec2(s.x * 6.0 + cam.x * 2.0, z * 9.0 + time * 0.9)) - 0.5) * 0.012;
    vec3 up = look(vec2(s.x + wob * 1.5, level + d * 1.04 + wob * 0.6)) * vec3(0.72, 0.84, 1.0), low = look(s + vec2(wob * 0.5, 0.0)); float keep = 0.86 * exp(-d * 1.05) * smoothstep(1.25, 0.8, level); c = mix(mix(low, deepC, 0.30 * exp(-d * 0.5)) + sunC * 0.05 * smoothstep(0.55, 0.9, noise(vec2(s.x * 3.0 + time * 0.2, s.y * 1.5 - time * 0.35))) * exp(-d * 0.6), up + deepC * 0.10, keep);
    float glint = smoothstep(0.70, 0.95, noise(vec2(s.x * 3.4 + cam.x * 3.0, z * 14.0 + time * 0.7))) * exp(-d * 2.4); c += sunC * glint * 0.40 + sunC * 0.45 * exp(-d * 170.0) * (0.4 + 0.6 * noise(vec2(s.x * 5.0 + time * 0.2, 4.0))); }
  o = vec4(mix(c, skyT * 0.35, veil), 1.0); }`;

export function water(gl: WebGL2RenderingContext) {
  const program = link(gl, SCREEN_VERTEX, FRAGMENT);
  return { ready: program.ready, program, draw(from: Target) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.texture); gl.uniform1i(program.use()('view'), 0); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
}
