import { BoxGeometry, type BufferGeometry, CapsuleGeometry, CylinderGeometry, DoubleSide, Group, InstancedMesh, LatheGeometry, type Material, Mesh, OctahedronGeometry, Quaternion, SphereGeometry, TorusGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { clays, doll, face, shadowed, type Stance } from '../doll';
import { limb } from '../limb';
import { mix } from '../maths';
import { bit, fuse, sole, taper } from '../parts';
import { pelt, peltOn } from '../pelt';
import { strip } from '../strip';
import { KIND, weaves } from '../weave';
import { stuff } from './look';

const [FUR, RED, BLACK, HIDE, SILVER, SOLE] = ['#d5dbe6', '#7e0b16', '#0d0f14', '#1c1210', '#b4bcc9', '#07080a'];
const [THIGH, SHIN, UPPER, FORE] = [0.33, 0.33, 0.235, 0.225];
export { between, STAND, type Stance } from '../doll';

/** みんなで使い回す、粘土の形と、材料 */
export async function makings(rest: () => Promise<void>, small = false) {
  const { skull, trunk } = await clays(rest), wear = await weaves(['leather', 'steel', 'fur']);
  // 革：GPT の革を、三方向から貼る。縫い目は、溝と糸を、その場で描く
  const seam = `vec2 seam(float d, float s) { float t = abs(fract(s * 30.0) - 0.5) / 30.0; return vec2(smoothstep(0.0055, 0.0010, abs(d)), smoothstep(0.0046, 0.0026, length(vec2(abs(d) - 0.0125, max(0.0, t - 0.0095))))); }
void sew(inout vec3 c, inout float shine, vec2 k, vec3 thread) { c = mix(c * (1.0 - 0.72 * k.x), thread, k.y); shine = mix(shine, 0.18, k.y); }`, thread = 'vec3(0.42, 0.13, 0.09)', face = 'float near = min(length(vec3(abs(position.x), position.yz) - vec3(0.0975, 0.018, -0.214)) - 0.050, length(position - vec3(0.0, -0.050, -0.246)) - 0.014);';
  const pink = 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.21, 0.23), smoothstep(0.34, 0.20, abs(vStuff.x - 0.5)) * smoothstep(0.05, 0.16, vStuff.y) * smoothstep(0.92, 0.72, vStuff.y) * 0.85);';
  return { skull, trunk, wear,
    fur: stuff({ wear, sheen: '#aebfe0', paint: 'gloss = 0.14; metal = 0.0; diffuseColor.rgb *= 0.74;' }),
    // 顔と手の毛。目と鼻のまわりは短く、頬は長い
    hair: pelt({ wear, long: 0.027, layers: small ? 6 : 11, lie: 1.7, sheen: '#aebfe0', grow: `smoothstep(0.006, 0.115, near) * mix(1.25, 0.75, smoothstep(-0.10, 0.20, position.y))`, start: face, comb: 'vec3(position.x * 0.9, -1.0, 0.55)' }),
    wisp: pelt({ wear, long: 0.008, layers: small ? 3 : 6, lie: 1.4, thick: 0.42, streak: 5, root: 0.7, sheen: '#cfdcff' }), paw: pelt({ wear, long: 0.012, layers: small ? 4 : 7, lie: 0.9, thick: 0.5, sheen: '#aebfe0' }),
    down: pelt({ long: 0.011, layers: small ? 4 : 7, lie: 1.6, thick: 0.45, streak: 3.4, root: 0.66, sheet: [0.17, 0.62], comb: 'vec3(0.0)', sheen: '#aebfe0', side: DoubleSide, paint: `if (vBack > 0.5) { ${pink} }`, grow: '(0.35 + 0.65 * smoothstep(0.0, 0.16, uv.x) * smoothstep(1.0, 0.84, uv.x)) * mix(1.0, 0.6, vBack)' }),
    // 上着：前を開けて、黒い肌着を見せる。縁・肩・脇に、縫い目
    coat: stuff({ wear, crumple: '0.55 + 0.5 * smoothstep(0.20, 0.05, vSpot.y)', head: seam, paint: `kind = 1; diffuseColor.rgb = vec3(0.230, 0.0040, 0.0095); gloss = 0.46; float gap = 0.030 + 0.075 * smoothstep(-0.05, 0.42, vSpot.y), front = step(vSpot.z, 0.0), x = abs(vSpot.x); if (vSpot.y < 0.022 || front > 0.5 && x < gap) { diffuseColor.rgb = vec3(0.012, 0.013, 0.017); gloss = 0.18; } else { vec2 k = front > 0.5 ? seam(x - gap - 0.018, vSpot.y) : seam(vSpot.x, vSpot.y); vec2 side = seam(vSpot.z - 0.018, vSpot.y), yoke = seam(vSpot.y - 0.300 - 0.25 * x * x, x); sew(diffuseColor.rgb, gloss, max(k, max(side, front > 0.5 ? vec2(0.0) : yoke)), ${thread}); }` }),
    hide: stuff({ wear, crumple: '0.35 + 0.65 * smoothstep(0.13, 0.0, abs(vSpot.y))' }), kit: stuff({ wear }),
    skirt: stuff({ wear, sheet: ['vec3(vStuff.x * 0.95, vStuff.y * 0.72, 0.0)', KIND.leather], crumple: '0.9', side: DoubleSide, head: seam, paint: `float along = vStuff.y, around = vStuff.x; gloss = 0.46; for (int i = 0; i < 3; i++) { float at = i == 0 ? 0.5 : i == 1 ? 0.235 : 0.765, d = abs(around - at); if (d < (i == 0 ? 0.034 : 0.022) * max(0.0, along - 0.24)) discard; } if (!gl_FrontFacing) { float edge = min(min(around, 1.0 - around) * 0.95, (1.0 - along) * 0.72); sew(diffuseColor.rgb, gloss, max(seam(edge - 0.026, min(around, 1.0 - around) * 0.95 < (1.0 - along) * 0.72 ? along * 0.72 : around * 0.95), max(seam((around - 0.40) * 0.95, along * 0.72), seam((around - 0.60) * 0.95, along * 0.72))), ${thread}); } else diffuseColor.rgb = vec3(0.022, 0.010, 0.012);` }),
    ear: stuff({ side: DoubleSide, sheen: '#aebfe0', paint: `if (!gl_FrontFacing) { ${pink} } diffuseColor.rgb *= 0.7; gloss = 0.16; metal = 0.0;` }) };
}
type Pair = [ReturnType<typeof limb>, ReturnType<typeof limb>];
export type Makings = Awaited<ReturnType<typeof makings>>;

