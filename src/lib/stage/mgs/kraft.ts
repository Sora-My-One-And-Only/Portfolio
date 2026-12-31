import type { Texture } from 'three';
import { type Dress, per, worn } from '../skins';
import { DoubleSide, stuff } from '../stuff';
import { CARTON, SLOT } from './tones';

const { w: W, d: D, h: H } = CARTON;
/**
 * 段ボール。uv は、まわりに沿った長さ（m）と、高さ（m）。高さに 5 を足した所は、刷っていない板（ふた）、10 を足した所は、波の見える切り口。
 * age は、すれと汚れの量。inside は、裏の明るさ
 */
export const kraft = (paper: Dress, prints: Texture | null) => stuff({ side: DoubleSide, own: { ...worn('kraft', paper), prints: { value: prints }, spin: { value: 0 } }, head: `vec3 gBend = vec3(0.0); float gInk = 0.0;
  float slot(vec2 p) { p = vec2(max(abs(p.x) - ${SLOT.half.toFixed(4)}, 0.0), p.y - ${SLOT.y.toFixed(4)}); return length(p) - ${SLOT.r.toFixed(4)}; }`,
  paint: `vec2 at = vStuff; bool cut = at.y > 9.5, flap = !cut && at.y > 4.5; metal = 0.0; gloss = 0.10; vec2 sx = dFdx(at), sy = dFdy(at);
  if (cut) { float a = (at.y - 10.0) / 0.9, far = clamp(length(vec2(sx.x, sy.x)) / 0.004, 0.0, 1.0), wave = smoothstep(0.30, 0.12, abs((a - 0.5) * 2.5 - sin(at.x * 785.0))), liner = step(a, 0.15) + step(0.85, a); diffuseColor.rgb = vec3(0.60, 0.385, 0.195) * mix(0.30 + 0.75 * max(wave, liner), 0.66, far); }
  else {
    float back = flap ? 0.0 : 1.0; if (flap) at.y -= 5.0; vec2 k = ${per(paper)}; vec3 a = textureGrad(kraftArt, at * k, sx * k, sy * k).rgb * ${paper.gain.toFixed(3)}, n = textureGrad(kraftNor, at * k, sx * k, sy * k).rgb * 2.0 - 1.0; diffuseColor.rgb = a;
    vec3 way = normalize(vFace), side = flap ? vec3(1.0, 0.0, 0.0) : normalize(vec3(way.z, 0.0, -way.x) + 1e-4), up = flap ? vec3(0.0, 0.0, -1.0) : vec3(0.0, 1.0, 0.0); gBend = (side * n.x + up * n.y) * (gl_FrontFacing ? 1.0 : 0.4);
    float grime = n3(vec3(at * 5.0, 3.0)) * 0.6 + n3(vec3(at * 17.0, 7.0)) * 0.4;
    if (!flap) {
      float s = at.x, len = ${W.toFixed(3)}, id = 0.0; if (s > ${W.toFixed(3)}) { s -= ${W.toFixed(3)}; len = ${D.toFixed(3)}; id = 1.0; if (s > ${D.toFixed(3)}) { s -= ${D.toFixed(3)}; len = ${W.toFixed(3)}; id = 2.0; if (s > ${W.toFixed(3)}) { s -= ${W.toFixed(3)}; len = ${D.toFixed(3)}; id = 3.0; } } }
      vec2 q = vec2(s - len * 0.5, at.y); float hole = slot(q); if (hole < 0.0) discard;
      // 角は、すれて、白っぽい。下のほうは、砂と湿りで、くすんでいる
      float edge = len * 0.5 - abs(q.x), rub = smoothstep(0.020, 0.002, edge + (grime - 0.5) * 0.024) * 0.42; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.22 + 0.03, rub);
      float low = smoothstep(0.17, -0.02, at.y + (grime - 0.5) * 0.20); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.56, 0.52), low * 0.85); diffuseColor.rgb *= 1.0 - 0.34 * smoothstep(0.010, 0.0, hole) - 0.10 * smoothstep(0.05, 0.0, hole);
      if (gl_FrontFacing) { vec2 u = vec2((id + 0.5 + q.x / ${W.toFixed(3)}) / 4.0, at.y / ${H.toFixed(3)}), g = vec2(0.25 / ${W.toFixed(3)}, 1.0 / ${H.toFixed(3)}); vec4 ink = textureGrad(prints, u, sx * g, sy * g); float kept = smoothstep(0.20, 0.52, grime + 0.12); gInk = ink.a * mix(0.58, 0.93, kept); diffuseColor.rgb = mix(diffuseColor.rgb, ink.rgb * 0.9 + diffuseColor.rgb * 0.06, gInk); }
    } else diffuseColor.rgb *= 0.90 + 0.16 * grime;
    if (!gl_FrontFacing) diffuseColor.rgb *= vec3(0.16, 0.13, 0.11);
  }`, lean: 'gBend * 0.9' });
