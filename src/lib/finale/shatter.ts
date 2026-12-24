import { seeded } from './score';

/**
 * 割れた画面のかけら。真ん中から伸びるひびと、それをつなぐ輪のひびで、画面を三角形に分ける。
 * ひびも、抜ける穴の形も、吸い込まれるかけらも、すべてこの三角形から描くので、割れ目がどこでもぴったり合う。
 */
export interface Shard {
  corners: [Point, Point, Point];
  /** それぞれの角の、向かいの辺に入るひびの濃さ。0 は、割れずにつながっている所 */
  seams: [number, number, number];
  /** 一緒に動く組。同じ番号の三角形は、1 枚のガラスとして飛ぶ */
  sheet: number;
  /** 表紙：1 は、最初に抜け落ちて穴になる。ほかの章：吸い込まれる順番（0〜1） */
  mark: number;
}
export type Point = [number, number];

const RAYS = 23;
/** 輪の半径。はじめの 1 つは、ぶつかった所の細かく砕けた芯。次の 1 つが、穴の縁になる。画面の角まで届かせる */
const RINGS = [0.2, 1, 1.75, 2.75, 4.2, 6.2, 9.5, 15];
const HOLE_RING = 1;

/** 穴のおよその半径（画面の高さに対する割合）。縦長の画面では、横からはみ出さない大きさにする */
const holeSize = (aspect: number) => 0.085 + 0.095 * Math.min(1, aspect);
export const middleOf = (aspect: number): Point => [aspect / 2, 0.47];

export function shatter(aspect: number, seed = 7): Shard[] {
  const random = seeded(seed);
  const [cx, cy] = middleOf(aspect);
  const base = holeSize(aspect);
  // 等間隔に伸びるひびは、くもの巣に見える。束になる所と、大きく空く所を作る。
  const gaps = Array.from({ length: RAYS }, () => 0.22 + random() ** 2.2 * 2.6);
  const around = gaps.reduce((sum, gap) => sum + gap, 0);
  let turned = random();
  const angles = gaps.map((gap) => { turned += gap; return (turned / around) * Math.PI * 2; });
  const points = angles.map((angle, i) => {
    const room = (Math.min(gaps[i], gaps[(i + 1) % RAYS]) / around) * Math.PI * 2;
    let before = 0;
    return RINGS.map((ring, j): Point => {
      // 穴の縁は大きくぎざぎざに。輪も、つながって丸く見えないよう、ひびごとに大きくずらす。
      const reach = Math.max(before * 1.18, base * ring * (j <= HOLE_RING ? 0.6 + random() * 0.9 : 0.74 + random() * 0.56));
      before = reach;
      const bent = angle + (random() - 0.5) * room * 0.8;
      return [cx + Math.cos(bent) * reach, cy + Math.sin(bent) * reach];
    });
  });
  const shards: Shard[] = [];
  let sheet = 0;
  // ひびは、芯から出るとは限らず、途中から始まり、途中で消える。どれも端から端まであると、作りものに見える。
  const rays = points.map(() => {
    const strong = random() < 0.35;
    const from = strong || random() < 0.4 ? 0 : 1 + Math.floor(random() * 2);
    const to = strong ? RINGS.length : from + 2 + Math.floor(random() * 3);
    const depth = strong ? 0.85 + random() * 0.4 : 0.3 + random() * 0.45;
    return RINGS.map((_, j) => (j > from && j <= to ? depth / (1 + j * 0.13) * (0.7 + random() * 0.5) : 0));
  });
  const rings = points.map(() => RINGS.map((_, j) => (j === 0 ? 0.35 + random() * 0.4 : random() < (j === HOLE_RING ? 0.35 : 0.68) ? 0 : 0.2 + random() * 0.6)));
  const add = (corners: Shard['corners'], seams: Shard['seams'], mark = 0) => shards.push({ corners, seams, sheet, mark });
  for (let i = 0; i < RAYS; i++) {
    const n = (i + 1) % RAYS;
    const [here, next] = [points[i], points[n]];
    sheet++;
    // 芯の中は、1 点に集まるひびを見せない。
    add([[cx, cy], here[0], next[0]], [rings[i][0], random() < 0.25 ? 0.4 : 0, 0], 1);
    for (let j = 0; j + 1 < RINGS.length; j++) {
      const mark = j < HOLE_RING ? 1 : 0;
      const [a, b, c, d] = [here[j], next[j], next[j + 1], here[j + 1]];
      const [near, far, left, right] = [rings[i][j], rings[i][j + 1], rays[i][j + 1], rays[n][j + 1]];
      // 枝分かれ
      const split = random() < 0.34 ? 0.25 + random() * 0.4 : 0;
      sheet++;
      if (random() < 0.5) {
        add([a, b, c], [right, split, near], mark);
        if (split) sheet++;
        add([a, c, d], [far, left, split], mark);
      } else {
        add([a, b, d], [split, left, near], mark);
        if (split) sheet++;
        add([b, c, d], [far, split, right], mark);
      }
    }
  }
  // 画面の外だけにあるかけらは、描かない。曲げる分（bend）だけ、余らせる。
  return shards.filter(({ corners }) => [0, 1].every(axis => {
    const all = corners.map(corner => corner[axis]);
    return Math.max(...all) > -0.15 && Math.min(...all) < (axis ? 1 : aspect) + 0.15;
  }));
}

/** ひびの曲がり方：細かさと、ずれる大きさ。大きくうねり、小さく欠ける。掛け合わせて 1 を超えると、面が折り重なる */
const BENDS = [[2.6, 0.06], [8, 0.022], [25, 0.006]] as const;

