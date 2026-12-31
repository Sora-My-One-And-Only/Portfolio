import { ShaderMaterial, Vector2, Vector3, Vector4 } from 'three';
import { INK, rgb } from './paint';

/** 格子の地。平らな 2 色を網点でつなぎ、集中線や、爆発の形を重ねる。場所は、どれも枠の中の割合（左上が 0, 0） */
export interface Ground {
  /** 明るい色と、網点で寄せていく色 */ a: string; b: string;
  /** 網点の寄せ方：始まる所と、終わる所（この 2 点の間で、a から b へ） */ from: [number, number]; to: [number, number];
  /** 集中線：真ん中・本数・線の届く深さ（0〜1）・色。round は、線を円く避ける大きさ */ rays?: { at: [number, number]; many: number; deep: number; hue: string; round?: number };
  /** 爆発の形：真ん中・大きさ（枠の高さとの割合）・中の色・外へ寄せる色・とげの数。これだけを描くときは only */ burst?: { at: [number, number]; r: number; a: string; b: string; many: number; spin?: number; only?: boolean };
}
const v3 = (hex = '#000000') => new Vector3(...rgb(hex));
export function grounds() {
  const own = { box: { value: new Vector4() }, canvas: { value: new Vector2(1, 1) }, pitch: { value: 9 }, line: { value: 3 }, jolt: { value: 0 }, a: { value: v3() }, b: { value: v3() }, sweep: { value: new Vector4() }, ray: { value: new Vector4() }, rayDeep: { value: new Vector2() }, rayHue: { value: v3() }, star: { value: new Vector4() }, starA: { value: v3() }, starB: { value: v3() }, starTurn: { value: 0 }, only: { value: 0 }, light: { value: 1 } };
  const look = new ShaderMaterial({
    uniforms: own, depthTest: false, depthWrite: false, transparent: true,
    // box は、枠の左上と大きさ（画素、上が 0）
    vertexShader: `uniform vec4 box; uniform vec2 canvas; varying vec2 vAt; void main() { vec2 k = position.xy * 0.5 + 0.5; vAt = vec2(k.x, 1.0 - k.y) * box.zw; vec2 at = box.xy + vAt; gl_Position = vec4(at.x / canvas.x * 2.0 - 1.0, 1.0 - at.y / canvas.y * 2.0, 0.0, 1.0); }`,
    fragmentShader: `uniform vec4 box, sweep, ray, star; uniform vec2 rayDeep; uniform vec3 a, b, rayHue, starA, starB; uniform float pitch, line, jolt, starTurn, only, light; varying vec2 vAt;
      float roll(float n) { return fract(sin(n * 91.345 + 3.17) * 43758.547); }
      float grid(vec2 p) { vec2 g = mat2(0.7071, -0.7071, 0.7071, 0.7071) * p / pitch * 6.2832; return 0.5 + 0.25 * (cos(g.x) + cos(g.y)); }
      float dots(float k) { float s = 1.15 / pitch; return smoothstep(-s, s, k * (1.0 + 2.0 * s) - s - (1.0 - grid(gl_FragCoord.xy))); }
      // とげの形：1 本ごとに、長さをばらつかせる
      float spike(vec2 d, float r, float many) { float w = (atan(d.y, d.x) + starTurn) / 6.2832 * many, i = floor(w), f = w - i; float tip = mix(1.0, 0.74, roll(mod(i, many) + 0.5)), tipB = 0.52 + 0.06 * roll(mod(i, many) + 9.0); float k = 1.0 - abs(f - 0.5) * 2.0; return length(d) - r * mix(tipB, tip, pow(k, 1.25)); }
      void main() {
        vec2 px = box.zw; vec3 c = a; float alpha = 1.0 - only;
        vec2 s0 = sweep.xy * px, s1 = sweep.zw * px, way = s1 - s0; float k = clamp(dot(vAt - s0, way) / dot(way, way), 0.0, 1.0); c = mix(c, b, dots(k));
        if (ray.z > 0.0) { vec2 d = vAt - ray.xy * px; float R = length(px) * 0.62, far = length(d) / R, w = atan(d.y, d.x) / 6.2832 * ray.z, i = floor(w), f = abs(w - i - 0.5); float deep = 1.0 - ray.w * (0.55 + 0.75 * roll(i + jolt * 7.0)); deep = max(deep, rayDeep.x); float fat = 0.44 * roll(i + 40.0 + jolt * 3.0) * smoothstep(deep, 1.25, far), e = ray.z / (6.2832 * max(1.0, length(d))) * 0.8; c = mix(c, rayHue, smoothstep(fat + e, fat - e, f) * step(0.02, fat)); }
        if (star.w > 0.0) {
          vec2 d = vAt - star.xy * px; float r = star.z * px.y, e = spike(d, r, star.w), inner = clamp(length(d) / (r * 0.80), 0.0, 1.0); vec3 fire = mix(starA, starB, dots(smoothstep(0.34, 1.0, inner)));
          float hot = spike(d * 1.0, r * 0.52, star.w - 3.0); fire = mix(fire, vec3(1.0, 0.985, 0.90), smoothstep(1.0, -1.0, hot) * light);
          float shade = spike(d - vec2(r * 0.030, r * 0.040), r * 1.02, star.w); float rim = max(smoothstep(line * 1.4 + 1.0, line * 1.4 - 1.0, e), smoothstep(1.0, -1.0, shade)); c = mix(c, vec3(${INK.join(', ')}), rim); alpha = max(alpha, rim); c = mix(c, fire, smoothstep(1.0, -1.0, e)); }
        gl_FragColor = vec4(c, alpha);
      }`,
  });
  return {
    look,
    /** ground を、枠（画素）に合わせて用意する */
    set({ a, b, from, to, rays, burst }: Ground, [x, y, w, h]: [number, number, number, number], canvas: [number, number], pitch: number, line: number, beat: number, swell = 1) {
      own.box.value.set(x, y, w, h); own.canvas.value.set(...canvas); own.pitch.value = pitch; own.line.value = line; own.a.value.set(...rgb(a)); own.b.value.set(...rgb(b)); own.sweep.value.set(...from, ...to); own.jolt.value = Math.floor(beat) % 8;
      own.ray.value.set(rays?.at[0] ?? 0, rays?.at[1] ?? 0, rays?.many ?? 0, rays?.deep ?? 0); own.rayDeep.value.set(rays?.round ?? 0, 0); if (rays) own.rayHue.value.set(...rgb(rays.hue)); own.star.value.set(burst?.at[0] ?? 0, burst?.at[1] ?? 0, (burst?.r ?? 0) * swell, burst?.many ?? 0); if (burst) { own.starA.value.set(...rgb(burst.a)); own.starB.value.set(...rgb(burst.b)); own.starTurn.value = burst.spin ?? 0; } own.only.value = burst?.only ? 1 : 0;
    },
  };
}
