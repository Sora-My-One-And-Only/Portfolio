/** 墨の兔。高さと色だけを持つ、平らな浮き彫りで、まわりの墨と同じ光で見せる。大きさの単位は、頭の半分の幅 */
export interface Hare {
  /** 頭の真ん中（壁の上の px）と、頭の半分の幅（px） */ at: [number, number]; size: number; turn: number;
  /** 0：墨の下を泳ぐ影 〜 1：すっかり浮き出た姿 */ rise: number;
  /** 左右の耳の、曲がり（0 まっすぐ 〜 1 垂れる）と、開き */ ears: [number, number]; spread: number;
  /** 目の向き（-1〜1）と、開き（0〜1） */ look: [number, number]; eyes: number;
  /** 口の開き（0〜1）と、笑い（-1〜1） */ mouth: number; smile: number;
  /** からだも出すか（0〜1）。手と足の場所 */ body: number; hands: [[number, number], [number, number]]; feet: [[number, number], [number, number]];
  /** 横に広がる分（1 がふつう） */ squash: number;
  /** 耳が、うしろへなびく分（泳いでいるとき） */ sweep: number;
  /** 壁から浮いている高さ（px） */ lift: number;
  /** 墨の水面の高さ（兔の座標。これより下は、墨の中に沈んで見えない） */ dip: number;
  /** 濃さ */ seen: number;
  /** 覆面と目だけの、ふわふわ浮く姿か（0 か 1） */ ghost: number;
}
export const HARE: Hare = { at: [0, 0], size: 60, turn: 0, rise: 1, ears: [0.12, 0.8], spread: 0.3, look: [0, 0], eyes: 1, mouth: 0.25, smile: 1, body: 0, hands: [[-0.95, 1.75], [0.95, 1.75]], feet: [[-0.42, 2.85], [0.42, 2.85]], squash: 1, sweep: 0, lift: 0, dip: 9, seen: 1, ghost: 0 };
/** シェーダーへ渡す並び（vec4 が 7 つ） */
export const packed = (h: Hare) => [h.at[0], h.at[1], h.size, h.turn, h.rise, h.ears[0], h.ears[1], h.spread, h.look[0], h.look[1], h.eyes, h.mouth, h.smile, h.body, h.squash, h.sweep, ...h.hands[0], ...h.hands[1], ...h.feet[0], ...h.feet[1], h.lift, h.dip, h.seen, h.ghost];
/** 兔の収まる四角（真ん中からの、上・下・横。頭の半分の幅の何倍か） */
export const HARE_BOX = { up: 3.4, down: 3.6, side: 3.2 };

