import { MathUtils, Quaternion, Vector3 } from 'three';

const { clamp, lerp, smoothstep } = MathUtils;

/**
 * 旅の道すじ。カメラは動かさず、星のほうを、奥の 1 点から手前へ通りすぎさせる（どの画面の形でも、文章に重ならない所に星が来るように、画面の上の場所から決めるため）。
 * x は画面の幅の半分、y と r は画面の高さの半分を 1 とした、いちばん近いときの場所と大きさ。when は、そのときの trip。
 * from は、遠くにいるときの場所（書かなければ FAR）、slim は、縦長の画面での場所と大きさ（文章が幅いっぱいに来るので、端へ寄せて小さくする）
 */
type Spot = [x: number, y: number, r: number];
export interface Seat { at: Spot; slim: Spot; when: number; from?: [number, number] }
export const SEATS: Record<'home' | 'terrace' | 'geode' | 'banded' | 'reef', Seat> = {
  home: { at: [0.62, 0.04, 0.52], slim: [0.88, 0.12, 0.40], when: 1 },
  terrace: { at: [0.92, -0.62, 0.70], slim: [1.0, -0.62, 0.42], when: 2, from: [0.0, -0.30] },
  geode: { at: [0.62, -0.32, 0.66], slim: [0.80, -0.30, 0.46], when: 3 },
  banded: { at: [0.80, 0.42, 0.27], slim: [0.66, 0.68, 0.14], when: 4.05 },
  reef: { at: [0.72, -0.48, 0.25], slim: [0.80, 0.22, 0.13], when: 4.05 },
};
const FAR: [number, number] = [0.12, 0.06], FAR_SLIM: [number, number] = [0.30, 0.20];
/** たき火のある所の、星の中での向き（make_planets.py の camp を、y が上の向きに直したもの） */
export const CAMP = new Vector3(0.36, 0.90, 0.22).normalize();
/** 章ごとの、太陽の場所。文章に重ならない所を通る */
const SUN = [[-0.66, 0.66], [0.13, 0.74], [-0.02, 0.98], [0, 0.92], [-0.08, 1.22]];

/** いまの画面の形と、旅の進み具合。tan は、画面の高さの半分が、1 m 先で何 m になるか */
export interface Course { trip: number; chapter: number; aspect: number; tan: number; narrow: number; doom: number }
export function course(chapter: number, aspect: number, fov: number): Course {
  const narrow = 1 - smoothstep(aspect, 0.8, 1.3);
  return { trip: Math.max(0, chapter - 0.5), chapter, aspect, tan: Math.tan(MathUtils.degToRad(fov / 2)), narrow, doom: smoothstep(chapter, 4.1 + 0.4 * narrow, 4.75) };
}

/** 太陽の、画面の上の場所（高さの半分が 1） */
export function sunAt({ trip, aspect, narrow, doom }: Course): [number, number] {
  const i = Math.min(SUN.length - 2, Math.floor(trip)), t = smoothstep(trip - i, 0, 1), [x, y] = [0, 1].map(k => lerp(SUN[i][k], SUN[i + 1][k], t));
  return [x * aspect * (1 - doom), (y + 0.34 * narrow * Math.min(1, trip)) * (1 - doom) + 0.44 * doom];
}

/** 星の中心の場所。手前ほど速く、大きくなる（宇宙船で、まっすぐ進んでいるのと同じ見え方） */
export function pass({ at, slim, when, from: start = FAR }: Seat, R: number, { trip, aspect, tan, narrow }: Course, into: Vector3) {
  const [x, y, r] = at.map((v, i) => lerp(v, slim[i], narrow));
  const near = Math.exp(1.75 * clamp(trip - when, -2.6, 1.6)), far = [lerp(start[0], FAR_SLIM[0], narrow) * aspect, lerp(start[1], FAR_SLIM[1], narrow)];
  const away = [x * aspect - far[0], y - far[1]];
  // 通りすぎたあとは、次の章の画面に残らないよう、外へ逃がす
  const out = 1 + 1.1 * smoothstep(trip - when, 0.15, 1), close = R / (r * tan);
  into.set((far[0] / near + away[0] * out) * tan * close, (far[1] / near + away[1] * out) * tan * close, -close / near);
  return near;
}

