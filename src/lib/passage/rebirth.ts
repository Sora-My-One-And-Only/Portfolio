import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 GREEN = vec3(0.07, 0.72, 0.48), PALE = vec3(0.80, 1.0, 0.91), DEEP = vec3(0.008, 0.115, 0.105);

/** 標志のまわりを巻いて昇る、光の帯。x は濃さ、y は芯、z は向こう側を通っているか */
vec3 ribbon(vec2 p, float i) {
  float t = time * (1.5 + 0.13 * i), head = mix(-1.35, 2.2, ease(0.05 + 0.09 * i, 1.05 + 0.10 * i, time));
  float a = p.y * (2.5 + 0.4 * i) - t * 1.5 + i * 2.1, wide = hub.z * (0.62 + 0.10 * i) * (1.0 + 0.5 * abs(p.y - hub.y));
  float x = hub.x + sin(a) * wide, w = (0.050 + 0.018 * sin(i * 2.7)) * (0.45 + 0.75 * abs(cos(a)));
  float q = (p.x - x) / w;
  if (abs(q) > 2.4) return vec3(0.0);
  float thread = noise(vec2(q * 2.6 + i * 9.0, p.y * 1.3 - t * 2.2)) * 0.6 + noise(vec2(q * 6.0 + i * 5.0, p.y * 2.1 - t * 3.4)) * 0.5;
  float on = smoothstep(0.0, 0.5, head - p.y) * exp(-q * q * 0.9);
  return vec3(on * (0.35 + 0.65 * thread), on * smoothstep(0.52, 0.86, thread), step(0.0, cos(a)));
}

void main() {
  ${PLACE}
  // 2. 流れの中へ：真ん中へ向かって、光の糸がらせんに走る
  vec2 eye = mix(hub.xy, vec2(0.10 * sin(time * 0.7), 0.07 * cos(time * 0.9)), ease(0.8, 1.9, time));
  vec2 q = p - eye;
  float r = max(length(q), 0.012), deep = -log(r), dive = ease(0.85, 1.75, time);

  // 1. 緑の帯が下から昇り、標志を巻く。標志と星は、帯に引かれて、糸になって上へほどける
  vec3 c;
  float pull = ease(0.45, 1.5, time), lane = noise(vec2(p.x * 26.0, 3.0)) * 0.6 + noise(vec2(p.x * 71.0, 8.0)) * 0.4;
  float drag = pull * pull * (0.10 + 1.25 * lane * lane);
  vec2 at = vec2(p.x + 0.05 * pull * sin(p.y * 5.0 - time * 3.0), p.y - drag);
  vec4 logo = emblem(at) * (1.0 - ease(0.55, 1.0, pull) * (1.0 - lane));
  vec3 lit = mix(logo.rgb, GREEN * 1.3 * logo.a * (0.55 + luma(logo.rgb)), 0.75 * pull);
  c = space(at) * (1.0 + 0.5 * pull * lane);
  vec3 before = vec3(0.0);
  float under = 0.0;
  if (time > 0.0) for (float i = 0.0; i < 5.0; i++) {
    vec3 s = ribbon(p, i);
    vec3 glow = GREEN * s.x * 0.95 + PALE * s.y * 0.75;
    if (s.z > 0.5) { before += glow; under = max(under, s.x); } else c = c * (1.0 - s.x * 0.5) + glow;
  }
  c = over(c, vec4(lit, logo.a));
  c = c * (1.0 - under * 0.45) + before;

  float cover = 1.0;
  if (dive > 0.0) {
    float go = max(0.0, time - 0.85), run = go * go * 0.9 / (1.0 + go * 0.55);
    vec3 river = DEEP * (0.6 + 0.7 * r) + GREEN * 0.16 * smoothstep(1.7, 0.0, r);
    float most = 0.0;
    for (float i = 0.0; i < 4.0; i++) {
      // 奥ほど大きくねじれる。角度は、つなぎ目が出ないよう、円の上の点にして使う
      float a = atan(q.y, q.x) + deep * (0.42 + 0.16 * i) * (mod(i, 2.0) < 0.5 ? 1.0 : -0.6) + i * 1.7 + 0.12 * time;
      vec2 way = vec2(cos(a), sin(a));
      float body = noise(way * (3.6 + 0.6 * i) + i * 13.0), thin = noise(way * (9.0 + 3.0 * i) + i * 7.0 + 40.0), hair = noise(way * (25.0 + 6.0 * i) + i * 3.0 + 80.0);
      float beat = 0.62 + 0.38 * sin(deep * (2.6 + 0.4 * i) + run * (5.0 + i) + TAU * thin);
      float band = smoothstep(0.42, 0.78, body), thread = band * (smoothstep(0.40, 0.85, thin) * 0.7 + smoothstep(0.55, 0.92, hair) * 0.6);
      float near = smoothstep(0.02, 0.30, r);
      river = mix(river, GREEN * (0.42 + 0.30 * i * 0.4), band * 0.42 * near);
      river += (GREEN * thread * 0.62 + PALE * thread * thread * beat * 0.72) * near;
      most = max(most, band * 0.55 + thread * 0.6);
    }
    // 真ん中の、行く先の明かり
    river += PALE * (0.62 * exp(-r * r * 26.0) + 0.24 * exp(-r * 3.4));
    // 手前へ流れてくる光の粒
    for (float i = 0.0; i < 2.0; i++) {
      float far = deep * 2.2 + run * (2.2 + i), ring = floor(far), k = atan(q.y, q.x) / TAU * 11.0;
      vec2 id = vec2(mod(floor(k), 11.0), ring + i * 31.0), f = vec2(fract(k), fract(far)) - 0.5;
      vec2 off = (vec2(hash(id), hash(id + 7.0)) - 0.5) * 0.7;
      float d = length((f - off) * vec2(TAU / 11.0 * r, r / 2.2));
      river += PALE * step(0.45, hash(id + 3.0)) * smoothstep(0.014 * r + 0.0025, 0.003 * r, d) * 1.1;
      river += GREEN * step(0.45, hash(id + 3.0)) * exp(-d * 46.0 / (0.4 + r)) * 0.4;
    }
    c = mix(c, river, dive);
    // 3. 流れが真ん中からほどける：太い帯だけが残り、それも細くなって消える
    if (arrive > 0.0) {
      float limit = ease(0.0, 0.92, arrive) * 1.55 - 0.42 * min(r, 1.4) * (1.0 - ease(0.55, 1.0, arrive));
      cover = smoothstep(limit - 0.16, limit + 0.16, most + 0.10) ;
      cover = mix(1.0, cover, ease(0.0, 0.10, arrive));
      c += PALE * 0.35 * cover * (1.0 - cover) * 4.0 * ease(0.0, 0.2, arrive);
      cover *= 1.0 - ease(0.86, 1.0, arrive);
    }
  }
  color = vec4(min(c, 1.0), 1.0) * cover;
}`;

/**
 * ファイナルファンタジー VII：緑の光の帯が下から昇って標志を巻き、標志も星も、光の糸にほどけて上へ流れる。
 * そのまま、星の命の流れの中を進み、最後は流れが真ん中からほどけて、糸の間にページの白い空が見える。
 */
export const REBIRTH: Passage = { fragment: FRAGMENT, inside: 2.2, soonest: 2.9, opens: 1.7 };