/** hare(q, …)：q は兔の座標（y は下）。戻り値は、体のふちまでの近さ（マイナスが内側）。high に高さ、coat に、墨でない所の色と濃さを入れる */
export const HARE_GLSL = `
float rod(vec2 q, vec2 a, vec2 b, float ra, float rb) { vec2 e = b - a, w = q - a; float t = clamp(dot(w, e) / max(dot(e, e), 0.0001), 0.0, 1.0); return length(w - e * t) - mix(ra, rb, t); }
float egg(vec2 q, vec2 r) { float k = length(q / r); return k * (k - 1.0) / max(length(q / (r * r)), 0.0001); }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
/** 耳：3 点を通る曲線にそって、真ん中が太い */
float ear(vec2 q, vec2 a, vec2 b, vec2 c, float fat, out float along) {
  float best = 9.0; along = 0.0; vec2 last = a;
  for (int i = 1; i <= 9; i++) { float t = float(i) / 9.0, s = t - 0.5 / 9.0; vec2 p = mix(mix(a, b, t), mix(b, c, t), t), e = p - last, w = q - last; float u = clamp(dot(w, e) / max(dot(e, e), 0.0001), 0.0, 1.0), g = (float(i) - 1.0 + u) / 9.0, r = fat * (0.60 + 0.52 * sin(3.1416 * pow(g, 0.72))) * (1.0 - 0.34 * smoothstep(0.72, 1.0, g)), d = length(w - e * u) - r; if (d < best) { best = d; along = g; } last = p; }
  return best;
}
float mound(float d, float deep) { float x = clamp(-d / deep, 0.0, 1.0); return sqrt(x * (2.0 - x)); }
float hare(vec2 q, vec4 b, vec4 c, vec4 e, vec4 hands, vec4 feet, float ghost, vec3 inner, out float high, out vec4 coat) {
  float rise = b.x, wide = e.z, sweep = e.w, bodied = e.y, edge = 0.018; coat = vec4(0.0); vec2 h = q / vec2(wide, 1.0 / wide);
  // 頭：頬のふくらんだ、横長の丸
  float head = smin(egg(h, vec2(0.98, 0.84)), egg(h - vec2(0.0, 0.26), vec2(1.06, 0.60)), 0.30), al, ar;
  // 耳：左はまっすぐ、右は折れて垂れる（標志と同じ）。泳ぐときは、うしろへ流れる
  vec2 la = vec2(-0.46, -0.52), ra = vec2(0.46, -0.52); float lb = b.y, rb = b.z, sp = b.w;
  vec2 l1 = la + vec2(-0.10 - sp * 0.7, -1.05), l2 = l1 + mix(vec2(-0.05 - sp * 0.5, -1.05), vec2(-1.10, 0.35), lb), r1 = ra + vec2(0.10 + sp * 0.7, -1.05), r2 = r1 + mix(vec2(0.05 + sp * 0.5, -1.05), vec2(1.10, 0.35), rb);
  l1 = mix(l1, vec2(-0.62, -1.25), sweep); l2 = mix(l2, vec2(-0.80, -2.35), sweep); r1 = mix(r1, vec2(0.62, -1.25), sweep); r2 = mix(r2, vec2(0.80, -2.35), sweep);
  float le = ear(h, la, l1, l2, 0.265, al), re = ear(h, ra, r1, r2, 0.265, ar), d = smin(smin(head, le, 0.16), re, 0.16);
  high = max(0.62 * mound(head, 0.74), 0.34 * mound(min(le, re), 0.24));
  // からだ：白い T シャツ・黒い短パン・底の厚いスニーカー
  if (bodied > 0.01) {
    float neck = rod(q, vec2(0.0, 0.55), vec2(0.0, 1.0), 0.42, 0.46), torso = smin(egg(q - vec2(0.0, 1.30), vec2(0.58, 0.55)), egg(q - vec2(0.0, 1.62), vec2(0.62, 0.48)), 0.25), lh = rod(q, vec2(-0.44, 1.08), hands.xy, 0.17, 0.15), rh = rod(q, vec2(0.44, 1.08), hands.zw, 0.17, 0.15), lp = length(q - hands.xy) - 0.23, rp = length(q - hands.zw) - 0.23, ll = rod(q, vec2(-0.27, 1.85), feet.xy - vec2(0.0, 0.18), 0.22, 0.17), rl = rod(q, vec2(0.27, 1.85), feet.zw - vec2(0.0, 0.18), 0.22, 0.17);
    vec2 fl = q - feet.xy, fr = q - feet.zw; float shoes = min(smin(egg(fl - vec2(-0.05, 0.0), vec2(0.36, 0.25)), length(fl - vec2(0.10, -0.10)) - 0.22, 0.12), smin(egg(fr - vec2(0.05, 0.0), vec2(0.36, 0.25)), length(fr - vec2(-0.10, -0.10)) - 0.22, 0.12)), soles = min(egg(fl - vec2(-0.05, 0.17), vec2(0.40, 0.13)), egg(fr - vec2(0.05, 0.17), vec2(0.40, 0.13)));
    float limbs = min(min(lh, rh), min(min(lp, rp), min(ll, rl))), sleeves = min(rod(q, vec2(-0.44, 1.08), mix(vec2(-0.44, 1.08), hands.xy, 0.42), 0.22, 0.25), rod(q, vec2(0.44, 1.08), mix(vec2(0.44, 1.08), hands.zw, 0.42), 0.22, 0.25)), tee = smin(torso, sleeves, 0.10), pants = min(rod(q, vec2(-0.24, 1.82), mix(vec2(-0.27, 1.85), feet.xy, 0.46), 0.31, 0.29), rod(q, vec2(0.24, 1.82), mix(vec2(0.27, 1.85), feet.zw, 0.46), 0.31, 0.29));
    float all = min(min(min(limbs, tee), min(pants, min(shoes, soles))), neck); all = mix(9.0, all, step(0.01, bodied)); float under = step(0.0, d), hb = max(max(0.30 * mound(limbs, 0.2), 0.40 * mound(tee, 0.4)), max(0.34 * mound(pants, 0.26), max(0.34 * mound(shoes, 0.24), 0.30 * mound(soles, 0.10))));
    vec4 k = vec4(0.0); k = mix(k, vec4(0.075, 0.07, 0.095, 1.0), smoothstep(edge, -edge, pants)); k = mix(k, vec4(0.95, 0.95, 0.97, 1.0), smoothstep(edge, -edge, tee)); k = mix(k, vec4(inner, 1.0), smoothstep(edge, -edge, max(tee, abs(length(q - vec2(0.0, 1.42)) - 0.17) - 0.05)));
    float hand = min(lp, rp); k = mix(k, vec4(0.0), smoothstep(edge, -edge, hand)); k = mix(k, vec4(inner, 1.0), smoothstep(edge, -edge, shoes)); k = mix(k, vec4(0.96, 0.96, 0.97, 1.0), smoothstep(edge, -edge, soles));
    coat = k * under; high = max(high, hb * under); d = min(d, all);
  }
  // 耳の内がわ：もう片方の墨
  float in_ = min(max(le + 0.135, -(al - 0.16) * 2.0), max(re + 0.135, -(ar - 0.16) * 2.0)); in_ = max(in_, -(head - 0.05)); coat = mix(coat, vec4(inner, 1.0), smoothstep(edge, -edge, in_) * step(0.4, rise)); high -= 0.10 * smoothstep(0.05, -0.05, in_);
  // 黒い覆面と、目
  vec2 m = vec2(abs(h.x), h.y); float mask = smin(egg(m - vec2(0.40, -0.04), vec2(0.40, 0.33)), rod(m, vec2(0.55, -0.14), vec2(0.93, -0.40), 0.16, 0.012), 0.12); mask = smin(mask, rod(m, vec2(0.0, 0.02), vec2(0.3, 0.02), 0.075, 0.12), 0.10); mask = min(mask, rod(m, vec2(0.58, 0.12), vec2(0.86, 0.33), 0.12, 0.01)); mask = max(mask, head + 0.03); if (ghost > 0.5) { d = mask - 0.035; coat = vec4(0.97, 0.97, 0.98, 1.0); high = 0.34 * mound(d, 0.2); }
  float show = smoothstep(0.45, 0.8, rise), on = smoothstep(edge, -edge, mask) * show; coat = mix(coat, vec4(0.055, 0.05, 0.075, 1.0), on); high += 0.075 * mound(mask, 0.09) * show;
  vec2 o = vec2(sign(h.x) * 0.40, -0.01); float lid = mix(0.30, -0.27, c.z) - 0.20 * (m.x - 0.40), white_ = max(egg(h - o, vec2(0.265, 0.255)), lid - h.y); on = smoothstep(edge, -edge, white_) * show * step(0.06, c.z); coat = mix(coat, vec4(0.97, 0.97, 0.98, 1.0), on); high += 0.07 * mound(white_, 0.12) * show;
  vec2 g = h - o - vec2(0.105, 0.085) * c.xy - vec2(0.0, 0.015); float iris = max(length(g) - 0.165, white_ + 0.012), pupil = max(length(g) - 0.092, white_ + 0.012), glint = length(g - vec2(-0.055, -0.065)) - 0.042; on = step(0.06, c.z) * show;
  // 閉じた目：下へふくらんだ、細い線
  if (c.z < 0.06) { vec2 z = h - o - vec2(0.0, 0.02); float shut_ = max(abs(z.y - 0.11 + 1.5 * z.x * z.x) - 0.026, abs(z.x) - 0.20); coat = mix(coat, vec4(0.97, 0.97, 0.98, 1.0), smoothstep(edge, -edge, shut_) * show); }
  coat = mix(coat, vec4(inner, 1.0), smoothstep(edge, -edge, iris) * on); coat = mix(coat, vec4(0.03, 0.025, 0.05, 1.0), smoothstep(edge, -edge, pupil) * on); coat = mix(coat, vec4(1.0), smoothstep(edge, -edge, max(glint, white_)) * on);
  // 口：片方だけの牙
  vec2 u = h - vec2(0.02, 0.44); float bow = u.y + e.x * u.x * u.x * 1.6 - 0.02 * e.x, thin = max(abs(bow) - 0.022, abs(u.x) - 0.24), open = max(max(-bow, length(u * vec2(1.0, 1.0 / max(c.w, 0.05) * 0.62)) - 0.25), abs(u.x) - 0.26), lips = (c.w > 0.05 ? min(thin, open) : thin) + ghost * 9.0; coat = mix(coat, vec4(0.24, 0.03, 0.13, 1.0), smoothstep(edge, -edge, lips) * show); high -= 0.05 * smoothstep(0.03, -0.05, lips) * show;
  if (c.w > 0.05 && ghost < 0.5) { float tongue = max(open + 0.015, length(u - vec2(-0.02, 0.21 + 0.12 * c.w)) - 0.16), fang = max(max(-bow - 0.004, bow - 0.13 + abs(u.x - 0.13) * 2.3), -0.02 - u.y); coat = mix(coat, vec4(0.93, 0.27, 0.36, 1.0), smoothstep(edge, -edge, tongue) * show); coat = mix(coat, vec4(1.0), smoothstep(edge, -edge, fang) * show); }
  high *= mix(0.42, 1.0, smoothstep(0.0, 1.0, rise)); return d;
}`;