/** 画面の点から見た太陽の向き。星の手前の側にも光が回るよう、少しカメラ寄りに寄せる */
export function toward(at: Vector3, sun: [number, number], tan: number, into: Vector3) {
  const [x, y] = [sun[0] - at.x / -at.z / tan, sun[1] - at.y / -at.z / tan];
  return into.set(x, y, 0.42 * (0.5 + Math.hypot(x, y))).normalize();
}

const [ray, from, turned] = [new Vector3(), new Vector3(), new Vector3()];
/** 画面の点を通る光が、星の表面に当たる所の向き。外れたら null */
function hit(x: number, y: number, tan: number, mid: Vector3, R: number, into: Vector3) {
  ray.set(x * tan, y * tan, -1).normalize();
  const along = ray.dot(mid), gap = R * R - mid.lengthSq() + along * along;
  return gap < 0 ? null : into.copy(ray).multiplyScalar(along - Math.sqrt(gap)).sub(mid).normalize();
}

/** 表紙で足もとに見えている星の、中心の場所（画面の下に、ゆるい弧の地平線が見える） */
const START = { down: 48.7, far: 1.7, side: 0.18 };
const [first, spin, twist, rest] = [new Vector3(), new Quaternion(), new Quaternion(), new Quaternion()];

/** 森の星だけは、表紙の足もとから飛び立って、まるい全体になる */
export function leave(R: number, now: Course, spot: Vector3, turn: Quaternion, clock: number) {
  const { trip, aspect, tan, narrow } = now, up = smoothstep(trip, 0.1, 0.95), down = MathUtils.degToRad(START.down);
  first.set(START.side * (1 - narrow) * aspect * tan * Math.cos(down), -Math.sin(down), -Math.cos(down)).normalize().multiplyScalar(R * START.far);
  pass(SEATS.home, R, now, spot);
  const [near, long] = [first.length(), spot.length()];
  spot.normalize().lerp(first.normalize(), 1 - up).normalize().multiplyScalar(Math.exp(lerp(Math.log(near), Math.log(long), up)));

  // たき火が、地平線のすぐ手前の、決めた横の場所に来る向き
  first.multiplyScalar(near);
  const x = 0.42 * (1 - narrow) * aspect;
  let [low, high] = [-3, 0.6];
  for (let i = 0; i < 18; i++) { const y = (low + high) / 2; if (hit(x, y, tan, first, R, from)) low = y; else high = y; }
  hit(x, low - 0.03, tan, first, R, from);
  spin.setFromUnitVectors(CAMP, from).premultiply(twist.setFromAxisAngle(from, 0));
  // 飛び立ったあとは、湖と小屋が見える向きで、ゆっくり回る
  rest.setFromAxisAngle(turned.set(1, 0, 0), 0.42).multiply(twist.setFromAxisAngle(turned.set(0, 1, 0), -0.12 + 0.30 * Math.sin(clock * 0.06)));
  turn.copy(spin).slerp(rest, up);
  return up;
}

/** 表紙の画面で見たときの、星の中での向き。x を書かなければカメラのある向き、書けば、その横の場所の地平線から dip だけ手前の地面 */
export function ashore(x?: number, dip = 0) {
  const now = course(0, 1.78, 40), [mid, turn, way] = [new Vector3(), new Quaternion(), new Vector3()];
  leave(1, now, mid, turn, 0);
  if (x === undefined) way.copy(mid).negate().normalize();
  else {
    let [low, high] = [-3, 0.6];
    for (let i = 0; i < 18; i++) { const y = (low + high) / 2; if (hit(x * now.aspect, y, now.tan, mid, 1, way)) low = y; else high = y; }
    hit(x * now.aspect, low - dip, now.tan, mid, 1, way);
  }
  return way.applyQuaternion(turn.invert());
}
