/**
 * 2077 の街の壁。真正面から写した絵（色・明かりの当たり方・灯り・ガラス・奥行き。scripts/make-cyber-walls.py）を、
 * 画素ごとに奥へたどって、窓・室外機・配管・ベランダが、ほんとうに出っぱって見える壁にする。
 * 絵は、幅 1 間・4 階ぶんの列が 16 種類（下の 4 種類は、道に面した店や入口）。建物ごとに組を決め、左右をそろえて並べる
 */
export const CYBER_WALLS = `
uniform sampler2D walls, light, lamps, glass, form;
// 絵の深さ（m）と、1 間・4 階の幅（奥行きの絵の画素）
const float DEEP = 1.3, BAY = 128.0, BLOCK = 512.0;

/** 絵の、どの列を使うか。y は、裏返すか（文字のある列は、裏返さない） */
ivec2 column(vec2 id, float face, float bay, float block, float bays) {
  float who = hash(id * 1.7 + face * 3.1), odd = hash(vec2(bay * 7.3 + face + id.x * 3.0, block * 5.1 + id.y * 1.3));
  // 道に面した 4 種類。隣どうしは、かならず違う
  if (block > -1.5 && bays > 4.0) return ivec2(int(mod(floor(who * 4.0) + bay * (who > 0.5 ? 1.0 : 3.0), 4.0)), 0);
  float away = abs(bay - (bays - 1.0) * 0.5);
  float k = hash(id + 3.3);
  // 建物の種類：古い住まい・ベランダの団地・事務所・部屋の箱・打ち放し・機械の塔・つぎはぎ
  int set = k < 0.18 ? 0xD547 : k < 0.36 ? 0x5AAC : k < 0.50 ? 0x966F : k < 0.62 ? 0xCBB7 : k < 0.76 ? 0xE88F : k < 0.86 ? 0xCE79 : 0x4D5D;
  int slot = int(away) + (hash(id + block * 1.9) < 0.28 ? 1 : 0);
  int pick = odd < 0.10 ? (odd < 0.03 ? 14 : odd < 0.06 ? 13 : 9) : (set >> (4 * (slot & 3))) & 15;
  bool turn = bay > (bays - 1.0) * 0.5 ? true : fract(odd * 9.0) > 0.7;
  return ivec2(pick, turn && ((0xB7B4 >> pick) & 1) == 1 ? 1 : 0);
}

/**
 * でこぼこの壁を、奥へたどる。from は面の上の入口（画素。下向きがプラスで、地面が 0）、way は、奥まで進む間に動く量。
 * 粗い絵で、何もない所を大またで進み、触れそうになったら、細かい絵で確かめる。
 * 返すのは、当たった場所と奥行き。side は、横腹（1）か、上下の面（2）か。which は、当たった列
 */
vec3 carve(vec2 from, vec2 way, vec2 span, int fine, vec2 id, float face, float bays, out float side, out ivec2 which) {
  float w = 0.0;
  int level = max(fine, 4);
  vec2 go = step(vec2(0.0), way), nudge = (go * 2.0 - 1.0) * 0.01, block = vec2(1e5);
  way += nudge * 0.01;
  side = 0.0;
  which = ivec2(0);
  for (int i = 0; i < 44; i++) {
    float size = float(1 << level);
    // 境を越えた向きへだけ、少し進めて、次の升に入る。もう片方も同じだけ進めると、角のすぐそばで、天井に当たった線を横腹と取り違えて、黒い点が散る
    vec2 into = nudge * (side == 1.0 ? vec2(1.0, 0.1) : side == 2.0 ? vec2(0.1, 1.0) : vec2(0.1));
    vec2 cell = floor((from + way * w + into) / size), corner = cell * size;
    float near = 0.0;
    if (corner.x >= 0.0 && corner.x < span.x && corner.y < 0.0 && corner.y >= -span.y) {
      vec2 at = floor(corner / vec2(BAY, BLOCK));
      if (at != block) { block = at; which = column(id, face, at.x, at.y, bays); }
      ivec2 at_ = ivec2(cell - at * vec2(BAY, BLOCK) / size);
      if (which.y == 1) at_.x = (128 >> level) - 1 - at_.x;
      ivec2 shelf = level == 0 ? ivec2(0) : ivec2(1024, 1024 - (2048 >> level));
      near = texelFetch(form, shelf + at_ + (ivec2(which.x & 7, which.x >> 3) * ivec2(128, 512) >> level), 0).r;
    }
    if (near > w) {
      vec2 exit = ((cell + go) * size - from) / way;
      float leave = min(exit.x, exit.y);
      if (near >= leave) {
        w = leave;
        side = exit.x < exit.y ? 1.0 : 2.0;
        level = min(level + 1, 6);
        continue;
      }
      w = near;
      side = 0.0;
    }
    if (level <= fine) break;
    level--;
  }
  return vec3(from + way * w, w);
}
`;
