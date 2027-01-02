import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 板の前に着いて、画面がふさがる時刻 */
const INSIDE = 1.55;
const FRAGMENT = `${HEAD}
const vec3 SUN = vec3(1.0, 0.55, 0.17), GLOW = vec3(1.0, 0.72, 0.42); const float CUT = 0.06, DONE = 0.78, FALL = 0.84, INSIDE = ${INSIDE.toFixed(2)};
/** 折れた所の、木のとげ。板の幅の向き（y）の、細い筋ごとに、長さが違う */
float spike(float y, float salt) { vec3 h = hash3(floor(y) * 1.7 + salt * 13.0); float t = fract(y), tip = mix(0.15, 0.85, h.y); return h.x * h.x * (t < tip ? t / tip : (1.0 - t) / (1.0 - tip)); }
/** 板 1 枚の、割れた半分。i は何枚目か（8 と 9 は、ばってんに打った黄色い板）、side は左右、fly は 0 で打ちつけたまま、1 で飛び去ったあと。塗りも傷みも、表紙の戸口の板に合わせる */
vec4 slab(vec2 p, float i, float side, float fly) {
  vec3 h = hash3(i * 3.7 + 1.0), g = hash3(i * 2.0 + side + 31.0); bool diag = i > 7.5; float wide = max(aspect, 0.9), lean = diag ? (i > 8.5 ? -1.0 : 1.0) * atan(1.0, wide) * 0.88 : 0.034 * (h.x - 0.5), thick = diag ? 0.112 : 0.121 + 0.008 * h.y, span = diag ? length(vec2(wide, 1.0)) * 1.2 : wide * 1.25;
  float snap = diag ? 0.04 : (h.z - 0.5) * wide * 0.8, mid = 0.5 * (side * span + snap), late = clamp(fly * 1.30 - 0.30 * h.x, 0.0, 1.0); vec2 at = vec2(0.0, diag ? 0.0 : (i - 3.5) * 0.264 + 0.012 * (h.y - 0.5)) + turn(-lean) * vec2(mid, 0.0);
  // 真ん中から外へ、手前へ、回りながら飛んで、落ちていく
  vec2 q = turn(lean + side * late * (0.8 + 1.5 * g.x)) * (p - at - normalize(at + vec2(0.001)) * late * (0.75 + 1.1 * g.y) - vec2(side * late * 0.55, 0.16 * late - 1.25 * late * late)) / (1.0 + 0.9 * late); q.x += mid;
  float edge = min(span - side * q.x, thick - abs(q.y)); if (edge < -0.0015) return vec4(0.0);
  float jag = snap + 0.190 * spike(q.y * 15.0 + h.z * 5.0, i) + 0.070 * spike(q.y * 41.0 + h.x * 3.0, i + 4.0) + 0.06 * sin(q.y * 13.0 + h.x * 6.0) - 0.06, cut = side * (q.x - jag), a = smoothstep(-0.0015, 0.0025, fly > 0.0 ? min(cut, edge) : edge - 9.0 * step(cut, 0.0)); if (a <= 0.0) return vec4(0.0);
  // 木目：流れる年輪の筋と、細かい繊維。brush は、刷毛の跡、worn は、塗りのはげた所
  float vein = noise(vec2(q.x * 1.5 + i * 7.0, q.y * 24.0 + i * 3.0)) * 0.45 + noise(vec2(q.x * 5.0 + i, q.y * 70.0)) * 0.25 + noise(vec2(q.x * 7.0 + i, q.y * 170.0)) * 0.30, ring = smoothstep(0.62, 1.0, abs(2.0 * fract(q.y * 17.0 + 3.2 * noise(vec2(q.x * 0.9 + i * 3.0, q.y * 5.0 + i))) - 1.0)), brush = diag ? noise(vec2(q.x * 2.0 + i, q.y * 120.0)) : vein, worn = noise(vec2(q.x * 2.2 + i * 5.0, q.y * 21.0 + i * 2.0)) * 0.75 + 0.25 * vein + 0.12 * ring + 0.10 * smoothstep(0.010, 0.0, thick - abs(q.y));
  // くすんだ緑がかった黄色と、刷毛で塗った黄色。はげた所は、松の地の色
  vec3 wood = mix((diag ? vec3(0.83, 0.610, 0.155) : mix(vec3(0.400, 0.328, 0.158), vec3(0.480, 0.394, 0.192), h.y)) * (0.70 + 0.42 * brush) * (1.0 - 0.26 * ring), vec3(0.560, 0.385, 0.215) * (0.62 + 0.55 * vein) * (1.0 - 0.30 * ring), smoothstep(0.80, 0.86, worn)) * (0.86 + 0.20 * q.y / thick);
  // 両わきの釘と、そこから、にじんださび
  float nail = diag ? 1.0 : length(vec2(abs(q.x) - wide + 0.13, abs(q.y) - thick * 0.48)); wood = mix(wood * mix(vec3(1.0), vec3(0.46, 0.29, 0.18), 0.85 * smoothstep(0.045, 0.008, nail)), vec3(0.32, 0.30, 0.28), smoothstep(0.0115, 0.0085, nail));
  // 折れた所は、塗っていない、明るい木。うしろの光が、板の縁を染める
  wood = mix(wood, vec3(0.80, 0.615, 0.375) * (0.55 + 0.60 * vein), min(1.0, late * 24.0) * smoothstep(0.050, 0.012, cut + 0.03 * (vein - 0.5))); wood += GLOW * (0.20 * exp(-(thick - abs(q.y)) * 60.0) + 0.22 * late * exp(-max(0.0, cut) * 30.0)); a *= 1.0 - ease(0.70, 1.0, late); return vec4(wood * a, a);
}
/** 板でふさいだ戸口。すきまから、低い日が漏れる。fly が進むと、砕けて開く */
vec4 boards(vec2 p, float fly) {
  vec4 sum = vec4(0.0); for (int n = 9; n >= 0; n--) for (int s = -1; s < 2; s += 2) { if (fly <= 0.0 && n < 8 && abs(p.y - (float(n) - 3.5) * 0.264) > 0.19) continue; /* 打ちつけたままの間は、遠い段を調べない */ sum += slab(p, float(n), float(s), fly) * (1.0 - sum.a); if (sum.a > 0.995) return vec4(sum.rgb, 1.0); }
  float a = 1.0 - ease(0.02, 0.30, fly); return sum + vec4(mix(vec3(0.95, 0.60, 0.29), vec3(1.0, 0.85, 0.58), exp(-dot(p, p) * 0.9)) * 0.96 * a, a) * (1.0 - sum.a);
}
/** 切り取る四角の、ふちの上の場所。左の下から、上へ、右へ、下へと回る */
vec2 along(float s, vec2 b) { return s < 2.0 * b.y ? vec2(-b.x, s - b.y) : s < 2.0 * (b.x + b.y) ? vec2(s - 2.0 * b.y - b.x, b.y) : s < 4.0 * b.y + 2.0 * b.x ? vec2(b.x, 3.0 * b.y + 2.0 * b.x - s) : vec2(4.0 * b.y + 3.0 * b.x - s, -b.y); }
void main() {
  ${PLACE}
  if (time >= INSIDE) { color = boards(p, arrive); return; }
  vec2 c = hub.xy, b = hub.z * vec2(0.88, 0.96); float into = ease(0.96, INSIDE - 0.02, time), zoom = exp(log(1.18 * max((aspect + abs(c.x)) / b.x, (1.0 + abs(c.y)) / b.y)) * into), hit = time - 1.17;
  p.y += hit > 0.0 ? 0.014 * exp(-hit * 11.0) * sin(hit * 62.0) : 0.0; vec2 w = (p - c) / zoom + c, r = w - c; float edge = max(abs(r.x) - b.x, abs(r.y) - b.y); vec3 col;
  if (edge > 0.0 || time < FALL) col = over(space(w), emblem(w));
  else {
    // 抜けた向こうは、暗い部屋。奥に、板でふさいだ戸口がある
    float near = mix(0.42, 1.0, ease(FALL, INSIDE - 0.02, time)); vec2 q = (p - c * (1.0 - into)) / near, past = max(abs(q) - vec2(max(aspect, 0.9) * 1.02, 1.03), 0.0); float away = length(past);
    col = away > 0.0 ? vec3(0.030, 0.043, 0.060) + SUN * 0.26 * exp(-away * 3.2) : boards(q, 0.0).rgb; col *= mix(0.62, 1.0, into);
    // 切り取られた壁は、下の端を軸に、向こうへ倒れて、床に寝る
    float k = clamp((time - FALL) / 0.33, 0.0, 1.0), lie = 1.5708 * k * k, D = 2.3, S = r.y, h = D * (S + b.y) / (D * cos(lie) - S * sin(lie)), x = r.x * (D + h * sin(lie)) / D;
    if (h > 0.0 && h < 2.0 * b.y && abs(x) < b.x) { vec2 on = c + vec2(x, h - b.y); float side = min(min(h, 2.0 * b.y - h), b.x - abs(x)); col = over(space(on), emblem(on)) * mix(1.0, 0.42, k) + SUN * 0.5 * exp(-side * 34.0) * (1.0 - 0.6 * k); }
    // 倒れた拍子に、床のほこりが舞う
    if (hit > 0.0) { float n = fbm(vec2(r.x * 3.0 + 4.0, r.y * 3.4 - hit * 1.5)), a = 0.85 * smoothstep(0.24, 0.72, n) * exp(-(r.y + b.y) / (0.16 + hit * 1.5)) * ease(0.0, 0.06, hit) * (1.0 - ease(0.20, 0.36, hit)); col = mix(col, vec3(0.40, 0.255, 0.150), a); }
  }
  // 火の線が、標志のまわりを回って、壁を切る
  float whole = 4.0 * (b.x + b.y), rate = whole / (DONE - CUT), s = abs(r.x) - b.x > abs(r.y) - b.y ? (r.x < 0.0 ? r.y + b.y : 3.0 * b.y + 2.0 * b.x - r.y) : (r.y > 0.0 ? 2.0 * b.y + r.x + b.x : 4.0 * b.y + 3.0 * b.x - r.x), age = (time - CUT) - s / rate, d = abs(edge) * mix(1.0, zoom, 0.6);
  if (age > 0.0) { float hot = exp(-age * 6.0); col += mix(SUN, vec3(1.0, 0.86, 0.58), hot) * (smoothstep(0.011, 0.003, d) * (0.62 + 0.5 * hot) + exp(-d * 24.0) * (0.16 + 0.42 * hot)) * ease(0.0, 0.03, age); }
  if (time > CUT && time < DONE + 0.55) {
    float now = min(time, DONE); if (time < DONE + 0.1) { float far = length(r - along((now - CUT) * rate, b)); col += vec3(1.0, 0.80, 0.50) * (0.85 * exp(-far * 34.0) + 0.24 * exp(-far * 8.0)) * (1.0 - ease(DONE, DONE + 0.1, time)); }
    for (int i = 0; i < 20; i++) {
      float born = CUT + (DONE - CUT) * (float(i) + 0.5) / 20.0, old = time - born; if (old < 0.0 || old > 0.52) continue; vec3 g = hash3(float(i) * 5.3 + 2.0); vec2 v = vec2(1.5 * (g.x - 0.5), 0.95 * g.y - 0.15), at = along((born - CUT) * rate, b) + v * old - vec2(0.0, 2.1) * old * old, way = normalize(v - vec2(0.0, 4.2) * old), t = r - at;
      float u = clamp(dot(t, way), -0.045, 0.0); col += mix(SUN, vec3(1.0, 0.85, 0.55), g.z) * smoothstep(0.0072, 0.0012, length(t - way * u)) * (1.0 - old / 0.52);
    }
  }
  color = vec4(col, 1.0);
}`;

/**
 * レインボーシックス シージ：火の線が、標志のまわりを四角く焼き切る。切り取られた壁は、宇宙も標志も載せたまま、向こうへ倒れて、床に寝る。
 * 抜けた穴をくぐると、暗い部屋の奥に、板でふさいだ戸口がある。目の前まで寄ると、板が真ん中から砕けて、ページが見える
 */
export const SIEGE: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: 1.75, opens: 1.0 };
