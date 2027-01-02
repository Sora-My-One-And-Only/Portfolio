import { type BufferGeometry, BoxGeometry, Mesh, PlaneGeometry, type Vector3Tuple } from 'three';
import { bit, slab } from '../parts';
import { type Dress, per, worn } from '../skins';
import { stuff, unlit } from './look';
import type { Cloth } from './room';

/** 部品の「金物らしさ」を、木目の向きの目印に借りる：0 は、部品の長いほう（横）へ、1 は、縦へ流す */
export const UP = 1;
/**
 * 事務所の机と、壁の見切りの木：赤みのある、古いマホガニー。木目は、どの面でも、板の長いほうへ流す。
 * 絵の縞は、遠目に強すぎるので、濃淡を半分にする。角と、手の触れる所は、ニスが擦れて、つやが落ちる
 */
export const mahogany = (wood: Dress) => stuff({
  own: worn('wood', wood),
  head: `bool up_; int way_; vec2 at_; int turned() { vec3 n = abs(cross(dFdx(vWorld), dFdy(vWorld))); return n.y > max(n.x, n.z) ? 0 : n.z > n.x ? 1 : 2; }
vec2 lay(int f) { return (f == 0 ? vSpot.zx : f == 1 ? (up_ ? vSpot.xy + vec2(floor(vSpot.x * 1.63) * 0.37, 0.0) : vSpot.yx) : vSpot.yz) * ${per(wood)}; }
vec3 tilt() { vec3 t = texture2D(woodNor, at_).xyz * 2.0 - 1.0; return way_ == 0 ? vec3(t.y, 0.0, t.x) : way_ == 2 ? vec3(0.0, t.x, t.y) : up_ ? vec3(t.x, t.y, 0.0) : vec3(t.y, t.x, 0.0); }`,
  paint: `up_ = metal > 0.5; metal = 0.0; way_ = turned(); at_ = lay(way_); vec3 orm = texture2D(woodOrm, at_).rgb, art = texture2D(woodArt, at_).rgb * ${(wood.gain * 6.6).toFixed(3)}; float grain = mix(1.0, dot(art, vec3(0.30, 0.55, 0.15)), 0.52), big = n3(vSpot * vec3(2.6, 3.4, 2.6));
    diffuseColor.rgb *= grain * (0.74 + 0.52 * big) * mix(vec3(1.0), vec3(0.50, 0.42, 0.40), smoothstep(0.16, 0.0, vSpot.y) * 0.8); gloss = clamp(0.86 - orm.g * 0.62 - 0.16 * smoothstep(0.45, 0.8, big), 0.1, 0.9);`,
  lean: 'tilt() * 0.5',
});

/** 腰板の高さ・壁の奥行き・鏡板 1 枚の幅 */
const RAIL = 1.12, BACK = -1.7, CELL = 0.62;
/**
 * 奥の壁。下は、鏡板を並べた腰板（縦の桟と鏡板は縦、上下の桟は横の木目。板 1 枚ごとに、木目をずらす）、上は、煙で煤けた漆喰。
 * ブラインド越しの月明かりが、斜めの縞になって射す
 */
