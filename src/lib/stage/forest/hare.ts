import { type BufferGeometry, Group, type Material, Mesh, type Object3D } from 'three';
import { shadowed } from '../doll';
import { dice, mix } from '../maths';
import { fuse } from '../parts';
import { type Hair, pelt, peltOn } from '../pelt';
import { stuff } from '../stuff';
import { again, earring, EYE, type Eyes, type Faces, HEAD, type Hides, type Tint } from './toys';
import type { Outfit } from './wear';

/** 姿勢（角度は、どれもラジアン）。right は、見る人から見て右の腕と脚。腕は [前へ上げる・外へ開く] */
export interface Pose { /** 腰の高さの足し引きと、前後 */ up: number; fwd: number; lean: number; roll: number; twist: number; /** 首：うなずく・横を向く・かしげる */ nod: number; look: number; tilt: number; right: [number, number]; left: [number, number]; /** 脚を前へ出す（右・左）と、ひらき */ legs: [number, number]; apart: number; /** 耳：開く・後ろへ倒す */ ears: [number, number] }
export const REST: Pose = { up: 0, fwd: 0, lean: 0, roll: 0, twist: 0, nod: 0, look: 0, tilt: 0, right: [0.10, 0.30], left: [0.10, 0.30], legs: [0, 0], apart: 0.06, ears: [0.14, 0.05] };
export const pose = (part: Partial<Pose>): Pose => ({ ...REST, ...part });
/** 腰かけた姿勢 */
export const SAT: Partial<Pose> = { up: -0.10, legs: [1.42, 1.42], apart: 0.22 };
/** 2 つの姿勢の間 */
export function between(a: Pose, b: Pose, t: number): Pose { if (t <= 0) return a; if (t >= 1) return b; return Object.fromEntries((Object.keys(a) as (keyof Pose)[]).map(key => { const [x, y] = [a[key], b[key]]; return [key, Array.isArray(x) ? x.map((v, i) => mix(v, (y as number[])[i], t)) : mix(x as number, y as number, t)]; })) as unknown as Pose; }
/** 毛の生え方：目と鼻のまわりは短く、頬と頭のうしろは長い。どの子も、同じ毛を使い回す */
export function fuzz(small: boolean) {
  const near = `float near = min(length(vec3(abs(position.x) - ${EYE[0]}, position.y - ${(HEAD + EYE[1]).toFixed(3)}, (position.z - 0.25) * 0.6)) - 0.058, length(position - vec3(0.0, ${(HEAD - 0.055).toFixed(3)}, 0.315)) - 0.052);`, /** 夜、近くの灯りが、顔を前から照らす強さ。灯りの置き場所だけでは、こちらを向いた顔が、影になる */ ember = { value: 0 };
  const more = { shaded: 0.55, sheen: '#fff0dc', own: { ember }, shine: 'lit += diffuseColor.rgb * vec3(1.0, 0.71, 0.45) * ember * (0.22 + 0.78 * smoothstep(-0.1, 0.9, normal.z));' };
  // 芝の照り返しで、白い毛のあごが緑がかるので、下を向いた面だけ、色を戻す
  const chin = 'diffuseColor.rgb *= mix(vec3(1.0), vec3(1.16, 0.93, 1.13), smoothstep(0.1, -0.8, normalize(vFace).y));';
  return {
    ember,
    skin: stuff({ ...more, paint: `gloss = 0.12; metal = 0.0; diffuseColor.rgb *= 0.80; ${chin}` }),
    head: pelt({ ...more, paint: chin, long: 0.019, layers: small ? 5 : 9, thick: 0.44, lie: 1.0, streak: 1.7, root: 0.86, start: near, grow: 'smoothstep(0.0, 0.075, near) * mix(1.15, 0.85, smoothstep(0.1, 0.5, position.y))', comb: 'vec3(position.x * 1.2, -0.8, -0.35)' }),
    limb: pelt({ ...more, paint: chin, long: 0.013, layers: small ? 4 : 7, thick: 0.40, lie: 0.9, streak: 1.6, root: 0.86 }),
  };
}
export type Fuzz = ReturnType<typeof fuzz>;
export interface Coat { fur: string | Tint; /** 手足・しっぽ・耳の色 */ paws: string; ears?: 'up' | 'down'; pink?: string; tip?: string; nose?: string; eyes?: Eyes; size?: number }

