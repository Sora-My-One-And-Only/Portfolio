import { NoColorSpace, RepeatWrapping, SRGBColorSpace, type Texture, TextureLoader } from 'three';
import { rest } from '../../rest';
import { LIT, look } from './look';

const all = import.meta.glob<string>('../../../assets/worlds/pt/*.webp', { eager: true, query: '?url', import: 'default' });
export const art = (name: string) => all[`../../../assets/worlds/pt/${name}.webp`];
/** 絵を 1 枚読む。color は色の絵、tiled はくり返す絵 */
export async function open(name: string, color: boolean, tiled = true) {
  const map = await new TextureLoader().loadAsync(art(name)); map.flipY = false; map.colorSpace = color ? SRGBColorSpace : NoColorSpace; if (tiled) map.wrapS = map.wrapT = RepeatWrapping; map.anisotropy = 8; await rest(); return map;
}
const pair = (name: string, base: Texture, mat: Texture) => ({ [`t${name}`]: { value: base }, [`m${name}`]: { value: mat } }), maps = (name: string) => `uniform sampler2D t${name}, m${name};`;
/** くり返す材質を、板に着せる。q は絵の場所、gx・gy は、絵の右と上が、部屋のどちらを向くか */
const LAY = /* glsl */ `
vec3 lean(vec3 to, vec3 gx, vec3 gy, vec2 m, float k) { m = (m * 2.0 - 1.0) * k; return normalize(to + gx * m.x + gy * m.y); }
/** 面の向きと、絵の場所の変わり方から、絵の右と上の向きを出す */
void sides(vec3 to, vec2 q, out vec3 gx, out vec3 gy) { vec3 a = dFdx(vP), b = dFdy(vP), u = cross(b, to), v = cross(to, a); vec2 da = dFdx(q), db = dFdy(q); gx = u * da.x + v * db.x; gy = -(u * da.y + v * db.y); float k = inversesqrt(max(max(dot(gx, gx), dot(gy, gy)), 1e-20)); gx *= k; gy *= k; }`;

/** 壁の漆喰。同じ絵の並びが目につかないよう、大きなむらで、横向きに敷いた分と混ぜる。文字のうしろは、水のしみた跡で暗い（ふちは、ぎざぎざで、少し濃く、下へ垂れている） */
const WALL = /* glsl */ `
  vec2 q = vAt / 2.55, r = vec2(vAt.y, -vAt.x) / 2.31 + vec2(0.37, 0.61); vec3 gx, gy; sides(plain, vAt, gx, gy); float w = smoothstep(0.42, 0.58, waves(vAt * 0.62 + 3.1));
  vec4 a = texture(mPlaster, q), b = texture(mPlaster, r); vec3 c = mix(texture(tPlaster, q).rgb, texture(tPlaster, r).rgb, w); vec2 ma = a.xy * 2.0 - 1.0, mb = b.xy * 2.0 - 1.0, m = mix(ma, vec2(-mb.y, mb.x), w); rough = mix(a.b, b.b, w) * 0.72 + 0.16; to = normalize(plain + (gx * m.x + gy * m.y) * 1.25);
  float o = texture(tLight, vGlim).a, big = waves(vAt * 0.9 + 8.7), fine = waves(vAt * 5.3), dirt = (1.0 - smoothstep(0.62, 1.0, o + 0.16 * (fine - 0.5))) * 0.75 + smoothstep(0.55, 0.0, vAt.y + 0.35 * (big - 0.5)) * 0.35; float g = dot(c, vec3(0.3, 0.6, 0.1));
  c = mix(c, vec3(g) * vec3(1.05, 1.0, 0.78), 0.34) * mix(0.62, 1.08, big) * vec3(0.52, 0.50, 0.56); c = mix(c, c * vec3(0.36, 0.31, 0.25), clamp(dirt, 0.0, 0.9)); float seen = 9.0, deep = 0.0, ragged = 1.5 * (waves(vAt * 1.9 + 5.2) - 0.5) + 0.5 * (fine - 0.5), runs = waves(vec2(vAt.x * 7.0, vAt.y * 0.8));
  for (int i = 0; i < 3; i++) { vec3 h = vP - uDamp[i].xyz, d = abs(h) / uSpan[i]; float e = length(max(d - 0.55, 0.0)) / 0.45 + max(max(d.x, d.y), d.z) * 0.12; e += (ragged - 0.9 * runs * clamp(-h.y / uSpan[i].y, 0.0, 1.0)) * smoothstep(0.30, 0.95, e) + 9.0 * max(0.0, 1.0 - uDamp[i].w); if (e < seen) { seen = e; deep = uDamp[i].w - 1.0; } }
  float wet = 0.42 * smoothstep(1.20, 1.04, seen) + 0.58 * smoothstep(1.06, 0.40, seen), tide = (seen - 1.10) / 0.055; c *= 1.0 - 0.22 * exp(-tide * tide);
  c *= mix(vec3(1.0), vec3(1.42, 1.16, 0.56), smoothstep(3.4, 0.7, distance(vP, vec3(uEnd, 1.3, -MID)))); c *= mix(vec3(1.0), vec3(0.30, 0.29, 0.30) * (1.0 - 0.42 * deep), wet); rough = mix(rough, rough * 0.86, wet); to = normalize(mix(to, plain, wet * 0.35)); base = c * vTint; open = mix(1.0, o, 0.35);`;