/** 場所ごとに決まった分だけずらす。どのかけらも同じ決まりで曲げるので、割れ目はぴったり合ったまま、まっすぐでなくなる */
export function bend([x, y]: Point): Point {
  const spot = (i: number, j: number, k: number) => { const n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n) - 0.5; };
  const wave = (u: number, v: number, k: number) => {
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [f, g] = [u - i, v - j];
    const row = (n: number) => spot(i, n, k) * (1 - f) + spot(i + 1, n, k) * f;
    return row(j) * (1 - g) + row(j + 1) * g;
  };
  let [to, down] = [x, y];
  BENDS.forEach(([fine, size], k) => {
    to += wave(x * fine, y * fine, k) * size * 2;
    down += wave(x * fine + 40, y * fine + 7, k + 5) * size * 2;
  });
  return [to, down];
}

/** ほかの章を割る、かけら 1 つのおよその大きさ（画面の高さに対する割合。横・縦）と、これより中身の少ないかけらは捨てる割合 */
const PIECE = [0.62, 0.46] as const;
const LEAST = 0.05;

/**
 * ほかの章（lib/finale/chapter-picture.ts の絵）を、ガラスのかけらに割る。四角い板に見えないよう、角も辺もゆがめる。
 * 位置は、章の高さを 1 とする。tall は、章の高さが画面の何倍か。marks は中身のある所。[from, to] は、吸い込まれる順番の範囲
 */
export function breakChapter({ aspect, tall, marks, from, to }: { aspect: number; tall: number; marks: readonly { x: number; y: number; width: number; height: number }[]; from: number; to: number }, seed = 11): Shard[] {
  const random = seeded(seed);
  const cols = Math.max(2, Math.round((aspect * tall) / PIECE[0]));
  const rows = Math.max(2, Math.round(tall / PIECE[1]));
  const [w, h] = [aspect / cols, 1 / rows];
  const wobble = (amount: number) => (random() - 0.5) * amount;
  // 隣のかけらと、角も辺の折れ目も分け合うので、割れ目がぴったり合う。
  const spots = new Map<string, Point>();
  const spot = (x: number, y: number) => {
    const key = `${x},${y}`;
    if (!spots.has(key)) spots.set(key, [(x + wobble(0.5)) * w, (y + wobble(0.5)) * h]);
    return spots.get(key)!;
  };
  const cells = Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols)] as const).filter(([x, y]) => {
    const filled = marks.reduce((sum, mark) => sum
      + Math.max(0, Math.min(mark.x + mark.width, (x + 1) * w) - Math.max(mark.x, x * w)) * Math.max(0, Math.min(mark.y + mark.height, (y + 1) * h) - Math.max(mark.y, y * h)), 0);
    return filled > w * h * LEAST;
  });
  return cells.flatMap(([x, y], i) => {
    const rim = [[x, y], [x + 0.5, y], [x + 1, y], [x + 1, y + 0.5], [x + 1, y + 1], [x + 0.5, y + 1], [x, y + 1], [x, y + 0.5]].map(([a, b]) => spot(a, b));
    const middle: Point = [0, 1].map(axis => rim.reduce((sum, point) => sum + point[axis], 0) / rim.length) as Point;
    const mark = from + ((to - from) * (i + random() * 0.6)) / cells.length;
    return rim.map((point, j): Shard => ({ corners: [middle, point, rim[(j + 1) % rim.length]], seams: [1, 0, 0], sheet: i, mark }));
  });
}

/** 1 つのかけらを、縦横いくつに刻むか。吸い込まれるときに、飴のように曲がれるようにする。表紙は、ひびも曲げるので、細かくする */
const CUTS = { straight: 6, bent: 11 };
/** 1 頂点の値：位置 2・縁までの距離 3・ひびの濃さ 3・組の真ん中 2・くせ 1・印（Shard の mark）1 */
export const SHARD_STRIDE = 12;

export function shardMesh(shards: readonly Shard[], seed = 3, bent = false) {
  const random = seeded(seed);
  const cuts = bent ? CUTS.bent : CUTS.straight;
  const data: number[] = [];
  const habits = new Map<number, number>();
  for (const { corners: [a, b, c], seams, sheet, mark } of shards) {
    const whole = shards.filter(other => other.sheet === sheet).flatMap(other => other.corners);
    const middle = [0, 1].map(axis => whole.reduce((sum, point) => sum + point[axis], 0) / whole.length);
    if (!habits.has(sheet)) habits.set(sheet, random());
    const twice = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]));
    const tall = [[b, c], [c, a], [a, b]].map(([p, q]) => twice / Math.max(1e-6, Math.hypot(p[0] - q[0], p[1] - q[1])));
    const put = (i: number, j: number) => {
      const [v, w] = [i / cuts, j / cuts];
      const u = 1 - v - w;
      const spot: Point = [a[0] * u + b[0] * v + c[0] * w, a[1] * u + b[1] * v + c[1] * w];
      data.push(...(bent ? bend(spot) : spot),
        u * tall[0], v * tall[1], w * tall[2], ...seams, middle[0], middle[1], habits.get(sheet)!, mark);
    };
    for (let i = 0; i < cuts; i++) {
      for (let j = 0; i + j < cuts; j++) {
        put(i, j); put(i + 1, j); put(i, j + 1);
        if (i + j + 1 < cuts) { put(i + 1, j); put(i + 1, j + 1); put(i, j + 1); }
      }
    }
  }
  return new Float32Array(data);
}
