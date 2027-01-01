/**
 * 2077 の街の、当たった壁 1 点の色。でこぼこ（cyber-walls.ts）をたどってから、空・道の灯り・広告・縦の看板が、それぞれの向きから照らす。
 * 広告は、壁から離して掛けた、厚みのある箱。何をどこに掛けるかは、街の表（cyber-town.ts）に書いてある
 */
export const CYBER_FACADE = `
uniform sampler2D rooms;
/** 何かに当たった所。kind は、0 = 空、1 = 壁、2 = 屋上 */
struct Hit { float t; vec3 n; vec2 id; float wide, tall, who; bool tower; int kind; };

/** 広告の画面。q は、真ん中を 0 とした場所（端が 1）。pick は、どの絵か、k は、その広告だけの数。wide と high は、となりの画素までに進む量（m） */
vec3 screen(vec2 q, float pick, float k, bool mine, float size, vec2 wide, vec2 high, float live) {
  // 枠の線は、遠くや斜めから見ても、点線にならないように、画素の広さの分だけ太く、淡くする
  vec2 off = 0.985 - abs(q), soft = min(vec2(0.35), (abs(wide) + abs(high)) * 0.7 / size), line = clamp((0.03 + soft - off) / (0.012 + soft), 0.0, 1.0) * 0.03 / (0.03 + soft * 0.5);
  float slip = step(0.93, hash(vec2(floor(q.y * 14.0), floor(clock * 9.0 + k * 50.0)))) * step(0.72, fract(clock * 0.21 + k * 9.0)) * 0.12;
  // 指されると、信号が乱れて、もう片方の広告が、帯になってのぞく
  float hot = mine ? heat : 0.0, strip = hash(vec2(floor(q.y * 9.0), floor(clock * 7.0) + 3.0));
  slip += hot * (strip - 0.5) * 0.30 * step(0.55, fract(strip * 7.0));
  vec2 st = clamp(vec2(q.x + slip, -q.y) * 0.5 + 0.5, 0.008, 0.992);
  vec2 where = (st + vec2(mod(pick, 3.0), floor(pick / 3.0))) / vec2(3.0, 2.0);
  // 斜めに見る広告は、横だけ長くぼかす。縦横をそろえてぼかすと、読めなくなるか、粒になってちらつく
  vec2 grain = vec2(1.0 / 3.0, -0.5) / (2.0 * size);
  vec3 ad = abs(hacked - step(1.0 - hot * 0.62, strip)) < 0.5 ? textureGrad(ads, where, wide * grain, high * grain).rgb : textureGrad(hare, where, wide * grain, high * grain).rgb * 0.8;
  // 明るい所ほど抑える。間近の広告が、のっぺりと白く飛ばないように
  ad *= 1.9 / (1.0 + 0.5 * max(ad.r, max(ad.g, ad.b)));
  float lines = 0.86 + 0.14 * sin(q.y * size * 38.0) * smoothstep(0.03, 0.012, high.y);
  vec3 rim = neon(fract(k * 41.0));
  return vec3(0.012, 0.02, 0.028) * mix(0.35, 1.0, live) + (rim * 0.035 + ad * lines + rim * max(line.x, line.y) * (1.2 + 0.9 * hot)) * live;
}

/**
 * 窓の向こう。奥の壁の絵（真正面から写した部屋が、横 4 × 縦 4）を、部屋の奥行きの分だけ離して置くので、のぞく向きで見え方が変わる。
 * q は、窓のある 1 間の中の場所（左下が 0）、way は、奥へ向かう線、cell は、1 間の幅と 1 階の高さ
 */
vec3 room(vec2 q, vec3 way, vec2 cell, float pick, float spot) {
  // いちばん下の段は、窓ぎわに掛かったカーテン
  float deep = pick > 11.5 ? 0.16 : 2.9;
  vec2 to = (step(vec2(0.0), way.xy) - q) * cell / way.xy;
  float s = min(deep / way.z, min(to.x, to.y)), z = s * way.z / deep;
  vec2 at = clamp(q + way.xy * s / cell, 0.05, 0.95);
  vec2 st = (vec2(mod(pick, 4.0), floor(pick * 0.25)) + vec2(at.x, 1.0 - at.y)) * 0.25;
  return textureLod(rooms, st, clamp(log2(spot * 79.0) + 0.3, 0.0, 6.0)).rgb * mix(0.3, 1.0, z * z);
}

/** before は、ここへ来るまでの道のり、rough は、でこぼこをたどるか、dull は、映りこみのぼけ（m） */
vec3 facade(Hit h, vec3 from, vec3 rd, float before, float rough, float dull) {
  vec3 p = from + rd * h.t;
  float far = before + h.t, live = power(h.id), spot = far * pixel * 1.3 + dull;
  bool flank = abs(h.n.x) > 0.5;
  int face = flank ? 6 : 2;
  vec2 centre = (h.id + 0.5) * CELL;
  // 外から見て、右と上がプラスになる場所（m）と、線の向き（右・上・奥）
  vec2 at = vec2(flank ? (p.z - centre.y) * h.n.x : (centre.x - p.x) * h.n.z, p.y);
  vec3 way = vec3(flank ? rd.z * h.n.x : -rd.x * h.n.z, rd.y, max(-dot(rd, h.n), 1e-3));
  float sunk = rough * smoothstep(105.0, 40.0, far);
  vec2 slope = way.xy / way.z * sunk;
  // 画素 1 つが、壁の上でどれだけの広さになるか（m）。斜めに見る壁は、横だけ長い
  vec2 wide = (flank ? way.xy / way.z : vec2(1.0, 0.0)) * spot, high = vec2(0.0, spot);

  // 広告の箱。正面に当たれば、それで決まり。横腹は、壁をたどったあとに比べる
  vec4 board[2];
  float edge = 1e5;
  for (int i = 0; i < 2; i++) {
    board[i] = h.tower ? vec4(0.0) : plan(h.id, face + i * 2);
    float size = board[i].z;
    if (size <= 0.0) continue;
    vec2 q = at - board[i].xy;
    if (max(abs(q.x), abs(q.y)) < size) return screen(q / size, floor(board[i].w), fract(board[i].w), abs(h.id.x - aimed.x) + abs(h.id.y - aimed.y) + abs((flank ? 0.0 : 1.0) - aimed.z) + abs(float(i) - aimed.w) < 0.5, size, wide, high, live);
    vec2 swift = slope + vec2(1e-5), go = sign(swift), enter = (-size * go - q) / swift, leave = (size * go - q) / swift;
    float s = max(enter.x, enter.y);
    if (s > 0.0 && s < min(leave.x, leave.y) && s < 0.32) edge = min(edge, s);
  }

  // 1 間の幅と 1 階の高さは、建物の大きさに合わせて、少しだけ伸び縮みさせる
  float bays = h.tower ? 3.0 : 5.0, storeys = floor((h.tall - 0.5) / 3.25 + 0.5);
  vec2 cell = vec2((h.wide * 2.0 - 0.6) / bays, (h.tall - 0.5) / storeys), dense = BAY / cell, span = vec2(bays, storeys) * BAY;
  vec2 start = vec2(at.x + h.wide - 0.3, -at.y) * dense;
  float side_;
  ivec2 which;
  int fine = int(clamp(log2(spot * dense.y) + 0.2, 0.0, 4.0));
  vec3 hit = carve(start, vec2(slope.x, -slope.y) * dense * DEEP, span, fine, h.id, float(face), bays, side_, which);
  if (edge < hit.z * DEEP) return vec3(0.02, 0.026, 0.032) * live;

  vec2 go = vec2(slope.x < 0.0 ? -1.0 : 1.0, slope.y < 0.0 ? 1.0 : -1.0);
  vec2 on = hit.xy + go * (side_ == 1.0 ? vec2(1.0, 0.0) : side_ == 2.0 ? vec2(0.0, 1.0) : vec2(0.0));
  bool frame = on.x <= 0.0 || on.x >= span.x || on.y >= 0.0 || on.y <= -span.y;
  vec2 block = floor(on / vec2(BAY, BLOCK)), inside = on - block * vec2(BAY, BLOCK);
  if (which.y == 1) inside.x = BAY - inside.x;
  inside.x = clamp(inside.x, 0.6, BAY - 0.6);
  vec2 st = (vec2(which.x & 7, which.x >> 3) * vec2(BAY, BLOCK) + inside) / 1024.0;
  wide *= dense / 1024.0;
  high *= dense / 1024.0;

  // 建物の角は、下の段の左はし（丸窓の壁）の、端のはがれた漆喰を、屋上の縁は、上の段の右はしの、いちばん上のひさしを借りる
  if (frame) st = (on.x > 0.0 && on.x < span.x ? vec2(7.0 * BAY + mod(on.x, BAY), 5.0 + min(abs(on.y + span.y) * 0.5, 9.0)) : vec2(on.x > 0.0 ? on.x - span.x + 1.5 : on.x + 13.5, BLOCK + mod(on.y, BLOCK))) / 1024.0;
  vec3 paint = textureGrad(walls, st, wide, high).rgb * (frame ? 0.7 : 1.0), lit = textureGrad(light, st, wide, high).rgb;
  float lamp = 0.0, pane = 0.0, slick = 0.0;
  if (!frame) {
    lamp = textureGrad(lamps, st, wide, high).r;
    vec2 smooth_ = textureGrad(glass, st, wide, high).rg;
    pane = side_ == 0.0 ? smooth_.r : 0.0;
    slick = smooth_.g;
    if (which.y == 1) lit = lit.rbg;
  }
  // 出っぱりの横腹と、上下の面は、向いているほうからだけ照らされる
  if (side_ == 1.0) lit *= go.x > 0.0 ? vec3(0.5, 1.3, 0.1) : vec3(0.5, 0.1, 1.3);
  if (side_ == 2.0) lit *= go.y > 0.0 ? vec3(1.5, 0.3, 0.3) : vec3(0.1, 1.2, 1.2);

  // 空の明るさは上から、道の灯りは左右の下から。灯りの色は、区画の境ごとに替わる
  float f = fract((flank ? p.z : p.x) / CELL);
  bool ahead = (flank ? h.n.x : -h.n.z) > 0.0;
  vec3 a = plan(h.id, 1).rgb * (1.0 - f * f), b = plan(h.id + (flank ? vec2(0.0, 1.0) : vec2(1.0, 0.0)), 1).rgb * (2.0 - f) * f;
  float low = exp(-p.y / 14.0) * 0.95 + 0.06;
  vec3 glare = vec3(0.050, 0.088, 0.112) * mix(0.35, 1.0, glow) * lit.r + ((ahead ? a : b) * lit.g + (ahead ? b : a) * lit.b) * low * live;
  // 広告と看板の光。掛かっている向きから、まわりの壁を染める
  for (int i = 0; i < 2; i++) {
    float size = board[i].z;
    if (size == 0.0) continue;
    vec2 q = vec2(hit.x / dense.x - h.wide + 0.3, -hit.y / dense.y) - board[i].xy, off = max(abs(q) - (size > 0.0 ? vec2(size) : vec2(0.2, -size)), 0.0), aim = q / (abs(q.x) + abs(q.y) + 0.01);
    float reach = exp(-length(off) * 0.36) * step(0.001, off.x + off.y);
    glare += plan(h.id, face + 1 + i * 2).rgb * reach * 1.15 * live * (lit.r * max(-aim.y, 0.0) + lit.g * max(aim.x, 0.0) + lit.b * max(-aim.x, 0.0) + (lit.g + lit.b) * 0.5 * max(aim.y, 0.0));
  }
  vec3 tint = mix(vec3(0.75), mix(vec3(0.62, 0.80, 0.86), vec3(0.95, 0.72, 0.60), fract(h.who * 13.0)), 0.7);
  bool shop = which.x < 4 && which.y == 0 && !frame && block.y > -1.5;
  vec3 bulb = shop ? mix(vec3(1.0, 0.80, 0.55), vec3(0.85, 0.95, 1.0), fract(h.who * 29.0 + block.x * 0.37)) : mix(neon(fract(h.who * 5.0)), vec3(1.0, 0.85, 0.65), 0.35);
  vec3 c = paint * (tint * glare + bulb * lamp * 2.2 * live);
  // 雨に濡れた塗りやタイルには、見ている先の灯りが、浅い角度ほど強く映る。でこぼこの、灯りを向いた側だけが光る
  vec3 beyond = ((way.x > 0.0) == ahead ? b : a) * low * live;
  c += (beyond * (way.x > 0.0 ? lit.b : lit.g) * 4.4 + vec3(0.11, 0.19, 0.24) * glow * lit.r) * slick * (0.05 + 0.9 * pow(1.0 - way.z, 3.0));

  if (pane > 0.01) {
    vec2 id = floor(on / BAY), q = fract(on / BAY);
    float k = hash(id + h.id * 13.1 + float(face)), dark = mix(0.22, 0.58, fract(h.who * 7.0)), blur = smoothstep(0.25, 0.9, max(abs(way.x / way.z), 1.0) * spot / cell.x);
    // 店は、いつも開いている。上の階は、住んでいる人しだい
    bool open = shop && id.y > -1.5;
    float pick = open ? float(which.x) : 4.0 + floor(fract(k * 71.0) * 12.0);
    vec3 inner = room(vec2(q.x, 1.0 - q.y), way, cell, pick, spot) * mix(open ? 1.0 : step(dark, k), open ? 1.0 : 1.0 - dark, blur) * live * 1.7;
    // 停電の間に見えるのは、ろうそくの窓だけ
    inner += vec3(1.0, 0.50, 0.16) * step(0.975, k) * (1.0 - live) * (1.0 - blur) * (0.24 + 0.05 * sin(clock * 7.0 + k * 900.0));
    float sheen = 0.05 + 0.75 * pow(1.0 - way.z, 4.0);
    vec3 back = haze(normalize(reflect(rd, h.n) + vec3(0.0, 0.08, 0.0)));
    c = mix(c, inner * (1.0 - sheen) + back * sheen + paint * glare * 0.4, pane);
  }
  return c;
}
`;
