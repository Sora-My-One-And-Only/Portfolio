import type { Draw, Look } from './index';
import { floatEyes } from './paint';
import { shade } from './shade';

/**
 * 液体の金属：縁が盛り上がり、まわりの光が虹色に映りこむ。面は黒く沈んだ鏡で、下の縁から重く垂れ、また戻る。
 * まわりの目盛り（taps）で面の傾きをまとめて測り、光の筋を映す。左目の S のまわりはゆがめず、目は最後に描き直して読めるようにする。
 */
export const CHROME = `
void main() {
  vec2 p = from + uv * span;
  float swell = smoothstep(0.0, 0.3, at) * (1.0 - smoothstep(0.84, 1.0, at));
  float calm = smoothstep(7.0, 15.0, distance(p, vec2(50.5, 60.0)));
  vec2 q = p + swell * calm * 2.6 * (vec2(noise(p * 0.075 + now * 0.9), noise(p * 0.075 - now * 0.8 + 40.0)) - 0.5);
  float weight = noise(vec2(p.x * 0.15, 3.0));
  q.y -= swell * calm * 13.0 * pow(weight, 2.6) * smoothstep(0.2, 0.75, at) * smoothstep(62.0, 118.0, p.y);
  float a = body(q);
  vec2 tilt = vec2(0.0); float mass = 0.0;
  for (int i = 0; i < 40; i++) {
    float turn = float(i) * 2.39996, r = 3.4 * sqrt((float(i) + 0.5) / 40.0);
    vec2 d = r * vec2(cos(turn), sin(turn));
    float there = body(q + d);
    tilt -= d * there; mass += there;
  }
  tilt /= 40.0; mass /= 40.0;
  vec3 n = normalize(vec3(tilt * 1.9, 0.32));
  float edge = 1.0 - n.z;
  // 映りこむ部屋の明かり。ゆっくり回る
  float around = atan(n.y, n.x) + now * 1.1;
  float light = pow(0.5 + 0.5 * sin(around * 2.0 + n.y * 3.0), 3.0) + 0.6 * pow(0.5 + 0.5 * sin(around * 3.0 - now * 1.7 + p.y * 0.05), 8.0);
  vec3 film = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.62) + edge * 1.5 + p.y * 0.012 + now * 0.16));
  vec3 tint = mix(mix(cyan, red, smoothstep(0.25, 0.75, film.x)), mix(vec3(0.55, 1.0, 0.72), vec3(0.72, 0.55, 1.0), film.y), 0.42);
  // 明るい地では、白い光が縁を食って見えるので、光を縁の内側へ寄せ、色を濃くする。暗い地では、縁そのものが光る
  float night = step(0.5, dot(ink, vec3(0.34)));
  float rim = mix(smoothstep(0.52, 0.68, mass) * smoothstep(0.03, 0.4, edge) * 1.5, smoothstep(0.02, 0.5, edge) * 1.35, night);
  tint = mix(tint * 0.86, mix(tint, vec3(1.0), 0.28), night);
  light = max(light, mix(0.12, 0.34, night));
  float gloss = 0.1 * smoothstep(0.62, 1.0, noise(vec2(p.x * 0.05 + p.y * 0.03 - now * 0.7, 9.0)));
  vec3 metal = vec3(0.035, 0.034, 0.04) + gloss + tint * light * rim + vec3(0.9) * pow(edge, 3.0) * light * night * 0.7;
  vec3 seen = mix(ink, min(metal, 1.0), smoothstep(0.0, 0.14, at) * (1.0 - smoothstep(0.92, 1.0, at)));
  colour = vec4(seen * a, a);
}`;

export const chrome = (look: Look): Draw => shade(look, CHROME, (at) => {
  if (at > 0.1 && at < 0.94) floatEyes(look, Math.min(1, (at - 0.1) * 12), 0);
});