export function wall({ wood, plaster, boards }: Cloth, small: BufferGeometry[]) {
  const face = new Mesh(bit(new PlaneGeometry(14, 6.2), '#4a3b40', { at: [0, 3.1, BACK] }), stuff({
    own: { ...worn('wood', wood), ...worn('plaster', plaster) },
    head: `const vec2 WOOD = ${per(wood)}, LIME = ${per(plaster)} * 0.55; const float OAK = ${(wood.gain * 0.30).toFixed(3)}, PALE = ${(plaster.gain * 0.36).toFixed(3)}; vec3 tilt_; float low_, edge_;`,
    paint: `vec2 q = vSpot.xy, dx = dFdx(q), dy = dFdy(q), c = vec2(fract(q.x / ${CELL}) - 0.5, (q.y - 0.60) / 0.80); low_ = step(q.y, ${RAIL}); edge_ = max(abs(c.x) * 2.0, abs(c.y) * 2.0); metal = 0.0;
      if (low_ > 0.5) {
        float no = floor(q.x / ${CELL}), big = n3(vec3(no * 3.7, q.y * 2.0, 3.0)), groove = smoothstep(0.90, 0.85, edge_) * smoothstep(0.72, 0.77, edge_); bool rail = abs(c.y) * 2.0 > 0.80 && abs(c.x) * 2.0 < 0.80; vec2 at = (rail ? q.yx + vec2(0.31, no * 0.23) : q + vec2(no * 0.37, no * 0.19)) * WOOD; if (rail) { dx = dx.yx; dy = dy.yx; } dx *= WOOD; dy *= WOOD;
        float l = dot(textureGrad(woodArt, at, dx, dy).rgb, vec3(0.36, 0.26, 0.08)) * OAK * 3.3; diffuseColor.rgb = mix(vec3(0.060, 0.024, 0.017), vec3(0.060, 0.024, 0.017) * l * 9.0, 0.5) * (0.72 + 0.56 * big) * (1.0 - 0.62 * groove) * mix(0.45, 1.0, smoothstep(0.10, 0.34, q.y)); tilt_ = (textureGrad(woodNor, at, dx, dy).xyz * 2.0 - 1.0) * 0.4; gloss = 0.52 - 0.12 * big;
      } else { q *= LIME; dx *= LIME; dy *= LIME; diffuseColor.rgb = textureGrad(plasterArt, q, dx, dy).rgb * vec3(1.10, 0.84, 1.06) * PALE * (0.72 + 0.46 * n3(vec3(vSpot.xy * 1.4, 2.0))); tilt_ = textureGrad(plasterNor, q, dx, dy).xyz * 2.0 - 1.0; gloss = 0.10; }`,
    bump: 'low_ > 0.5 ? 0.008 * smoothstep(0.90, 0.86, edge_) * -1.0 + 0.014 * smoothstep(0.76, 0.62, edge_) : 0.0',
    lean: 'tilt_ * vec3(1.0, 1.0, 0.0)',
    shine: 'vec2 q = vSpot.xy - vec2(-1.55, 1.95); q.x += q.y * 0.42; float in_ = smoothstep(0.92, 0.80, abs(q.x)) * smoothstep(1.0, 0.86, abs(q.y)), slat = smoothstep(0.26, 0.40, abs(fract(q.y * 6.4) - 0.5)) * (1.0 - 0.9 * smoothstep(0.035, 0.02, abs(q.x))); lit += vec3(0.13, 0.19, 0.42) * in_ * slat * 0.72;',
  }));
  // 腰板の上の見切りと、床ぎわの幅木
  const long = (h: number, d: number, y: number, r: number, tint: string) => bit(slab(14, h, d, r), tint, { at: [0, y, BACK + d / 2] }); small.push(long(0.050, 0.060, RAIL + 0.010, 0.016, '#43201a'), long(0.026, 0.036, RAIL - 0.034, 0.010, '#3a1a15'), long(0.150, 0.030, 0.075, 0.010, '#33160f'));
  return { face, ground: floor(boards) };
}
/** 床：手前へ長く張った、古い板。人の歩く所だけ、ニスが擦れて白っぽい。机と壁の足もとは、暗く落とす */
function floor(boards: Dress) {
  const one = new Mesh(bit(new PlaneGeometry(14, 6.4).rotateX(-Math.PI / 2), '#ffffff', { at: [0, 0, BACK + 3.2] }), unlit(stuff({
    own: worn('board', boards), head: `const vec2 PLANK = ${per(boards)}; float foot_;`,
    paint: `vec2 q = vSpot.xz * PLANK; vec3 art = texture2D(boardArt, q).rgb * ${(boards.gain * 0.36).toFixed(3)}, orm = texture2D(boardOrm, q).rgb; float tread = smoothstep(0.34, 0.74, n3(vec3(vSpot.xz * vec2(1.1, 0.8), 2.0)));
      vec2 d = abs(vSpot.xz - vec2(0.0, 0.98)) - vec2(1.22, 0.46); foot_ = smoothstep(-0.02, 0.50, length(max(d, 0.0))) * smoothstep(0.0, 0.55, vSpot.z - ${BACK.toFixed(1)});
      diffuseColor.rgb = mix(vec3(dot(art, vec3(0.30, 0.55, 0.15))), art, 0.55) * mix(vec3(0.82, 0.74, 0.72), vec3(1.16, 1.08, 1.02), tread) * mix(0.25, 1.0, foot_) * (0.55 + 0.45 * orm.r); gloss = clamp(0.80 - orm.g * 0.60 - 0.22 * tread, 0.08, 0.8); metal = 0.0;`,
    lean: '(texture2D(boardNor, vSpot.xz * PLANK).xzy * 2.0 - 1.0) * vec3(1.0, 0.0, -1.0) * 0.8',
  })));
  { const { material: look } = one, base = look.onBeforeCompile; look.onBeforeCompile = (shader, renderer) => { base.call(look, shader, renderer); /* 看板と灯りの照り返しは、机の陰では消す（どちらの明かりも、影を落とさない） */ shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular *= foot_; reflectedLight.directDiffuse *= 0.25 + 0.75 * foot_;'); }; }
  return one;
}

/** 天板の高さ */
export const TOP = 0.80;
/** 事務所の机：角の丸い天板・鏡板の前面・両袖。返すのは、1 つにまとめる前の部品 */
export function desk() {
  const [OAK, DEEP, PALE] = ['#4a2214', '#24100a', '#552818'], all: BufferGeometry[] = [], at = (w: number, h: number, d: number, to: Vector3Tuple, tint = OAK, r = 0.006, up = 0) => all.push(bit(slab(w, h, d, r), tint, { at: to }, 0.4, up));
  at(2.60, 0.050, 1.00, [0, TOP - 0.025, 0.98], OAK, 0.016); at(2.54, 0.026, 0.96, [0, TOP - 0.063, 0.98], '#33160c', 0.010); at(2.48, 0.034, 0.92, [0, TOP - 0.092, 0.98], '#3d1b10', 0.014);
  all.push(bit(new BoxGeometry(2.36, 0.66, 0.05), '#3d1b10', { at: [0, 0.38, 1.395] }, 0.4)); for (const s of [-1, 1]) all.push(bit(new BoxGeometry(0.62, 0.66, 0.84), OAK, { at: [s * 0.90, 0.38, 0.98] }, 0.4)); at(2.46, 0.085, 0.90, [0, 0.043, 0.99], '#33160c', 0.012);
  // 前面：縦の桟の間に、額縁のような枠と、盛り上がった鏡板
  for (let i = 0; i < 5; i++) at(0.062, 0.62, 0.028, [-1.17 + i * 0.585, 0.395, 1.426], '#44200f', 0.008, UP);
  for (let i = 0; i < 4; i++) { const x = -0.8775 + i * 0.585, z = 1.424; for (const s of [-1, 1]) { at(0.46, 0.040, 0.026, [x, 0.395 + s * 0.255, z], OAK, 0.011); at(0.040, 0.47, 0.026, [x + s * 0.212, 0.395, z], OAK, 0.011, UP); } all.push(bit(new BoxGeometry(0.40, 0.48, 0.004), DEEP, { at: [x, 0.395, 1.421] }, 0.4, UP)); at(0.335, 0.420, 0.024, [x, 0.395, 1.424], PALE, 0.011, UP); }
  return all;
}