/** 島の住人 1 人。前は +z。足もとが原点 */
export function hare(shapes: Hides, face: Faces, fur: Fuzz, cloth: Material, { fur: coat, paws, ears = 'up', pink, tip, nose = '#d9786f', eyes: born = 'wide', size = 1.5 }: Coat, outfit: Outfit, seed = 0) {
  const own: BufferGeometry[] = [], keep = (shape: BufferGeometry) => { own.push(shape); return shape; }, all = new Group(), hip = new Group(), head = new Group(), neck = new Group();
  const furry = (home: Object3D, shape: BufferGeometry, hair: Hair) => { const one = shadowed(keep(shape), fur.skin); home.add(one); peltOn(one, hair); return one; }, worn = (home: Object3D, shape: BufferGeometry) => { const one = shadowed(keep(shape), cloth); home.add(one); return one; };
  const arms = [1, -1].map(side => { const arm = new Group(); arm.position.set(side * 0.138, 0.352, 0); arm.scale.x = side; furry(arm, again(shapes.arm, paws), fur.limb); if (outfit.sleeve) worn(arm, outfit.sleeve.clone()); hip.add(arm); return arm; }), legs = [1, -1].map(side => { const leg = new Group(); leg.position.set(side * 0.088, 0.010, 0); furry(leg, fuse([again(shapes.leg, paws), again(shapes.foot, paws)]), fur.limb); hip.add(leg); return leg; });
  furry(hip, again(shapes.puff, paws).translate(0, 0.055, -0.225), fur.limb); worn(hip, outfit.body); neck.position.y = 0.376; furry(hip, again(shapes.neck, typeof coat === 'string' ? coat : paws), fur.limb); neck.add(head); hip.add(neck); hip.position.y = 0.205; all.add(hip); all.scale.setScalar(size);
  furry(head, again(shapes.head, coat), fur.head); const lobes = [1, -1].map(side => { const ear = new Group(); ear.position.set(side * (ears === 'up' ? 0.112 : 0.165), HEAD + (ears === 'up' ? 0.262 : 0.225), -0.030); ear.scale.x = side; furry(ear, earring(shapes[ears], typeof coat === 'string' ? coat : paws, pink, tip), fur.limb); head.add(ear); return ear; });
  const look = Object.fromEntries((['wide', 'shut', 'glad', 'sore', 'button'] as Eyes[]).map(kind => { const one = new Mesh(face[kind], cloth); one.visible = kind === born; head.add(one); return [kind, one]; })) as Record<Eyes, Mesh>, mouth = { smile: new Mesh(face.smile, cloth), open: new Mesh(face.open, cloth) }; mouth.open.visible = false; head.add(mouth.smile, mouth.open, new Mesh(keep(face.nose(nose)), cloth)); if (outfit.hat) { const hat = worn(head, outfit.hat); hat.position.set(0, HEAD + 0.250, 0.004); hat.rotation.x = 0.04; }
  let [now, mood, talk]: [Pose, Eyes, boolean] = [REST, born, false];
  return {
    all, hip, head, arms, legs, lobes, get pose() { return now; },
    /** 目の形。born（ふだんの目）のときだけ、まばたきする */
    feel(kind: Eyes = born, talking = false) { mood = kind; talk = talking; },
    /** 姿勢と、息・まばたき・耳のぴくり。wind は、耳を揺らす強さ */
    set(to: Pose, time: number, wind = 0) {
      now = to; const breath = Math.sin(time * 1.9 + seed * 2.1), turn = Math.floor(time / 3.3 + seed * 0.37), blink = mood === born && time > 0 && Math.abs((time / 3.3 + seed * 0.37 - turn) * 3.3 - 0.6 - 2 * dice(turn, seed, 5)) < 0.075, twitch = time > 0 && dice(turn, seed, 9) > 0.55 ? Math.max(0, 1 - Math.abs((time / 3.3 + seed * 0.37 - turn) * 3.3 - 2.4) / 0.16) : 0;
      hip.position.set(0, 0.205 + to.up, to.fwd); hip.rotation.set(to.lean, to.twist, to.roll); hip.scale.set(1 - breath * 0.004, 1 + breath * 0.008, 1 + breath * 0.004); neck.rotation.set(to.nod - to.lean * 0.6, to.look, to.tilt, 'YXZ');
      [to.right, to.left].forEach(([fore, side], i) => { arms[i].rotation.set(-fore, 0, (i ? -1 : 1) * side); }); to.legs.forEach((fore, i) => { legs[i].rotation.set(-fore - to.lean * 0.9, 0, (i ? -1 : 1) * to.apart); });
      lobes.forEach((ear, i) => { const s = i ? -1 : 1, sway = wind * Math.sin(time * 3.1 + i * 0.8 + seed); ear.rotation.set(-to.ears[1] - 0.05 * breath * wind - (i === turn % 2 ? twitch * 0.32 : 0), 0, -s * to.ears[0] - sway * 0.06); });
      (Object.keys(look) as Eyes[]).forEach(kind => { look[kind].visible = kind === (blink ? 'shut' : mood); }); const chat = talk && (time === 0 || Math.sin(time * 17) + 0.5 * Math.sin(time * 7.3) > -0.1); mouth.open.visible = chat; mouth.smile.visible = !chat;
    },
    drop() { own.forEach(one => one.dispose()); },
  };
}
export type Hare = ReturnType<typeof hare>;
