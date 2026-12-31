import { finishOf, lattice, SCENE_HEAD, sharedNoise } from './kit';
import type { SceneSpec } from './runner';
import { wellBeasts } from './well-beasts';
import { hillOf } from './well-hill';
import { depthOf, wellSecret } from './well-secret';

/**
 * ANIMAL WELL の景色：ドットで描かれた、暗い井戸の底の洞窟。1 章が 1 つの部屋で、読み進めると、下の部屋へ降りていく。
 * 縦 180 ドットの升目にそろえてから計算するので、輪郭はどこもくっきりしたドットになる。光だけがなめらかに広がる。
 * マウスのまわりは、持っている明かりで照らされる。ろうそくの火が青くなると、見えない塗料の絵と、うさぎが見える（well-secret.ts）。
 * 部屋には、ほんものの動物も住んでいる（well-beasts.ts）。体は壁と同じ明かりで照らし、水には映す。
 */
const SCENE = `${SCENE_HEAD}
/** 降りた部屋の数 */
uniform float depth;
uniform vec2 torch;
/** 青い明かり：強さ・ろうそくごとの炎の高さと青さ・うさぎのいる部屋・うさぎの花火の照り返し。壁の絵と、動く物は、1 ドットずつ書いた絵で届く */
uniform float black, stage;
uniform vec3 wick, blue, flare;
uniform sampler2D paint, actors, beasts;
const vec3 VIOLET = vec3(0.32, 0.17, 1.0);
const float ROWS = 180.0, T = 8.0;
float wide;
/** ろうそくの青い光が、壁の塗料を光らせる強さと、花火の照り返し */
float seep = 0.0;
vec3 lit = vec3(0.0);
/** 動物に隠れて、うしろの壁の絵が見えない所 */
bool hidden = false;

vec3 stone(float n) { return n < 0.5 ? vec3(0.23, 0.14, 0.40) : n < 1.5 ? vec3(0.08, 0.24, 0.23) : n < 2.5 ? vec3(0.08, 0.16, 0.42) : n < 3.5 ? vec3(0.32, 0.10, 0.37) : n < 4.5 ? vec3(0.31, 0.11, 0.13) : vec3(0.10, 0.15, 0.30); }
vec3 trim(float n) { return n < 0.5 ? vec3(0.56, 0.33, 0.86) : n < 1.5 ? vec3(0.24, 0.66, 0.50) : n < 2.5 ? vec3(0.24, 0.52, 0.95) : n < 3.5 ? vec3(0.86, 0.32, 0.80) : n < 4.5 ? vec3(0.86, 0.38, 0.27) : vec3(0.27, 0.42, 0.72); }
vec3 leaf(float n) { return n < 0.5 ? vec3(0.16, 0.76, 0.64) : n < 1.5 ? vec3(0.42, 0.88, 0.36) : n < 2.5 ? vec3(0.20, 0.84, 0.92) : n < 3.5 ? vec3(1.0, 0.38, 0.66) : n < 4.5 ? vec3(1.0, 0.62, 0.22) : vec3(0.22, 0.62, 0.50); }
vec3 flame(float n) { return n < 0.5 ? vec3(1.0, 0.50, 0.82) : n < 1.5 ? vec3(0.86, 1.0, 0.46) : n < 2.5 ? vec3(0.42, 0.92, 1.0) : n < 3.5 ? vec3(0.92, 0.46, 1.0) : vec3(1.0, 0.60, 0.26); }

/** その升が岩か。部屋の縁は、升ごとに厚みを変えて、でこぼこにする */
bool rock(vec2 t, float n) {
  float cols = floor(wide / T), rows = ROWS / T;
  float top = n > 4.5 ? -1.0 : 1.0 + floor(3.2 * hash(vec2(floor(t.x / 2.0), n * 7.0 + 1.0)));
  float base = 2.0 + floor(2.6 * hash(vec2(floor(t.x / 3.0), n * 7.0 + 2.0)));
  float side = n > 4.5 ? 0.0 : 1.0;
  float left = side * (1.0 + floor(2.6 * hash(vec2(floor(t.y / 2.0), n * 7.0 + 3.0)))), right = side * (1.0 + floor(2.6 * hash(vec2(floor(t.y / 2.0), n * 7.0 + 4.0))));
  if (t.y >= rows - top || t.y < base || t.x < left || t.x >= cols - right) return true;
  // 壁から張り出した足場
  float shelf = floor(t.y / 5.0), k = hash(vec2(shelf, n * 11.0 + 5.0));
  if (n < 4.5 && mod(t.y, 5.0) == 2.0 && k > 0.4) {
    float reach = 3.0 + floor(4.0 * fract(k * 17.0));
    return fract(k * 5.0) > 0.5 ? t.x < reach : t.x >= cols - reach;
  }
  return false;
}

vec2 lampAt(float i, float n) {
  float k = hash(vec2(i, n + 31.0));
  return vec2(i < 0.5 ? 34.0 + 12.0 * k : i < 1.5 ? wide - 34.0 - 12.0 * k : wide * (0.42 + 0.2 * k), i < 1.5 ? 74.0 + 44.0 * k : 144.0);
}

/** ろうそくごとの、垂れたろうの長さ */
float k3(float i, float n) { return hash(vec2(i * 3.0 + 1.0, n + 7.0)); }

/** 炎の揺れに合わせた、明かりの強さ */
float waver(float i) { return 0.88 + 0.12 * noise(vec2(clock * 5.0, i * 9.0)); }

vec3 room(vec2 a, float n) {
  vec2 t = floor(a / T), f = floor(mod(a, T));
  vec3 base = stone(n), edge = trim(n), green = leaf(n);
  // うしろの壁：大きなれんがと、柱
  vec2 b = vec2(a.x + (mod(floor(a.y / 10.0), 2.0) < 1.0 ? 0.0 : 9.0), a.y);
  vec2 bf = floor(mod(b, vec2(18.0, 10.0)));
  float joint = bf.x < 1.0 || bf.y < 1.0 ? 0.62 : 1.0;
  float tone = 0.82 + 0.3 * hash(floor(b / vec2(18.0, 10.0)) + n);
  vec3 back = base * 0.52 * joint * tone;
  float pillar = abs(mod(a.x - wide * 0.5 + 32.0, 64.0) - 32.0);
  if (pillar > 26.0) back = base * (pillar > 31.0 ? 0.42 : pillar > 29.0 ? 0.95 : 0.7) * (mod(a.y, 30.0) < 2.0 ? 0.6 : 1.0);
  vec3 c = back;
  float solid = 0.0, shine = 1.0;
  bool front = false, beast = false;

  if (rock(t, n)) {
    solid = 1.0;
    bool up = rock(t + vec2(0, 1), n), down = rock(t - vec2(0, 1), n), left = rock(t - vec2(1, 0), n), right = rock(t + vec2(1, 0), n);
    c = base * (0.30 + 0.16 * hash(t + n * 3.0));
    if (f.x < 1.0 || f.y < 1.0) c *= 0.62;
    if (hash(a * 0.5 + n) > 0.965) c *= 1.5;
    float rim = !up ? 7.0 - f.y : !down ? f.y : !left ? f.x : !right ? 7.0 - f.x : 9.0;
    if (rim < 1.0) c = edge * 0.95; else if (rim < 3.0) c = edge * 0.46;
    if (!up && f.y > 5.0 - floor(3.0 * hash(vec2(a.x, n + 2.0)))) c = green * (0.45 + 0.4 * hash(vec2(a.x, 3.0)));
  } else {
    float sway = floor(1.6 * sin(clock * 1.1 + a.x * 0.13 + n) + 0.5);
    // 足もとの草
    if (rock(t - vec2(0, 1), n)) {
      float tall = floor(7.0 * pow(hash(vec2(a.x - (f.y > 2.0 ? sway : 0.0), n + 8.0)), 2.0));
      if (f.y < tall) { c = green * (0.40 + 0.09 * f.y); front = f.y < 3.0; }
    }
    // 天井から垂れるつる
    for (float i = 1.0; i < 5.0; i++) {
      if (!rock(t + vec2(0, i), n)) continue;
      float down = (t.y + i) * T - a.y;
      float x = a.x - (down > 9.0 ? sway : 0.0);
      float k = hash(vec2(x, n * 3.0 + 6.0));
      float reach = 34.0 * fract(k * 13.0) + 3.0;
      if (k > 0.74 && down < reach) c = mix(green * 0.34, green * 0.86, step(reach - 3.0, down));
      if (hash(vec2(x + 1.0, n * 3.0 + 6.0)) > 0.93 && mod(down, 5.0) < 2.0 && down < 26.0) c = green * 0.5;
      break;
    }
  }

  // 動物。岩と、足もとの草の奥に立つ。1.0 の所は、自分で光る目や魚
  vec4 who = texelFetch(beasts, ivec2(a.x, n * ROWS + a.y), 0);
  if (who.a > 0.1 && solid < 0.5 && !front) { c = who.rgb; hidden = beast = true; if (who.a > 0.9) shine = 0.0; }

  // 明かり
  vec3 light = vec3(0.30) + 0.05 * base;
  for (float i = 0.0; i < 3.0; i++) {
    // 表紙では、標志に重なる天井の明かりを置かない
    if (n > 4.5 || (n < 0.5 && i > 1.5) || (wide < 180.0 && i > 1.5)) break;
    vec2 at = lampAt(i, n);
    float d = length((a - at) * vec2(1.0, 1.1));
    vec3 which = vec3(equal(vec3(i), vec3(0.0, 1.0, 2.0)));
    float high = dot(wick, which), cold = dot(blue, which);
    float w = waver(i + n * 3.0) * high;
    vec3 hue = mix(flame(n), VIOLET, cold);
    light += hue * (2.4 / (1.0 + d * d * 0.0014) - 0.12) * w * step(d, 160.0) * (solid > 0.5 ? 0.85 : 0.72) * (1.0 - 0.20 * cold);
    seep += cold * w * 1.15 / (1.0 + d * d * 0.0017);
    vec2 s = floor(a - at);
    // ろう：火に近いほど透けて明るく、右は陰る。垂れたろうが、右に 1 すじ。下は、壁に打った鉄の皿
    if (abs(s.x) < 1.5 && s.y < 0.0 && s.y > -8.0) {
      float melt = s.x < -0.5 ? 1.0 : s.x < 0.5 ? 0.92 : s.y > -4.0 - 2.0 * step(0.5, k3(i, n)) ? 0.98 : 0.66;
      c = mix(mix(vec3(0.74, 0.62, 0.60), vec3(1.0, 0.93, 0.80), clamp(1.15 + s.y * 0.13, 0.0, 1.0)), mix(vec3(0.36, 0.38, 0.86), vec3(0.72, 0.76, 1.0), clamp(1.15 + s.y * 0.13, 0.0, 1.0)), cold) * melt; shine = 0.0;
    }
    if ((s.y == -8.0 && abs(s.x) < 3.5) || (s.y == -9.0 && abs(s.x) < 1.5) || (s.y == -7.0 && abs(s.x) == 3.0)) { c = edge * (s.y < -8.0 ? 0.34 : s.x < -1.5 ? 1.0 : 0.62); shine = 0.6; hidden = true; }
    float lick = (3.0 + floor(2.5 * noise(vec2(clock * 9.0, i * 7.0)))) * high;
    if (s.y >= 0.0 && s.y < lick && abs(s.x) < (s.y < 2.0 ? 1.5 : 0.5)) { c = mix(hue, vec3(1.0), s.y < 2.0 ? 0.75 : 0.2) * 1.3; shine = 0.0; }
  }
  // 狭い画面では、2 つの明かりが重なって、文字のうしろが明るくなりすぎる
  if (wide < 180.0) light = 0.12 + light * 0.42;
  if (n > 4.5) light = vec3(0.8);
  // 動物は、暗がりにいても、形が分かるように
  if (beast) light = light * 0.82 + 0.26;
  c *= mix(vec3(1.0), light, shine);

  // 漂う光の虫
  for (float i = 0.0; i < 7.0; i++) {
    vec2 at = vec2(hash(vec2(i, n + 1.0)) * wide + 16.0 * sin(clock * 0.31 + i * 2.1), 34.0 + hash(vec2(i, n + 2.0)) * 112.0 + 9.0 * sin(clock * 0.47 + i));
    vec2 s = abs(a - floor(at));
    if (max(s.x, s.y) < 1.0 && solid < 0.5) c = flame(n) * (0.55 + 0.55 * sin(clock * 1.7 + i * 3.0));
  }

  // 足もとの水
  float level = n > 4.5 ? 0.0 : 30.0;
  if (a.y < level && solid < 0.5) {
    float row = level - a.y;
    c = mix(c * 0.5, base * 1.1, 0.5);
    // 光る魚は、水の中からも光が届く
    if (beast && who.a > 0.9) c += who.rgb * 0.62;
    float wave = noise(vec2(a.x * 0.08 + clock * (0.4 + 0.03 * row), row * 0.9));
    if (wave > 0.64) c += edge * 0.32;
    // 水に映る、動物の姿。波に合わせて、横へずれる
    vec4 back = texelFetch(beasts, ivec2(a.x + floor(1.4 * sin(row * 0.9 + clock * 1.7) + 0.5), n * ROWS + 2.0 * level - a.y), 0);
    if (back.a > 0.1 && row > 1.5) c = mix(c, back.rgb * (back.a > 0.9 ? vec3(0.8) : light) + base * 0.2, 0.42 - 0.02 * row);
    if (row < 1.5) c = mix(edge, vec3(1.0), 0.35);
    for (float i = 0.0; i < 2.0; i++) c += flame(n) * 0.55 * step(abs(a.x - lampAt(i, n).x + floor(3.0 * sin(row * 0.8 + clock * 2.0))), 5.0 - row * 0.1) * step(0.4, noise(vec2(a.x * 0.2, row * 0.6 + clock)));
  }
  // 青い明かりの下では、ふつうの色は沈む
  if (black > 0.0) c = mix(c, vec3(0.44, 0.28, 1.12) * dot(c, vec3(0.42, 0.5, 0.24)), 0.78 * black * shine);
  return c;
}

/** 井戸の外の、花火の上がる夜空 */
vec3 sky(vec2 a) {
  vec3 c = mix(vec3(0.045, 0.040, 0.135), vec3(0.17, 0.07, 0.25), step(hash(floor(a / 2.0)), 1.0 - a.y / 150.0) * 0.6);
  c = mix(vec3(0.15, 0.07, 0.25), vec3(0.03, 0.03, 0.11), floor(a.y / 18.0) / 10.0);
  if (hash(a) > 0.9965) c = vec3(0.86, 0.86, 1.0) * (0.45 + 0.55 * step(0.5, fract(clock * 0.3 + hash(a + 3.0))));
  float hill = 30.0 + floor(9.0 * noise(vec2(a.x * 0.03, 2.0)) + 7.0 * noise(vec2(a.x * 0.11, 5.0)));
  lit = flare;
  for (float i = 0.0; i < 6.0; i++) {
    float span = 3.2, now = clock / span + i / 6.0, turn_ = floor(now), life = fract(now);
    vec2 at = floor(vec2(wide * (0.10 + 0.80 * hash(vec2(i, turn_))), 92.0 + 62.0 * hash(vec2(i + 9.0, turn_))));
    vec3 hue = 0.55 + 0.45 * cos(TAU * (hash(vec2(i + 4.0, turn_)) + vec3(0.0, 0.33, 0.67)));
    if (life < 0.22) {
      vec2 up = vec2(at.x, mix(26.0, at.y, 1.0 - pow(1.0 - life / 0.22, 2.0)));
      if (abs(a.x - up.x) < 1.0 && a.y < up.y && a.y > up.y - 9.0) c = vec3(1.0, 0.85, 0.6) * (1.0 - (up.y - a.y) / 9.0);
      continue;
    }
    float s = (life - 0.22) / 0.78, reach = (26.0 + 18.0 * hash(vec2(i + 2.0, turn_))) * (1.0 - exp(-4.5 * s)), fade = 1.0 - s;
    vec2 q = a - at + vec2(0.0, 24.0 * s * s);
    float r = length(q), arms = 14.0 + 4.0 * floor(3.0 * hash(vec2(i + 6.0, turn_)));
    float spoke = abs(fract(atan(q.y, q.x) / TAU * arms) - 0.5) * r * TAU / arms;
    float on = 0.0;
    for (float k = 0.0; k < 3.0; k++) on = max(on, step(abs(r - reach * (1.0 - 0.27 * k)), 1.2) * step(spoke, 1.1) * (1.0 - 0.28 * k));
    on *= step(hash(vec2(a) + floor(clock * 12.0)), fade * 1.6);
    c = mix(c, mix(hue, vec3(1.0), 0.5 * fade), on);
    lit += hue * fade * fade * 0.5;
    c += hue * 0.10 * fade * exp(-r * 0.035);
  }
  if (a.y < hill) {
    c = vec3(0.035, 0.055, 0.12) + lit * 0.035;
    if (a.y > hill - 2.0) c = vec3(0.10, 0.22, 0.24) + lit * 0.14;
  } else if (a.y < hill + floor(6.0 * pow(hash(vec2(a.x, 4.0)), 2.0))) c = vec3(0.07, 0.16, 0.18) + lit * 0.09;
  // 山の端より手前で、花火を見ている動物たち。花火の光で、姿が浮かぶ
  vec4 who = texelFetch(beasts, ivec2(a.x, 5.0 * ROWS + a.y), 0);
  if (who.a > 0.1) { c = who.rgb * (who.a > 0.9 ? vec3(0.7) : vec3(0.17, 0.18, 0.28) + min(lit, vec3(1.0)) * 0.62); hidden = true; }
  return c;
}

void main() {
  wide = floor(ROWS * aspect / T + 0.5) * T;
  vec2 a = floor(uv * vec2(wide, ROWS));
  // 1 ドットずつ降りる
  float y = a.y - floor(depth * ROWS + 0.5);
  float n = -floor(y / ROWS);
  vec2 at = vec2(a.x, mod(y, ROWS));
  vec3 c = n > 4.5 ? sky(at) : room(at, max(n, 0.0));
  float near = length((uv - 0.5 - torch * 0.5) * vec2(aspect, 1.0));
  c *= 1.0 + mix(vec3(1.6), vec3(1.0, 0.5, 2.6), black) * (1.0 - smoothstep(0.0, 0.34, near)) * step(n, 4.5);
  // 見えない塗料と、うさぎ。明かりの中でだけ見える（暗い所でも、ごくかすかに）
  float seen = clamp(black * (0.08 + 1.1 * (1.0 - smoothstep(0.11, 0.42, near))) + seep, 0.0, 1.0);
  if (seen > 0.0 && !hidden) { vec4 ink = texelFetch(paint, ivec2(a.x, clamp(n, 0.0, 5.0) * ROWS + at.y), 0); c += ink.rgb * step(0.1, ink.a) * seen * (0.72 + 0.28 * hash(a)); }
  if (abs(n - stage) < 0.5) {
    vec4 who = texelFetch(actors, ivec2(at), 0);
    if (who.a > 0.9) c += who.rgb;
    else if (who.a > 0.5) c = mix(c, who.rgb * (n > 4.5 ? 0.55 : 0.94), n > 4.5 ? max(seen, clamp(0.16 + 0.8 * max(lit.r, max(lit.g, lit.b)), 0.0, 1.0)) : seen);
    else if (who.a > 0.0) c += who.rgb * seen;
  }
  color = vec4(c, 1.0);
}`;

