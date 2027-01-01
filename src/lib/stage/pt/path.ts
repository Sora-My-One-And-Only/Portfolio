import { Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { frontArticles } from '../../../content/front-page';
import { clamp, mix, ramp } from '../maths';
import { END, MID, onward, THICK } from './plan';

/** 見る所：場所（m）・向き（度。0 で廊下の奥、-90 で右の突き当たり、90 で左の壁）・目の高さと、画面の中のずらし（1 で、画面の半分） */
export interface Pose { x: number; z: number; yaw: number; y: number; rise: number; pan: number; /** 縦の画角（度）。なければ FOV */ fov?: number }
type Mark = [x: number, z: number, yaw: number];
/** 縦の画角。どの章でも同じ */
export const FOV = 46, HALF_HIGH = Math.tan((FOV * Math.PI) / 360);
/** 記事の額と額の間（m）・はじめの額の場所・額の数・この回だけ、廊下がのびている分（額の数が変われば、廊下の長さも変わる） */
export const GAP = 2.2, FIRST = 0.6, TALES = frontArticles('pt').length, LONGER = Math.max(0, GAP * TALES - 6.8);
/** 章ごとの、立ち止まる所。その回の廊下の中での場所 */
export const RESTS: Pose[] = [
  { x: 1.2, z: -MID, yaw: -90, y: 1.36, rise: 0.346, pan: 0 }, { x: 0.95, z: -2.55, yaw: 90, y: 1.42, rise: -0.12, pan: 0 }, { x: 0.6, z: -4.9, yaw: 0, y: 1.46, rise: -0.04, pan: 0 },
  { x: FIRST, z: -5.1, yaw: 0, y: 1.46, rise: 0.045, pan: 0 }, { x: 0.35, z: -2.72, yaw: 90, y: 1.30, rise: 0, pan: 0 }, { x: 0, z: -5.4, yaw: 180, y: 1.36, rise: -0.04, pan: 0.42 },
];
/** 次の回の廊下の中の場所を、いまの回の続きの場所へ直す */
const next = ([x, z, yaw]: Mark, long = 0): Mark => [END + THICK + long - z, x - MID, yaw - 90];
const spot = (one: Pose): Mark => [one.x, one.z, one.yaw];
/** 章と章の間の、歩く道。はじめの点と終わりの点は、立ち止まる所 */
const ROADS: Mark[][] = [
  [spot(RESTS[0]), [4.4, -MID, -90], [7.2, -MID, -90], next([0, -1.0, 0]), next([0.42, -2.1, 34]), next(spot(RESTS[1]))],
  [spot(RESTS[1]), [0.62, -3.0, 38], [0.34, -4.2, -4], [0.72, -5.35, -44], [1.9, -5.95, -86], [4.4, -MID, -90], [7.2, -MID, -90], next([0, -1.2, 0]), next([0.22, -3.0, 0]), next(spot(RESTS[2]))],
  [spot(RESTS[2]), [0.95, -5.4, -36], [2.0, -5.95, -86], [4.4, -MID, -90], [7.2, -MID, -90], next([0, -1.2, 0]), next([0.25, -3.2, 0]), next(spot(RESTS[3]))],
  [[FIRST + GAP * (TALES - 1), RESTS[3].z, 0], [FIRST + GAP * (TALES - 1) + 0.5, -5.5, -40], [END + LONGER - 0.9, -MID, -90], next([0, -1.0, 0], LONGER), next([0.16, -2.0, 36], LONGER), next(spot(RESTS[4]), LONGER)],
  [spot(RESTS[4]), [0.30, -3.3, 36], [0.34, -4.4, -6], [0.78, -5.4, -46], [2.0, -5.95, -86], [4.6, -MID, -90], [7.4, -MID, -90], next([0, -1.8, 0]), next([0, -4.4, 40]), next([0, -5.4, 180])],
];
/** 立ったまま向きを変えるときも、90 度を、これだけ歩いたのと同じ長さに数える（m） */
const TURN = 1.1;
interface Road { long: number; far: number[]; marks: Mark[]; lean: Mark[] }
const roads: Road[] = ROADS.map(marks => {
  const far = [0]; for (let i = 1; i < marks.length; i++) { const [a, b] = [marks[i - 1], marks[i]]; far.push(far[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], (Math.abs(b[2] - a[2]) / 90) * TURN)); }
  const tilt = (i: number, k: number) => { if (!i || i === marks.length - 1) return 0; const [a, b] = [(marks[i][k] - marks[i - 1][k]) / (far[i] - far[i - 1]), (marks[i + 1][k] - marks[i][k]) / (far[i + 1] - far[i])]; return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  return { long: far[far.length - 1], far, marks, lean: marks.map((_, i) => [tilt(i, 0), tilt(i, 1), tilt(i, 2)] as Mark) };
});
/** 道の途中の場所と向き。d は、はじめの点からの道のり */
function along({ far, marks, lean }: Road, d: number): Mark { let i = 1; while (i < far.length - 1 && far[i] < d) i++; const long = far[i] - far[i - 1], t = clamp((d - far[i - 1]) / long), [a, b] = [t * t * (3 - 2 * t), t * (1 - t)]; return [0, 1, 2].map(k => mix(marks[i - 1][k], marks[i][k], a) + b * long * ((1 - t) * lean[i - 1][k] - t * lean[i][k])) as Mark; }

/** 道のり（はじめの表紙から、最後のお礼まで。m）の中の、区切り。記事の壁ぎわを横へ進む分も、道のりに入る */
const TALE = 3, spans = roads.flatMap((one, i) => (i === TALE ? [GAP * (TALES - 1), one.long] : [one.long])), ends = spans.reduce<number[]>((list, long) => [...list, list[list.length - 1] + long], [0]);
/** 章 i に立ち止まる所の、道のり */
export const restAt = (i: number) => ends[i > TALE ? i + 1 : i];
const pace = (s: number) => mix(s, ramp(0, 1, s), 0.62);
/** スクロールした所（章の番号と、次の章へ移る途中の割合、記事の番号）から、道のりへ */
export const reach = (p: number, tale: number) => { const i = Math.min(5, Math.floor(p)), s = p - i; return i === 5 ? ends[6] : i === TALE && !s ? restAt(TALE) + tale * GAP : ends[i + (i >= TALE ? 1 : 0)] + pace(s) * roads[i].long; };
/** 道のりの中の、いまいる所 */
export interface Place { /** 何周めの廊下にいるか */ lap: number; pose: Pose; /** 章の番号と、次の章へ移る途中の割合 */ p: number; /** 記事の壁ぎわで、何枚めの額の前か（ほかの所では -1） */ tale: number; /** 開きかけている戸までの近さ（m。通りぬけたあとは負） */ door: number; /** 歩いた長さ（m） */ walked: number }
const stand: Pose = { x: 0, z: 0, yaw: 0, y: 1.4, rise: 0, pan: 0 };
export function placeAt(q: number, shift: Partial<Pose>[] = []): Place {
  let k = 0; while (k < spans.length - 1 && q >= ends[k + 1]) k++; const d = clamp(q - ends[k], 0, spans[k]), rest = (i: number): Pose => ({ ...RESTS[i], ...shift[i] });
  if (k === TALE) { const pose = rest(TALE), tale = d / GAP; pose.x = FIRST + d; return { lap: TALE, pose, p: TALE, tale, door: 9, walked: d }; }
  const i = k > TALE ? k - 1 : k, long = i === TALE ? LONGER : 0, road = roads[i], [x, z, yaw] = along(road, d), s = d / road.long, a = rest(i), b = rest(i + 1), pose = { ...stand }, leave = ramp(0, 2.2, d), come = ramp(road.long - 2.6, road.long, d), blend = (one: 'y' | 'rise' | 'pan', mid: number) => mix(mix(a[one], mid, leave), b[one], come);
  pose.y = blend('y', 1.44) + 0.011 * Math.sin(d * 8.6) * leave * (1 - come); pose.rise = blend('rise', 0.06); pose.pan = blend('pan', 0);
  const gate = END + THICK + long, over = x > gate - 0.06; Object.assign(pose, over ? { x: z + MID, z: gate - x, yaw: yaw + 90 } : { x, z, yaw });
  // 窓の形に合わせて、立つ所をずらしてあるときは、歩きだすまで・着くまでに、道とのずれを、なくしていく
  const [one, home, k2] = over ? [b, RESTS[i + 1], come] : [a, RESTS[i], 1 - leave]; pose.x += (one.x - home.x) * k2; pose.z += (one.z - home.z) * k2; return { lap: over ? i + 1 : i, pose, p: d <= 0 ? i : d >= road.long ? i + 1 : i + s, tale: -1, door: gate - x, walked: d };
}
/** 立つ所へ、カメラを置く。画面の中のずらしは、レンズを平行にずらして作る（傾けると、壁の縦の線が、すぼまる） */
export function put(eye: PerspectiveCamera, { x, z, yaw, y, rise, pan, fov = FOV }: Pose, aspect: number) {
  eye.fov = fov; eye.aspect = aspect; eye.position.set(x, y, z); eye.rotation.set(0, (yaw * Math.PI) / 180, 0); eye.updateProjectionMatrix(); const e = eye.projectionMatrix.elements; e[8] -= pan; e[9] -= rise; eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); eye.updateMatrix(); eye.updateMatrixWorld(true);
}
/** 章の文章が貼ってある壁：原点と、右・上の向き（その回の廊下の中） */
export const WALLS: (readonly [Vector3, Vector3])[] = [[new Vector3(END, 0, -MID), new Vector3(0, 0, 1)], [new Vector3(-1.2, 0, 0), new Vector3(0, 0, -1)], [new Vector3(0, 0, -7.2), new Vector3(1, 0, 0)], [new Vector3(0, 0, -7.2), new Vector3(1, 0, 0)], [new Vector3(-1.2, 0, 0), new Vector3(0, 0, -1)], [new Vector3(0, 0, 0), new Vector3(-1, 0, 0)]];
const step = new Matrix4();
/** 章 i の壁を、lap 周めの廊下の中の場所で表す（1 つ先か手前の回から見るとき） */
export function wallFrom(i: number, lap: number): readonly [Vector3, Vector3] { const [at, to] = WALLS[i]; if (i === lap) return [at, to]; const long = Math.min(i, lap) === TALE ? LONGER : 0; onward(long, step); if (i < lap) step.invert(); return [at.clone().applyMatrix4(step), to.clone().transformDirection(step)]; }
