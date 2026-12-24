import { SPREAD } from './piece-shader';

/** 標志が「SORA STUDIO」に戻ったとき。この間は、標志のない世界だけが出てくる */
export const HOME = -1;
/** 生まれてから、画面のいちばん外まで行く秒数と、その遠さ（画面の高さの半分を 1 とする） */
const LIFE = 17;
const OUT = 2.45;
/** かけらの、四角の角までの遠さ。まわりは溶けて消えるので、絵が見えるのは、この 6 割ほど */
const REACH = 1.02;
/** 大きさの幅（REACH の何倍か）。そろえると、同じ物が並んで見える */
const SMALL = 0.5;
const LARGE = 1.5;
const SIZE = REACH / Math.hypot(...SPREAD);
/** 標志のない世界のかけらが出てくる間隔（秒）。標志の世界は、標志が変わるたびに出る */
const EVERY = 4;
/** 標志のまわりを回る速さ */
const ORBIT = 0.19;

type Vec3 = [number, number, number];
export interface Piece {
  world: number;
  /** 翻る軸と、絵の面の中での傾き。かけらごとに違う */
  axis: Vec3;
  roll: number;
  luck: number;
  /** 標志から出てからの秒数。出ていないときは負 */
  age: number;
  /** 標志のまわりの、いまの向き */
  orbit: number;
  /** 道のりの半ばでの傾き。出るたびに変わる */
  lean: number;
  /** いまの向き（四元数） */
  turn: [number, number, number, number];
  place: Vec3;
  /** 大きさの違い。出るたびに変わる */
  scale: number;
  size: number;
}
/** ready は絵があるか、next は標志のない世界を順に 1 つ（用意がなければ undefined） */
export interface View { aspect: number; ready: (world: number) => boolean; next: () => number | undefined }

/** いつも同じ傾きになるように、決まった順の乱数を使う */
function dice(seed: number) {
  let n = (seed * 7919 + 13) >>> 0;
  return () => {
    n = (n + 0x6d2b79f5) >>> 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 世界ごとに、かけらを 1 枚。並びは世界の番号と同じ */
export function makePieces(worlds: number): Piece[] {
  return Array.from({ length: worlds }, (_, world) => {
    const random = dice(world + 101);
    // 軸の向きもばらばらにして、左右にも、上下にも、斜めにも翻るようにする。
    const way = random() * 6.2832;
    const deep = (random() - 0.5) * 0.5;
    const flat = Math.sqrt(1 - deep * deep);
    return {
      world, axis: [Math.cos(way) * flat, Math.sin(way) * flat, deep], roll: (random() - 0.5) * 0.9, luck: random(),
      age: -1, orbit: 0, lean: 0, turn: [0, 0, 0, 1], place: [0, 0, 0], scale: 1, size: 0,
    };
  });
}

const soft = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** 絵の面の中で roll だけ傾けてから、軸のまわりに angle だけ翻した向き */
function facing([x, y, z]: Vec3, angle: number, roll: number): Piece['turn'] {
  const [s, c, rs, rc] = [Math.sin(angle / 2), Math.cos(angle / 2), Math.sin(roll / 2), Math.cos(roll / 2)];
  return [s * (x * rc + y * rs), s * (y * rc - x * rs), s * z * rc + c * rs, c * rc - s * z * rs];
}

/** 標志の中から生まれ、まわりを回りながら、外へ、手前へと流れていく */
function move(piece: Piece, seconds: number, aspect: number) {
  const { luck } = piece;
  piece.age += seconds;
  const t = piece.age / LIFE;
  // 近づくほど速く外へ流れる。宇宙の中を進んでいる目からは、そう見える。
  const far = 0.14 + OUT * t ** 1.25;
  // 中心に近いほど、速く回る。
  piece.orbit += (seconds * ORBIT) / (0.5 + far);
  // 横長の画面では横へ、縦長の画面では縦へ、少し広がった輪になる。
  const wide = Math.min(1.35, Math.max(0.62, aspect / 1.25));
  piece.place = [Math.cos(piece.orbit) * far * wide, Math.sin(piece.orbit) * far * (aspect < 1 ? 1.2 : 0.95), -3 + 4.1 * Math.min(1.2, t) + (luck - 0.5) * 0.35];
  const grown = soft(-0.04, 0.3, t) * (aspect < 1 ? 0.62 : 0.9) * piece.scale;
  piece.size = grown * SIZE;
  const side = luck > 0.5 ? 1 : -1;
  // 正面を向かせようとはしない。それぞれの傾きのまま、ゆっくり翻る。正面は、たまたま通るだけ。
  const angle = piece.lean + side * (0.06 + luck * 0.05) * (piece.age - LIFE * 0.4);
  piece.turn = facing(piece.axis, angle, piece.roll);
  const near = 4.2 / (4.2 - piece.place[2]);
  const edge = REACH * grown;
  const gone = (Math.abs(piece.place[0]) - edge) * near > aspect * 1.04 || (Math.abs(piece.place[1]) - edge) * near > 1.04;
  if (t > 1.3 || (t > 0.2 && gone)) piece.age = -1;
}

/** かけらの流れ。標志がどの世界かで、次に出てくるかけらが変わる。同じ世界のかけらは、同時に 2 枚出さない */
export function makeFlow(pieces: Piece[]) {
  let wait = 0;
  /** 続けて出るかけらが、いつも離れた向きへ行くように、黄金角ずつ回す */
  let born = 0;
  let last: number | undefined;

  function send(world: number, view: View) {
    const next = pieces[world];
    if (next.age >= 0 || !view.ready(world)) return;
    next.age = 0;
    next.lean = (Math.random() > 0.5 ? 1 : -1) * (0.4 + Math.random() * 0.6);
    next.orbit = born * 2.39996;
    // 続けて出るかけらの大きさが、似ないように散らす。大きい物は、少なめにする。
    next.scale = SMALL + (LARGE - SMALL) * ((born * 0.618 + 0.35) % 1) ** 1.4;
    born++;
  }
  return function flow(shown: number, seconds: number, view: View) {
    for (const piece of pieces) if (piece.age >= 0) move(piece, seconds, view.aspect);
    if (shown !== last && (shown === HOME || view.ready(shown))) {
      last = shown;
      if (shown !== HOME) send(shown, view);
    }
    wait -= seconds;
    if (wait > 0) return;
    const world = view.next();
    if (world !== undefined) { wait = EVERY; send(world, view); }
  };
}
export const FILL_SECONDS = LIFE;