const cast = shadowed;
/** 毛の生える部品が、入っているか */
const furry = (shape: BufferGeometry) => { const uv = shape.getAttribute('uv'); for (let i = 0; i < uv.count; i += 4) if (Math.floor(uv.getY(i) / 2 + 0.01) === KIND.fur / 2) return true; return false; };
/** 裾の、まわりの升目と、下への升目 */
const [AROUND, DOWN_] = [43, 15];

/** うさぎの便利屋。銀の毛・赤い革の長い上着・黒い手袋と長靴。前は -z、足もとが原点、背は 1.6 m（耳は別） */
export function hunter({ skull, trunk, fur, hair, wisp, paw, down: soft, coat, hide, kit, skirt, ear, wear }: Makings) {
  const body = new Group(), head = new Group(), put = (home: Group, look: Material, ...parts: BufferGeometry[]) => { const one = cast(fuse(parts), look); home.add(one); return one; }, furred: Mesh[] = [], ring = (r: number, h: number, y: number, tint: string, gloss = 0.3, metal = 0) => bit(new CylinderGeometry(r, r * 0.96, h, 18), tint, { at: [0, y, 0] }, gloss, metal);
  body.add(cast(trunk, coat));
  // 立った襟・腰の革帯と、胸を斜めに渡る帯・肩の鋲
  const collar = new LatheGeometry([[0.098, 0.0], [0.118, 0.045], [0.142, 0.115], [0.150, 0.118], [0.128, 0.040], [0.106, -0.01]].map(([x, y]) => new Vector2(x, y)), 26, 0.62, Math.PI * 2 - 1.24).rotateY(Math.PI);
  put(body, hide, bit(collar, RED, { at: [0, 0.400, 0.008], size: [1.06, 1, 0.98] }, 0.42, KIND.leather), bit(new TorusGeometry(0.152, 0.018, 8, 34).rotateX(Math.PI / 2), HIDE, { at: [0, 0.030, 0.004], size: [1.03, 1.5, 0.93] }, 0.42, KIND.leather), bit(taper([[-0.155, 0.35, -0.05], [-0.06, 0.24, -0.152], [0.06, 0.12, -0.150], [0.135, 0.04, -0.08]], () => 0.017, 22, 8, 0.42), HIDE, {}, 0.42, KIND.leather));
  put(body, kit, bit(new BoxGeometry(0.064, 0.046, 0.016), SILVER, { at: [0, 0.030, -0.146] }, 0.75, 1 + KIND.steel), bit(new BoxGeometry(0.040, 0.024, 0.018), BLACK, { at: [0, 0.030, -0.148] }, 0.4), bit(new BoxGeometry(0.046, 0.046, 0.012), SILVER, { at: [-0.004, 0.182, -0.166], turn: [0, 0, 0.85] }, 0.75, 1 + KIND.steel), ...[-1, 1].flatMap(s => [0, 1, 2].map(i => bit(new SphereGeometry(0.0105, 10, 8), SILVER, { at: [s * (0.150 + i * 0.026), 0.428 - i * 0.017 - i * i * 0.006, -0.012] }, 0.78, 1 + KIND.steel))),
    // 首から下げた、赤い石
    bit(new TorusGeometry(0.084, 0.0035, 6, 30).rotateX(1.18), SILVER, { at: [0, 0.390, -0.036] }, 0.78, 1 + KIND.steel), bit(new OctahedronGeometry(0.030, 0), '#ff1530', { at: [0, 0.300, -0.158], size: [0.85, 1.25, 0.6] }, 0.90, 0.15), bit(new TorusGeometry(0.029, 0.0055, 6, 4), SILVER, { at: [0, 0.300, -0.156], turn: [0, 0, 0], size: [0.92, 1.35, 1] }, 0.8, 1 + KIND.steel));
  // 顔：ぼたんの目に、ばってんの縫い目。額に、銀の前髪
  const face_ = cast(skull, fur); head.add(face_); peltOn(face_, hair);
  put(head, kit, ...face());
  const lock = (from: Vector3Tuple, by: Vector3Tuple, to: Vector3Tuple, r: number) => bit(taper([from, by, to], t => r * (1 - t) ** 0.62 + 0.0012, 16, 9, 0.42), FUR, {}, 0.34, KIND.fur);
  peltOn(put(head, fur, lock([0.03, 0.215, -0.06], [-0.045, 0.190, -0.215], [-0.135, 0.060, -0.250], 0.036), lock([0.01, 0.222, -0.05], [-0.105, 0.180, -0.180], [-0.190, 0.035, -0.190], 0.036), lock([0.05, 0.210, -0.07], [0.012, 0.165, -0.240], [-0.040, 0.050, -0.272], 0.032), lock([0.05, 0.215, -0.05], [0.095, 0.180, -0.200], [0.150, 0.082, -0.222], 0.030), lock([0.04, 0.225, -0.03], [0.140, 0.190, -0.130], [0.212, 0.070, -0.135], 0.030), lock([0.0, 0.225, 0.02], [-0.150, 0.200, -0.080], [-0.232, 0.050, -0.090], 0.034)), wisp);
  const pipe = (rows: [number, number][], tint: string, gloss = 0.4) => bit(new LatheGeometry(rows.map(([x, y]) => new Vector2(x, y)).reverse(), 20), tint, {}, gloss, KIND.leather), skin = (r: number, a: number, tint: string) => bit(new CapsuleGeometry(r, a, 6, 14), tint, { at: [0, -a / 2, 0] }, 0.3, KIND.leather);
  const arms = [-1, 1].map(s => limb(UPPER, FORE, pipe([[0.001, 0.074], [0.034, 0.069], [0.060, 0.050], [0.080, 0.018], [0.086, -0.018], [0.082, -0.06], [0.074, -0.15], [0.070, -UPPER - 0.03]], RED, 0.45), fuse([bit(new SphereGeometry(0.071, 16, 12), RED, {}, 0.45, KIND.leather), pipe([[0.070, 0.01], [0.069, -0.05], [0.064, -0.115], [0.078, -0.150], [0.082, -0.155], [0.076, -0.120]], RED, 0.45), ring(0.0795, 0.020, -0.140, '#4e070e', 0.4), skin(0.041, FORE, BLACK)]), fuse([bit(new SphereGeometry(0.055, 16, 12), BLACK, { at: [0, -0.014, 0], size: [0.94, 1.0, 1] }, 0.42, KIND.leather), bit(new SphereGeometry(0.050, 14, 10), FUR, { at: [0, -0.052, -0.006], size: [0.96, 0.86, 1] }, 0.2, KIND.fur), bit(new SphereGeometry(0.024, 10, 8), FUR, { at: [s * -0.034, -0.020, -0.040], size: [0.8, 1.4, 0.9] }, 0.2, KIND.fur), ring(0.047, 0.020, 0.030, SILVER, 0.75, 1)]), hide as never));
  const legs = [-1, 1].map(() => limb(THIGH, SHIN, pipe([[0.098, 0.05], [0.110, -0.04], [0.104, -0.15], [0.084, -THIGH - 0.02]], BLACK, 0.35), fuse([bit(new SphereGeometry(0.086, 16, 12), BLACK, {}, 0.35, KIND.leather), pipe([[0.084, 0.02], [0.080, -0.04], [0.090, -0.055], [0.093, -0.075], [0.080, -0.17], [0.070, -0.27], [0.072, -0.34]], HIDE, 0.48), ...[-0.095, -0.235].flatMap(y => [ring(y < -0.2 ? 0.077 : 0.091, 0.020, y, BLACK, 0.4), bit(new BoxGeometry(0.030, 0.026, 0.012), SILVER, { at: [0, y, y < -0.2 ? -0.078 : -0.092] }, 0.78, 1 + KIND.steel)])]), fuse([bit(new CapsuleGeometry(0.060, 0.115, 6, 14).rotateX(Math.PI / 2), HIDE, { at: [0, -0.004, -0.050], size: [1, 0.86, 1] }, 0.48, KIND.leather), bit(sole(0.262, 0.128, 0.020), SOLE, { at: [0, -0.040, -0.050] }, 0.25), bit(sole(0.258, 0.122, 0.010), '#3a221a', { at: [0, -0.032, -0.050] }, 0.3, KIND.leather), bit(new CylinderGeometry(0.046, 0.043, 0.026, 18, 1), SOLE, { at: [0, -0.060, 0.030], size: [1.04, 1, 0.92] }, 0.25)]), hide as never));
  arms.forEach(one => one.root.traverse(o => { if (o instanceof Mesh && !(o instanceof InstancedMesh) && furry(o.geometry as BufferGeometry)) furred.push(o); })); furred.forEach(o => peltOn(o, paw));
  // 裾：腰から垂れる、1 枚の革。うしろと両脇に、切れこみ
  const tails = strip(DOWN_, AROUND), hem = cast(tails.shape, skirt); hem.frustumCulled = false; body.add(hem); { const c = tails.shape.getAttribute('color'); for (let i = 0; i < c.count; i++) c.setXYZ(i, 0.209, 0.0033, 0.008); }
  const base = doll({ body, head, arms: arms as Pair, legs: legs as Pair, ear, down: soft }), back = new Quaternion(), down = new Vector3(), W = new Vector3();
  return {
    ...base,
    pose(p: Stance, time: number) {
      base.pose(p, time);
      back.copy(body.quaternion).invert(); W.set(...p.wind).applyQuaternion(back); down.set(0, -1, 0).applyQuaternion(back); const spot = tails.shape.getAttribute('position');
      for (let j = 0; j < DOWN_; j++) { const t = j / (DOWN_ - 1); for (let i = 0; i < AROUND; i++) { const a = mix(-2.62, 2.62, i / (AROUND - 1)), [s, c] = [Math.sin(a), Math.cos(a)], fold = Math.sin(a * 7.0 + 0.8) * 0.014 * t, wave = Math.sin(time * 2.7 + a * 2.2 - t * 3.4) * (0.012 + 0.055 * p.flare) * t * t, r = 0.155 + t * (0.055 + 0.17 * p.flare) + fold + wave, long = 0.70 * t; spot.setXYZ(j * AROUND + i, s * r * 1.05 + down.x * long + W.x * t * t * 0.62, 0.040 + down.y * long * (1 - 0.18 * p.flare) + W.y * t * t * 0.62, 0.004 + c * r * 0.94 + down.z * long + W.z * t * t * 0.62); } }
      spot.needsUpdate = true; tails.shape.computeVertexNormals();
    },
    drop() { base.drop([skull, trunk]); wear.drop(); [hair, wisp, paw, soft].forEach(one => one.dispose()); },
  };
}
export type Hunter = ReturnType<typeof hunter>;
