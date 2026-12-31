import { BoxGeometry, type BufferGeometry, CapsuleGeometry, Color, CylinderGeometry, DoubleSide, Group, LatheGeometry, type Material, SphereGeometry, type Texture, TorusGeometry, Vector2, Vector3 } from 'three';
import { clays, doll, face, shadowed } from '../doll';
import { furs, groom } from '../furs';
import { limb } from '../limb';
import { bit, fuse, sole } from '../parts';
import { peltOn } from '../pelt';
import { stuff } from '../stuff';
import { tailor } from '../tailor';
import { KIND, SEAM, weaves } from '../weave';

export { between, STAND, type Stance } from '../doll';
const [FUR, SUIT, LAPEL, WHITE, TIE, SHOE] = ['#d9d8d4', '#24262b', '#2f323a', '#e9e8e4', '#8c0d15', '#0b0b0d'];
const [THIGH, SHIN, UPPER, FORE] = [0.33, 0.33, 0.235, 0.225];

/** 着るものと毛の材料。edge は、うしろの明かりが当たる、輪郭の光。env は、靴や金物に映りこむ部屋 */
export async function makings(rest: () => Promise<void>, small: boolean, env: Texture) {
  const { skull, trunk } = await clays(rest), wear = await weaves(['wool', 'canvas', 'leather', 'steel', 'fur']), edge = { rimHue: { value: new Color(0, 0, 0) }, rimWay: { value: new Vector3(0, 0, -1) }, fill: { value: 0 }, /** 毛の明るさ。白い何もない所では、毛まで白く飛ばないように、落とす */ pale: { value: 1 } };
  const rim = 'float skim = 1.0 - abs(dot(normal, normalize(vViewPosition))); lit += rimHue * pow(skim, 2.2) * smoothstep(-0.35, 0.8, dot(normal, rimWay)); lit += diffuseColor.rgb * fill * smoothstep(-0.7, 1.0, dot(normal, vec3(-0.42, 0.50, 0.76)));', more = { own: edge, shine: rim }, crumple = '0.40 + 0.6 * smoothstep(0.14, 0.0, abs(vSpot.y))', thread = 'vec3(0.050, 0.054, 0.064)';
  return { skull, trunk, edge, wear, ...furs(wear, small, '#cfd3da', { ...more, tint: 'diffuseColor.rgb *= pale;' }),
    // 背広：胸もとの V の中に、白いシャツと、細い赤いネクタイ（襟とポケットは、上から縫い付ける）
    coat: stuff({ ...more, wear, crumple: '0.55', head: SEAM, paint: `kind = 3; diffuseColor.rgb = vec3(0.0175, 0.0195, 0.0245); gloss = 0.14; float x = abs(vSpot.x), y = vSpot.y, v = 0.108 * smoothstep(0.085, 0.42, y); if (vSpot.z < 0.02) { if (x < v) { kind = 2; much = 0.12; diffuseColor.rgb = vec3(0.80, 0.79, 0.76); gloss = 0.22; if (x < 0.019 + 0.014 * smoothstep(0.36, 0.10, y)) { kind = 0; float stripe = smoothstep(0.42, 0.58, abs(fract((vSpot.y + vSpot.x) * 22.0) - 0.5) * 2.0); diffuseColor.rgb = vec3(0.235, 0.006, 0.010) * (0.72 + 0.42 * stripe); gloss = 0.40 + 0.16 * stripe; } } else if (y < 0.085 && abs(vSpot.x - 0.006) < 0.0035) diffuseColor.rgb *= 0.25; } vec2 side = seam(vSpot.z - 0.03, y), mid = vSpot.z > 0.02 ? seam(vSpot.x, y) : vec2(0.0); diffuseColor.rgb *= 1.0 - 0.6 * max(side.x, mid.x);` }),
    // 上着の裾・襟・そでは、手縫いの目を、縁に沿って見せる
    cloth: stuff({ ...more, wear, side: DoubleSide, crumple, head: SEAM, paint: `if (kind == 3 && vSpot.y > -0.17 && vSpot.y < -0.14 && length(vSpot.xz) > 0.12) { vec2 hem = seam(vSpot.y + 0.146, atan(vSpot.x, vSpot.z) * 0.18); sew(diffuseColor.rgb, gloss, hem * 0.8, ${thread}); }` }),
    kit: stuff({ ...more, wear, env, shiny: 0.8 }), shoes: stuff({ ...more, wear, env, shiny: 0.55, coat: 0.5, paint: 'much = 0.55;' }) };
}
export type Makings = Awaited<ReturnType<typeof makings>>;
type Pair = [ReturnType<typeof limb>, ReturnType<typeof limb>];

