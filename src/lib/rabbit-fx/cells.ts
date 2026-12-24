import type { Draw, Look } from './index';
import { floatEyes } from './paint';
import { shade } from './shade';

/**
 * 割れた小片：マークが、ふぞろいな小片を寄せ集めたものになり、左目から赤い波が広がるたびに、すき間が開いて、はがれかける。
 * まわりには、まだ何も入っていない小片の境目だけが、うっすら見える。目は小片にせず、そのまま残す。
 */
export const CELLS = `
const float SIZE = 3.1;
vec2 seed(vec2 cell) { return (cell + 0.5 + 0.78 * (vec2(hash(cell), hash(cell + 71.3)) - 0.5)) * SIZE; }
void main() {
  vec2 p = from + uv * span;
  vec2 home = floor(p / SIZE), mine = vec2(0.0); float near = 1e3;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 cell = home + vec2(x, y); float d = distance(p, seed(cell));
    if (d < near) { near = d; mine = cell; }
  }
  vec2 me = seed(mine); float gap = 1e3;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 other = seed(mine + vec2(x, y));
    if (x != 0 || y != 0) gap = min(gap, dot(p - 0.5 * (me + other), normalize(me - other)));
  }
  float inside = max(body(me), max(body(me + vec2(0.9, 0.0)), body(me - vec2(0.9, 0.0))));
  float open = smoothstep(0.0, 0.16, at) * (1.0 - smoothstep(0.9, 1.0, at));
  float far = distance(me, vec2(50.5, 60.0));
  float wave = pow(0.5 + 0.5 * cos(far * 0.115 - now * 6.4), 3.0) * open;
  float grain = hash(mine + 13.0);
  float width = mix(0.0, 0.2 + 0.75 * wave * (0.4 + grain), open);
  float px = span.x / float(textureSize(mask, 0).x);
  float solid = smoothstep(width - px, width + px, gap);
  // 波の先は赤く、通りすぎると色が抜けて、もとの色へ戻る
  vec3 tone = mix(ink, red, smoothstep(0.25, 0.8, wave));
  tone = mix(tone, mix(ink, vec3(0.62), 0.55), open * (1.0 - wave) * grain * 0.75);
  float a = mix(body(p), smoothstep(0.35, 0.55, inside) * solid, open);
  float web = open * 0.2 * (1.0 - smoothstep(0.1, 0.1 + px * 1.5, gap)) * (1.0 - smoothstep(44.0, 92.0, length((p - 60.0) * vec2(1.0, 1.15))));
  colour = vec4(tone * a + ink * web * (1.0 - a), a + web * (1.0 - a));
}`;

export const cells = (look: Look): Draw => shade(look, CELLS, (at) => {
  if (at > 0.08 && at < 0.95) floatEyes(look, Math.min(1, (at - 0.08) * 12), 0);
});
