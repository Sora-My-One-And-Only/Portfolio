import doors from '../../assets/textures/kratos/doors.webp';
import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
uniform sampler2D doors;
const vec3 ICE = vec3(0.62, 0.86, 1.0);

/** いちばん近い氷のかけら。x は縁までの距離、y と z はかけらの番号、w は 2 番目までとの差 */
vec4 shard(vec2 p) {
  vec2 id = floor(p), f = p - id, best = vec2(0.0);
  float near = 9.0, next = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y));
    vec2 at = o + 0.12 + 0.76 * vec2(hash(id + o), hash(id + o + 31.7)) - f;
    float d = dot(at, at);
    if (d < near) { next = near; near = d; best = id + o; } else if (d < next) next = d;
  }
  return vec4(sqrt(next) - sqrt(near), best, sqrt(near));
}

/** 九つの世界を渡る、光の橋の中。色の帯が、奥から手前へ流れ続ける */
vec3 bridge(vec2 p) {
  p += 0.05 * vec2(sin(time * 0.9), cos(time * 0.7));
  float r = length(p), a = atan(p.y, p.x), deep = 0.42 / (r + 0.05);
  // 角度のまま使うと、継ぎ目が見えるので、円の上の点に直す
  vec2 lane = vec2(cos(a), sin(a));
  float flow = deep * 2.2 + time * 2.6;
  float band = fbm(vec2(lane.x * 2.6 + 0.6 * sin(deep + time), lane.y * 2.6 + 9.0) + vec2(0.0, flow * 0.32));
  float fine = noise(vec2(lane.x * 11.0, lane.y * 11.0 + flow * 0.6) + 40.0);
  float hue = fbm(lane * 1.5 + vec2(flow * 0.16, 3.0)) * 1.5 + 0.12 * sin(time * 0.6);
  vec3 tint = mix(vec3(0.10, 0.42, 0.82), vec3(0.10, 0.82, 0.70), smoothstep(0.30, 0.62, hue));
  tint = mix(tint, vec3(0.56, 0.32, 0.92), smoothstep(0.62, 0.92, hue));
  tint = mix(tint, vec3(1.0, 0.66, 0.28), smoothstep(0.92, 1.18, hue));
  vec3 c = tint * (0.24 + 0.86 * smoothstep(0.32, 0.78, band));
  c += mix(tint, vec3(1.0), 0.55) * smoothstep(0.66, 0.96, fine) * smoothstep(0.38, 0.66, band) * 0.85;
  // 奥の明かり
  c += vec3(0.80, 0.94, 1.0) * exp(-r * 5.0) * 0.85;
  return c * smoothstep(0.0, 0.16, r + 0.10) * (0.55 + 0.45 * smoothstep(1.9, 0.5, r));
}

/** 社の木の扉の 1 枚。x は合わせ目からの距離、y は高さ。lit は、刻んだ文字の光る強さ。ページの中で使う扉（ShrineDoors）と、同じ絵・同じ大きさ */
vec3 door(vec2 p, float side, float lit) {
  float half_ = max(aspect, 16.0 / 9.0);
  vec3 c = texture(doors, vec2(0.5 + side * p.x / half_ * 0.5, 0.5 - p.y / half_ * 8.0 / 9.0)).rgb;
  float rune = smoothstep(0.02, 0.16, c.b - c.r);
  // 火の明かりは、真ん中の輪にだけ届く
  c *= vec3(1.16, 1.0, 0.86) * mix(1.12, 0.30, smoothstep(0.35, 1.9, length(p)));
  return c + vec3(0.30, 0.82, 1.0) * rune * lit * 1.15;
}