let secret: ReturnType<typeof wellSecret> | null = null;
const shared = sharedNoise();

export const WELL_CAVE: SceneSpec = {
  scene: SCENE,
  // ドットの角を保つため、にじみは弱くする
  finish: finishOf({ glow: 0.42, corner: 0.34, needs: 'uniform float dim;', more: 'c *= 1.0 - dim;' }),
  load: async gl => ({ lattice: lattice(gl, shared.grid) }),
  bake(gl) {
    const life = wellBeasts(gl, hillOf(shared.noise)), made = secret = wellSecret(gl, shared.noise, life.boxes);
    return { ready: made.ready, draw: (textures, now, size) => ({ ...life.draw(now), ...made.draw(textures, now, size) }) };
  },
  pins: () => secret?.pins() ?? {},
  uniforms(put, gl, { chapter, aside, pointer }) {
    const { black, stage, torch, wick, blue, flare } = secret!.uniforms();
    gl.uniform1f(put('depth'), depthOf(chapter));
    gl.uniform2fv(put('torch'), black > 0 ? torch : pointer);
    gl.uniform1f(put('dim'), 0.5 * aside);
    gl.uniform1f(put('black'), black);
    gl.uniform1f(put('stage'), stage);
    for (const [name, value] of Object.entries({ wick, blue, flare })) gl.uniform3fv(put(name), value);
  },
};