/** 床：寄木（互い違いの、細い板）。1 枚ごとに、木目・色・傾きが違う。真ん中は、人の歩いた分だけ、つやがない */
const FLOOR = /* glsl */ `
  const float K = 6.0, WIDE = 0.074; vec2 z = vP.xz * mat2(0.70711, 0.70711, -0.70711, 0.70711) / WIDE, i = floor(z), f = fract(z), dx = dFdx(z), dy = dFdy(z); float r = mod(i.x - i.y, 2.0 * K); bool lie = r < K; float up = mod(i.y - i.x - 1.0, 2.0 * K);
  vec2 at = lie ? vec2(r + f.x, f.y) : vec2(up + f.y, f.x), id = lie ? vec2(i.x - r, i.y) : vec2(i.x + 0.5, i.y - up), ga = lie ? dx : dx.yx, gb = lie ? dy : dy.yx; float s1 = h1(id * 1.37 + 2.1), s2 = h1(id * 2.11 + 7.7), s3 = h1(id * 0.73 + 31.0); const float T = WIDE / 0.62;
  vec2 q = at.yx * T + vec2(s1, s2) * 7.0, qa = ga.yx * T, qb = gb.yx * T; vec3 c = textureGrad(tWood, q, qa, qb).rgb; vec4 m = textureGrad(mWood, q, qa, qb); vec3 along = lie ? vec3(0.70711, 0.0, -0.70711) : vec3(0.70711, 0.0, 0.70711), across = lie ? vec3(0.70711, 0.0, 0.70711) : vec3(0.70711, 0.0, -0.70711);
  vec2 e = min(at, vec2(K, 1.0) - at) * WIDE; float px = max(length(dx), length(dy)) * WIDE, d = min(e.x, e.y), gap = 1.0 - smoothstep(0.0006, 0.0016 + px, d), rim = 1.0 - smoothstep(0.0, 0.005 + px, d); float g = dot(c, vec3(0.45, 0.45, 0.1)), walk = waves(vP.xz * 1.7);
  c = mix(vec3(g), c, 0.16) * vec3(1.06, 0.74, 0.46) * mix(0.62, 1.22, s3); c = mix(c, c * vec3(1.12, 1.0, 0.86), s1); float lane = vP.x < HALF + 0.01 && vP.z > -NEAR ? abs(vP.x) : abs(vP.z + MID), trod = smoothstep(0.75, 0.15, lane + 0.5 * (walk - 0.5)), o = texture(tLight, vGlim).a, dust = 1.0 - smoothstep(0.55, 0.95, o);
  c *= mix(1.0, 0.16, gap * smoothstep(0.02, 0.004, px)); c = mix(c, vec3(g) * 1.25, trod * 0.25); rough = clamp(0.20 + 0.36 * m.b + trod * 0.16 + (walk - 0.5) * 0.22 + rim * 0.1 + dust * 0.2, 0.12, 0.9);
  vec2 n = (m.xy * 2.0 - 1.0) * 0.7 + vec2((s1 - 0.5), (s2 - 0.5)) * 0.022; to = normalize(plain + across * n.x + along * n.y + (lie ? 1.0 : 1.0) * across * sign(at.y - 0.5) * rim * 0.10 * step(e.y, e.x)); base = c * 0.55; open = mix(1.0, o, 0.6);`;