void main() {
  ${PLACE}
  // 1. 標志から霜が広がり、宇宙ごと凍る
  float spread = ease(0.0, 1.0, time * 0.95) * (aspect + 1.4);
  float away = length(p - hub.xy);
  float claw = 0.55 * (fbm((p - hub.xy) * 2.4) - 0.4) + 0.20 * abs(noise(vec2(atan(p.y - hub.y, abs(p.x - hub.x)) * 9.0, 2.0)) - 0.5);
  float frost = time <= 0.0 ? 0.0 : smoothstep(0.0, 0.16, spread - away * 0.9 - claw * smoothstep(0.0, 0.5, away) - 0.14);
  // 2. 砕けて、かけらが手前へ散る
  float burst = max(0.0, time - 1.12);
  float grown = 1.0 + burst * burst * 2.2 + burst * 0.24;
  vec2 q = hub.xy + (p - hub.xy) / grown;
  // まっすぐな升目に見えないよう、割れ目をゆがめる
  vec4 cell = shard((q + 0.10 * vec2(noise(q * 3.1), noise(q * 3.1 + 17.0))) * vec2(3.0, 4.1) + 0.9 * q.yx + 5.0);
  float edge = cell.x, k = hash(cell.yz);
  float gap = ease(0.0, 0.9, burst) * (0.05 + 0.75 * k);
  float held = burst <= 0.0 ? 1.0 : smoothstep(gap, gap + 0.03, edge) * (1.0 - ease(0.35 + 0.35 * k, 0.62 + 0.45 * k, burst));
  vec2 lean = (vec2(hash(cell.yz + 3.0), hash(cell.yz + 9.0)) - 0.5);
  vec2 through = q + lean * (0.030 * frost + 0.35 * burst * burst);
  vec3 c = over(space(through), emblem(through));
  float facet = 0.5 + 0.5 * dot(normalize(lean + 0.001), normalize(vec2(-0.5, 0.85)));
  float vein = smoothstep(0.050, 0.0, edge);
  float bloom = fbm(q * 7.0 + 2.0);
  vec3 iced = c * (0.62 + 0.55 * facet) + ICE * (0.05 + 0.16 * facet + 0.20 * bloom * bloom);
  iced += ICE * vein * mix(0.20, 0.55, ease(1.0, 1.3, time)) + vec3(0.9, 0.97, 1.0) * smoothstep(0.72, 0.95, noise(q * 26.0)) * 0.10;
  c = mix(c, iced, frost);
  c += ICE * 0.55 * smoothstep(0.10, 0.0, abs(spread - away * 0.9 - claw * smoothstep(0.0, 0.5, away) - 0.18)) * ease(0.0, 0.15, time) * (1.0 - ease(0.9, 1.15, time));
  c += ICE * facet * 0.34 * ease(0.0, 0.25, burst);
  vec3 beyond = time > 1.05 ? bridge(p) : vec3(0.0);
  c = mix(beyond, c, held);

  float solid = 1.0;
  if (arrive > 0.0) {
    // 3. 社の扉が 2 枚、両わきから迫って閉じ、止まってから、奥のページへ向かって開く
    float shut = ease(0.0, 0.30, arrive), swing = ease(0.42, 1.0, arrive);
    float side = p.x < 0.0 ? -1.0 : 1.0;
    float wide = aspect + 0.08;
    float x = abs(p.x) - (1.0 - shut) * wide;
    float glow = ease(0.24, 0.40, arrive);
    // 開く扉は、外の縁を軸に回る。合わせ目の側ほど奥へ行くので、狭く、低く見える
    float angle = swing * 1.5707, near = cos(angle), deep = sin(angle);
    // t は、外の縁から測った、扉の上の場所（0〜1）。1 を超える所は、もう扉がない
    float e = abs(p.x) / wide, t = (1.0 - e) / max(near + 0.62 * e * deep, 0.001);
    if (swing > 0.0) x = wide * (1.0 - t);
    float far = 1.0 + t * deep * 0.62;
    vec2 at = vec2(x, p.y * far);
    bool wood = x > 0.0 && (swing <= 0.0 || t < 1.0) && abs(at.y) < 1.7;
    vec3 slab = door(at, side, glow * (1.0 - 0.6 * swing));
    slab *= (0.62 + 0.38 * smoothstep(0.0, 0.05, x)) * mix(1.0, 0.42, deep);
    slab += vec3(0.62, 0.88, 1.0) * exp(-max(x, 0.0) * 16.0) * 0.50 * glow * (1.0 - swing);
    float cover = wood ? 1.0 : 0.0;
    if (swing <= 0.0) c = mix(c, slab, cover);
    else {
      // 開いたすき間から、向こうの光が漏れる
      c = mix(vec3(0.72, 0.90, 1.0) * 0.55, slab, cover);
      solid = max(cover, (1.0 - ease(0.0, 0.30, swing)) * 0.75);
    }
    solid *= 1.0 - ease(0.88, 1.0, arrive);
  }
  color = vec4(min(c, 1.0), 1.0) * solid;
}`;

/** 扉の絵。読み終わるまでは、板の色の 1 点だけを置いておく（扉が出るのは、入り始めてから 3 秒近くあと） */
function load(gl: WebGL2RenderingContext) {
  const texture = gl.createTexture();
  const fill = (source: ImageBitmap | null) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([74, 54, 42, 255]));
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
  };
  fill(null);
  fetch(doors).then(answer => answer.blob()).then(createImageBitmap).then(image => { fill(image); image.close(); }).catch(() => {});
  return { doors: texture };
}

/**
 * God of War：標志から霜が広がって宇宙ごと凍り、砕けて、九つの世界を渡る光の橋へ吸いこまれる。
 * 組みひもと文字を彫った社の扉が 2 枚、両わきから迫って閉じ、重たく開くと、ページの板壁が見える。
 */
export const KRATOS: Passage = { fragment: FRAGMENT, inside: 2.0, soonest: 2.7, opens: 2.2, load };