/** 局長のうさぎ。黒っぽい毛織りの背広・白いシャツ・細い赤いネクタイ・胸の身分証。前は -z、足もとが原点、背は 1.6 m（耳は別） */
export function director({ skull, trunk, fur, hair, paw, down, coat, cloth, kit, shoes, ear }: Makings) {
  const body = new Group(), head = new Group(), put = (home: Group, look: Material, ...parts: BufferGeometry[]) => { const one = shadowed(fuse(parts), look); home.add(one); return one; }, wool = (shape: BufferGeometry, tint: string, place = {}) => bit(shape, tint, place, 0.12, KIND.wool), lathe = (rows: [number, number][], n: number, from = 0, round = Math.PI * 2) => new LatheGeometry(rows.map(([x, y]) => new Vector2(x, y)), n, from, round);
  body.add(shadowed(trunk, coat)); const chest = tailor(trunk), S = (x: number, y: number, s: number): [number, number] => [x * s, y];
  // 上着の裾
  const skirt = lathe([[0.118, 0.098], [0.146, 0.050], [0.160, -0.010], [0.175, -0.085], [0.189, -0.165], [0.181, -0.168], [0.160, -0.06]], 40, 0.10, Math.PI * 2 - 0.20).rotateY(Math.PI).scale(1.02, 1, 0.92), hip = tailor(skirt);
  put(body, cloth, ...[-1, 1].map(s => wool(hip.patch([[S(0.062, -0.040, s), S(0.142, -0.030, s)], [S(0.064, -0.070, s), S(0.148, -0.060, s)]], 0.006, [6, 12]), LAPEL)), wool(skirt, SUIT),
    // 折り返した襟（上と下に分かれ、間に刻み）・胸ポケットの口・裾のポケットのふた
    ...[-1, 1].flatMap(s => [chest.patch([[S(0.106, 0.300, s), S(0.150, 0.330, s)], [S(0.092, 0.262, s), S(0.150, 0.292, s)], [S(0.060, 0.180, s), S(0.108, 0.196, s)], [S(0.010, 0.088, s), S(0.026, 0.096, s)]], 0.0085), chest.patch([[S(0.088, 0.418, s), S(0.124, 0.402, s)], [S(0.104, 0.356, s), S(0.146, 0.360, s)], [S(0.105, 0.310, s), S(0.140, 0.338, s)]], 0.0085)].map(one => wool(one, LAPEL))), wool(chest.patch([[[0.066, 0.226], [0.122, 0.234]], [[0.066, 0.210], [0.122, 0.218]]], 0.005, [5, 8]), LAPEL));
  // シャツの襟・ネクタイの結び目・胸の白い布・ぼたん・身分証
  put(body, kit, bit(lathe([[0.100, 0.0], [0.108, 0.034], [0.114, 0.062], [0.126, 0.036], [0.128, 0.004]], 26, 0.30, Math.PI * 2 - 0.60).rotateY(Math.PI), WHITE, { at: [0, 0.405, 0.004] }, 0.2, KIND.canvas), bit(new BoxGeometry(0.046, 0.044, 0.030, 3, 3, 3), TIE, { at: [0, 0.418, -0.106], turn: [0.35, 0, 0] }, 0.45, KIND.canvas), bit(chest.patch([[[0.080, 0.252], [0.090, 0.258]], [[0.070, 0.226], [0.116, 0.236]]], 0.006, [5, 5], 0.004), WHITE, {}, 0.2, KIND.canvas),
    ...[0.050, -0.010].flatMap(y => { const at = [0.012, y, y > 0 ? -0.146 : -0.150] as [number, number, number]; return [bit(new CylinderGeometry(0.0110, 0.0110, 0.007, 18).rotateX(Math.PI / 2), '#0a0a0c', { at }, 0.7), bit(new TorusGeometry(0.0095, 0.0022, 6, 18), '#17181b', { at: [at[0], at[1], at[2] - 0.0035] }, 0.7)]; }),
    bit(new BoxGeometry(0.062, 0.082, 0.004), '#f3f2ee', { at: [-0.092, 0.182, -0.158], turn: [0.06, 0.42, 0.05] }, 0.6), bit(new BoxGeometry(0.062, 0.020, 0.005), '#c40f1c', { at: [-0.0925, 0.212, -0.1595], turn: [0.06, 0.42, 0.05] }, 0.6), bit(new BoxGeometry(0.026, 0.030, 0.005), '#4a4d54', { at: [-0.092, 0.172, -0.1592], turn: [0.06, 0.42, 0.05] }, 0.6), bit(new BoxGeometry(0.016, 0.024, 0.012), '#b9bcc4', { at: [-0.091, 0.231, -0.154], turn: [0.06, 0.42, 0.05] }, 0.8, 1 + KIND.steel));
  const face_ = shadowed(skull, fur); head.add(face_); put(head, kit, ...face('#1a1113')); peltOn(face_, hair);
  const pipe = (rows: [number, number][], tint: string) => wool(lathe([...rows].reverse(), 20), tint), ball = (r: number, tint: string) => wool(new SphereGeometry(r, 16, 12), tint);
  // そで（肩は丸く閉じる）・飾りぼたん・シャツの袖口・毛の手
  const arms = [-1, 1].map(s => limb(UPPER, FORE, pipe([[0.001, 0.070], [0.032, 0.065], [0.056, 0.047], [0.074, 0.016], [0.080, -0.016], [0.074, -0.07], [0.068, -0.15], [0.064, -UPPER - 0.03]], SUIT), fuse([ball(0.065, SUIT), pipe([[0.064, 0.01], [0.062, -0.05], [0.058, -0.12], [0.058, -0.182], [0.055, -0.190], [0.046, -0.190]], SUIT), ...[-0.172, -0.156].map(y => bit(new SphereGeometry(0.0062, 10, 8), '#0c0c0e', { at: [s * 0.052, y, 0.026] }, 0.7)), bit(new CylinderGeometry(0.0495, 0.048, 0.030, 24), WHITE, { at: [0, -0.198, 0] }, 0.3, KIND.canvas)]), fuse([bit(new SphereGeometry(0.056, 18, 14), FUR, { at: [0, -0.024, -0.004], size: [0.92, 1.12, 1] }, 0.16, KIND.fur), bit(new SphereGeometry(0.024, 10, 8), FUR, { at: [s * -0.036, -0.014, -0.036], size: [0.8, 1.35, 0.9] }, 0.16, KIND.fur)]), cloth as never));
  // ズボンの折り目は、すねの前。革靴は、先の飾り革と、土踏まずのある底
  const legs = [-1, 1].map(() => limb(THIGH, SHIN, pipe([[0.001, 0.066], [0.040, 0.060], [0.068, 0.040], [0.084, 0.008], [0.090, -0.04], [0.088, -0.13], [0.078, -THIGH - 0.02]], SUIT), fuse([ball(0.079, SUIT), pipe([[0.078, 0.02], [0.074, -0.08], [0.069, -0.20], [0.073, -0.296], [0.070, -0.304], [0.056, -0.302]], SUIT)]), fuse([bit(new CapsuleGeometry(0.055, 0.128, 8, 20).rotateX(Math.PI / 2), SHOE, { at: [0, -0.008, -0.056], size: [1, 0.80, 1] }, 0.72, KIND.leather), bit(new TorusGeometry(0.046, 0.005, 6, 22, Math.PI).rotateX(0.10), '#050506', { at: [0, -0.004, -0.108] }, 0.6), bit(sole(0.246, 0.112, 0.014), '#0a0808', { at: [0, -0.046, -0.056] }, 0.12), bit(new CylinderGeometry(0.043, 0.041, 0.024, 18), '#0a0a0b', { at: [0, -0.058, 0.034], size: [1.05, 1, 0.9] }, 0.12)]), cloth as never));
  legs.forEach(one => { (one.tip.children[0] as ReturnType<typeof shadowed>).material = shoes; }); arms.forEach(one => groom(one.root, paw));
  const base = doll({ body, head, arms: arms as Pair, legs: legs as Pair, ear, down, fur: [0.70, 0.69, 0.665], long: 0.62 });
  return { ...base, drop() { base.drop([skull, trunk]); } };
}
export type Director = ReturnType<typeof director>;