/** 古い白いペンキ。vTint は、部品ごとの色と汚れ */
const IVORY = /* glsl */ `
  vec2 q = vAt / 0.92; vec3 gx, gy; sides(plain, vAt, gx, gy); vec4 m = texture(mIvory, q); vec3 c = texture(tIvory, q).rgb; float g = dot(c, vec3(0.3, 0.6, 0.1)), n = waves(vAt * 2.3), f = waves(vAt * 9.0); c = mix(c, vec3(g) * vec3(1.0, 0.96, 0.84), 0.45); to = lean(plain, gx, gy, m.xy, 0.9);
  c = mix(c, c * vec3(0.42, 0.34, 0.22), smoothstep(0.42, 0.78, n + 0.25 * (f - 0.5)) * 0.6); rough = 0.30 + 0.45 * m.b; base = c * 0.40 * vTint;`;
/** 桃花心木。木目は、絵の縦に走る */
const WOOD = /* glsl */ `
  vec2 q = vAt / 0.80; vec3 gx, gy; sides(plain, vAt, gx, gy); vec4 m = texture(mWood, q); vec3 c = texture(tWood, q).rgb; to = lean(plain, gx, gy, m.xy, 0.8); float g = dot(c, vec3(0.45, 0.45, 0.1)); base = mix(vec3(g), c, 0.40) * vec3(0.98, 0.74, 0.54) * 0.62 * vTint; rough = 0.17 + 0.55 * m.b;`;
/** ぬいぐるみの、色のむらと、しみ */
const FUZZ = /* glsl */ `vec3 dye(vec3 q) { return vTint * mix(0.74, 1.12, waves(q.xy * 9.0 + q.z * 6.0)) * mix(vec3(1.0), vec3(0.72, 0.60, 0.47), smoothstep(0.52, 0.74, waves(q.zy * 6.0 + 19.0)) * 0.8); }`;
/** うさぎの戸と枠。絵は、閉じた戸を正面から見たもの。面の向きも、その向きで書いてある */
const DOOR = /* glsl */ `
  vec4 m = texture(mDoor, vAt); base = texture(tDoor, vAt).rgb; vec3 a = vec3(m.xy * 2.0 - 1.0, 0.0); a.z = sqrt(max(0.0, 1.0 - dot(a.xy, a.xy))); to = normalize(vRight * a.x + vUp * a.y + cross(vRight, vUp) * a.z) * (gl_FrontFacing ? 1.0 : -1.0); rough = m.b;`;

export async function skins(small = false) {
  const names = ['plaster', 'mahogany', 'ivory', 'brass', 'satin'], got = await Promise.all([...names.flatMap(name => [open(`${name}-base`, true), open(`${name}-mat`, false)]), open('door-base', true, false), open('door-mat', false, false), open('light', false, false)]);
  const [pb, pm, wb, wm, ib, im, bb, bm, sb, sm, db, dm, light] = got; LIT.tLight.value = light;
  const wood = pair('Wood', wb, wm), damp = { uDamp: LIT.uDamp, uSpan: LIT.uSpan };
  return {
    wall: look({ name: 'wall', body: WALL, head: `${maps('Plaster')} uniform vec4 uDamp[3]; uniform vec3 uSpan[3]; ${LAY}`, own: { ...pair('Plaster', pb, pm), ...damp }, lies: true }),
    roof: look({ name: 'roof', body: `${WALL} base *= vec3(1.25, 1.28, 1.6);`, head: `${maps('Plaster')} uniform vec4 uDamp[3]; uniform vec3 uSpan[3]; ${LAY}`, own: { ...pair('Plaster', pb, pm), ...damp }, lies: true }),
    floor: look({ name: 'floor', body: FLOOR, head: maps('Wood'), own: wood, lies: true, mirror: 1 }),
    trim: look({ name: 'trim', body: `${IVORY} open = mix(1.0, texture(tLight, vGlim).a, 0.5);`, head: maps('Ivory') + LAY, own: pair('Ivory', ib, im), lies: true, mirror: 0.8 }),
    ivory: look({ name: 'ivory', body: IVORY, head: maps('Ivory') + LAY, own: pair('Ivory', ib, im), mirror: 0.8 }),
    wood: look({ name: 'wood', body: WOOD, head: maps('Wood') + LAY, own: wood, mirror: 1 }),
    door: look({ name: 'door', body: DOOR, head: 'uniform sampler2D tDoor, mDoor;', own: { tDoor: { value: db }, mDoor: { value: dm } }, mirror: 1, both: true }),
    brass: look({ name: 'brass', body: `vec2 q = vAt / 0.22; vec3 gx, gy; sides(plain, vAt, gx, gy); vec4 m = texture(mBrass, q); vec3 c = texture(tBrass, q).rgb; to = lean(plain, gx, gy, m.xy, 0.7); base = c * vec3(1.5, 1.7, 1.9) * vTint; rough = 0.18 + 0.5 * m.b; metal = 1.0;`, head: maps('Brass') + LAY, own: pair('Brass', bb, bm), mirror: 1 }),
    satin: look({ name: 'satin', body: `vec2 q = vAt.yx / 0.76; vec3 gx, gy; sides(plain, vAt.yx, gx, gy); vec4 m = texture(mSatin, q); vec3 c = texture(tSatin, q).rgb; to = lean(plain, gx, gy, m.xy, 0.8); vec3 v = normalize(cameraPosition - vP); float edge = pow(1.0 - abs(dot(to, v)), 2.0); base = c * vec3(1.55, 0.9, 0.9) * (0.8 + 1.5 * edge); rough = 0.30 + 0.35 * m.b;`, head: maps('Satin') + LAY, own: pair('Satin', sb, sm), mirror: 0.8, both: true }),
    glass: (body: string) => look({ name: 'glass', body, head: 'uniform vec2 uWho;', own: { uWho: LIT.uWho }, mirror: 1 }),
    /** 小物：色は頂点、照りと金物らしさは uv */
    bits: look({ name: 'bits', body: 'rough = 1.0 - vAt.x; metal = vAt.y; float n = waves(vP.xy * 60.0 + vP.z * 37.0); rough = clamp(rough + (n - 0.5) * 0.14, 0.06, 1.0); base *= 0.92 + 0.16 * n;', mirror: 1 }),
    /** 古いぬいぐるみの、毛の下の布。体の上の場所は、uv と glim の x に、毛の残りぐあいは、glim の y に入れてある（すり切れた所は、織り目が見える） */
    plush: look({ name: 'plush', both: true, head: FUZZ, body: `vec3 q = vec3(vAt, vGlim.x), v = normalize(cameraPosition - vP), side = abs(plain); vec2 w = (side.x > max(side.y, side.z) ? q.zy : side.y > side.z ? q.xz : q.xy) * 1800.0; float worn = 1.0 - smoothstep(0.05, 0.5, vGlim.y), keep = clamp(1.5 - max(length(dFdx(w)), length(dFdy(w))) * 0.6, 0.0, 1.0), knit = sin(w.x) * sin(w.y);
  to = normalize(plain + (vRight * cos(w.x) * sin(w.y) + vUp * sin(w.x) * cos(w.y)) * 0.3 * keep * worn); base = dye(q) * mix(0.55, 1.10 + 0.16 * knit * keep, worn) * (1.0 + 0.5 * pow(1.0 - clamp(abs(dot(plain, v)), 0.0, 1.0), 2.5)); rough = 0.95;` }),
    /** その上の、短い毛 */
    nap: look({ name: 'nap', head: FUZZ, fur: { long: 0.0085, layers: small ? 7 : 12, thick: 0.23, streak: 1.9, root: 0.58, lie: 0.8, comb: 'vec3(0.0, -1.0, 0.15)', every: true }, body: `vec3 q = vec3(vAt, vGlim.x), v = normalize(cameraPosition - vP); base = dye(q) * (1.0 + 0.7 * pow(1.0 - clamp(abs(dot(plain, v)), 0.0, 1.0), 2.6)); rough = 0.95; open = mix(0.72, 1.0, high);` }),
    /** 台紙・厚紙 */
    card: look({ name: 'card', body: 'base = vTint * mix(0.90, 1.06, waves(vP.xy * 5.0 + vP.z * 3.0)); rough = 0.85;' }),
    /** 茶色い紙。しわは、三角の小さな面を、いくつもの細かさで重ねて作る（折れ目が、とがった線になる） */
    paper: look({ name: 'paper', head: `${LAY} vec2 facet(vec2 p) { vec2 s = floor(p + (p.x + p.y) * 0.3660254), d = p - s + (s.x + s.y) * 0.21132487, o = d.x > d.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0), b = o - 0.21132487, c = vec2(0.57735027); float h = h1(s + 3.7), hb = h1(s + o + 3.7) - h, hc = h1(s + 4.7) - h; return vec2(hb * c.y - hc * b.y, hc * b.x - hb * c.x) / (b.x * c.y - b.y * c.x); }`,
      body: `vec3 gx, gy; sides(plain, vAt, gx, gy); vec2 w = vAt * 9.0, q = vAt + (vec2(waves(w), waves(w + 31.0)) - 0.5) * 0.10, g = facet(q * 26.0) + facet((q * mat2(0.8, 0.6, -0.6, 0.8)) * 58.0) * 0.6 + facet((q * mat2(0.35, 0.94, -0.94, 0.35)) * 124.0) * 0.3; to = normalize(plain - (gx * g.x + gy * g.y) * 0.30);
  float n = waves(vAt * 23.0), stain = smoothstep(0.60, 0.70, waves(vAt * 11.0 + 6.0)), ridge = length(g); base = mix(vec3(0.150, 0.092, 0.048), vec3(0.112, 0.066, 0.033), n) * (1.0 - 0.16 * stain) * (0.90 + 0.08 * ridge); rough = 0.66; open = gl_FrontFacing ? 1.0 : 0.3;`, both: true }),
    /** 時計の数字 */
    dial: (map: Texture) => look({ name: 'dial', body: 'vec2 q = vec2(vP.x, vP.y); base = vec3(0.008); rough = 0.10; vec3 c = texture(tDial, vAt).rgb; glow = c * c * vec3(2.6, 1.4, 1.2) * uDial;', head: 'uniform sampler2D tDial; uniform float uDial;', own: { tDial: { value: map }, uDial: LIT.uDial }, mirror: 1 }),
    /** 額の中の絵。届くまでは、暗い紙。uPower は、当たっている明かりの強さ（1 で、画面の色のまま） */
    photo: () => look({ name: 'photo', body: 'vec3 c = uHas > 0.5 ? texture(tPicture, vAt).rgb : vec3(0.0); if (uOld > 0.5) { vec2 q = vAt - 0.5; float g = dot(c, vec3(0.32, 0.56, 0.12)), worn = smoothstep(0.34, 0.78, length(q * vec2(1.0, 1.05)) + 0.10 * (waves(vAt * 4.0) - 0.5)); g = smoothstep(0.10, 0.74, g); g = mix(0.05 + g * 0.88, 0.66, worn * 0.60); c = pow(vec3(g) * vec3(1.04, 0.90, 0.68), vec3(2.2)); } vec3 l; float k = uPower + 0.36 * clamp(torch(vP, l).r * uBySpot, 0.0, 1.0); base = vec3(0.012, 0.011, 0.009); rough = uOld > 0.5 ? 0.58 : 0.66; if (uOld < 0.5) { base = vec3(0.006); metal = 1.0; } glow = uHas > 0.5 ? back(pow(c, vec3(1.0 / 2.2))) * k : vec3(0.0);', head: 'uniform sampler2D tPicture; uniform float uHas, uPower, uBySpot, uOld;', own: { tPicture: { value: null }, /** 古い、茶色の写真（絵は、画面の色のまま入っている） */ uOld: { value: 0 }, uHas: { value: 0 }, uPower: { value: 1 }, uBySpot: LIT.uBySpot }, mirror: 0.5 }),
    /** 自分で光るもの */
    lamp: look({ name: 'lamp', body: 'glow = vTint * vAt.x * (vAt.y < 0.5 ? uBeam1 : uBeam2); base = vec3(0.02);', both: true }),
    drop() { got.forEach(one => one.dispose()); },
  };
}
export type Skins = Awaited<ReturnType<typeof skins>>;
