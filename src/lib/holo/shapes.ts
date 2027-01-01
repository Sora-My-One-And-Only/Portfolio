import { BOW, EAR, EYE_RADIUS, EYES, HEAD, KNOT, MARK, STITCH, THIN_LINE } from '../mark-shape';

/**
 * 立体映像の形。どの形も、同じ数の「走査線 × 線の上の点」で持つ。
 * 数がそろっているので、線を 1 本ずつ動かすだけで、ある形から別の形へ組み替えられる。
 */
export interface Grid { cols: number; rows: number }
export interface Shape {
  /** 点ごとの x・y・z と、明るさ。x と y は、真ん中が 0、上下の端が ±1 */
  at: Float32Array;
  /** 点ごとの色 */
  hue: Uint8Array;
}

const COLD = [176, 222, 255] as const;
const WARM = [255, 150, 52] as const;

export function blank({ cols, rows }: Grid): Shape {
  return { at: new Float32Array(cols * rows * 4), hue: new Uint8Array(cols * rows * 4) };
}
/* 点は 7 万あるので、下の 3 つの関数の中では、小さな配列を作らず、Math.hypot も使わない（形ができるまで 0.2 秒ほど、画面が止まるため） */
function dot({ at, hue }: Shape, i: number, x: number, y: number, z: number, light: number, rgb: readonly number[], glow = 0) {
  const k = i * 4;
  at[k] = x; at[k + 1] = y; at[k + 2] = z; at[k + 3] = light;
  for (let c = 0; c < 3; c++) hue[k + c] = rgb[c] + (WARM[c] - rgb[c]) * glow;
  hue[k + 3] = 255;
}

/** 線の数に合わせた小さな画布に描いて、塗られた所を読む */
function stencil({ cols, rows }: Grid, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = Object.assign(document.createElement('canvas'), { width: cols, height: rows });
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  c.setTransform(cols / MARK, 0, 0, rows / MARK, 0, 0);
  c.fillStyle = c.strokeStyle = '#fff';
  c.lineCap = c.lineJoin = 'round';
  draw(c);
  const { data } = c.getImageData(0, 0, cols, rows);
  const filled = new Uint8Array(cols * rows);
  for (let i = 0; i < filled.length; i++) filled[i] = data[i * 4 + 3];
  return filled;
}

/** 塗られた所の縁までの距離（上下の端までを 1 とする） */
function depthOf(mask: Uint8Array, { cols, rows }: Grid) {
  const [stepX, stepY] = [2 / cols, 2 / rows];
  /** いちばん近い縁まで。横と縦の升目の数と、距離の 2 乗 */
  const far = new Float32Array(cols * rows * 2);
  const near = new Float64Array(cols * rows);
  for (let i = 0; i < mask.length; i++) if (mask[i] > 127) near[i] = 1e9;
  const pull = (x: number, y: number, dx: number, dy: number) => {
    const i = y * cols + x;
    const px = x + dx;
    const py = y + dy;
    // 塗られていない所は、もう縁にいる
    if (!near[i] || px < 0 || py < 0 || px >= cols || py >= rows) return;
    const j = (py * cols + px) * 2;
    const a = far[j] + Math.abs(dx);
    const b = far[j + 1] + Math.abs(dy);
    const size = a * a * stepX * stepX + b * b * stepY * stepY;
    if (size < near[i]) { near[i] = size; far[i * 2] = a; far[i * 2 + 1] = b; }
  };
  // 線や目のように空きの多い部品では、外側の点には近くの縁を探す必要がない。
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (!near[y * cols + x]) continue;
    pull(x, y, -1, 0); pull(x, y, 0, -1); pull(x, y, -1, -1); pull(x, y, 1, -1);
  }
  for (let y = rows - 1; y >= 0; y--) for (let x = cols - 1; x >= 0; x--) {
    if (!near[y * cols + x]) continue;
    pull(x, y, 1, 0); pull(x, y, 0, 1); pull(x, y, 1, 1); pull(x, y, -1, 1);
  }
  for (let i = 0; i < near.length; i++) if (near[i]) near[i] = Math.sqrt(near[i]);
  return near;
}

export interface Part { draw: (c: CanvasRenderingContext2D) => void; /** 真ん中の奥行き */ z: number; /** ふくらむ厚み */ thick: number; warm?: boolean; /** 表の面だけに出す（目など） */ front?: boolean; /** 向こうが透ける、うすい面（ガラスや水）の明るさ。暖かい色でも、縁だけが光る */ clear?: number; /** ほかの形の中に入っている物。表の面だけを描き、まわりの面とつなぐ線も消す（重なって、白くつぶれるため） */ inner?: boolean }

/** 平たい形を、ぬいぐるみのようにふくらませる。偶数の線が表、奇数の線が裏の面を通る。部品を 1 つ作るごとに、ひと息つける */
export function* inflating(grid: Grid, parts: Part[]): Generator<void, Shape> {
  const shape = blank(grid);
  const { cols, rows } = grid;
  const across = (i: number) => (i % cols / (cols - 1) - 0.5) * 2;
  const up = (i: number) => 1 - Math.floor(i / cols) / (rows - 1) * 2;
  // 光らない点も、自分の場所に置く。真ん中に集めておくと、縁から中心へ、余計な線が伸びる
  for (let i = 0; i < cols * rows; i++) dot(shape, i, across(i), up(i), 0, 0, COLD);
  for (const { draw, z, thick, warm, front, clear, inner } of parts) {
    const depth = depthOf(stencil(grid, draw), grid);
    for (let i = 0; i < depth.length; i++) {
      const back = Math.floor(i / cols) % 2 === 1;
      if (inner && back && depth[i] > 0) shape.at[i * 4 + 3] = 0;
      if (depth[i] <= 0 || ((front || inner) && back)) continue;
      const rise = Math.min(1, depth[i] / thick);
      const round = Math.sqrt(1 - (1 - rise) ** 2);
      // 縁ほど明るく、正面を向いた所ほど透ける
      const rim = 0.2 + 0.8 * (1 - round) ** 1.5;
      dot(shape, i, across(i), up(i), z + (back ? -1 : 1) * thick * round * 0.92, clear ? clear * rim * (back ? 0.6 : 1) : warm ? 1.5 : back ? rim * 0.6 : rim, warm ? WARM : COLD);
    }
    if (inner) for (let i = 0; i < depth.length - 1; i++) if (i % cols < cols - 1 && depth[i] > 0 !== depth[i + 1] > 0) shape.at[i * 4 + 3] = shape.at[i * 4 + 7] = 0;
    yield;
  }
  return shape;
}
/** ひと息に作る */
export function inflate(grid: Grid, parts: Part[]): Shape {
  const work = inflating(grid, parts);
  for (;;) { const step = work.next(); if (step.done) return step.value; }
}

/** スタジオのうさぎ */
export const rabbit = (grid: Grid) => inflate(grid, [
  { z: -0.05, thick: 0.13, draw: c => { const ear = new Path2D(EAR); c.fill(ear); c.translate(MARK, 0); c.scale(-1, 1); c.fill(ear); } },
  { z: 0.02, thick: 0.34, draw: c => { c.beginPath(); c.ellipse(HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, 0, 0, 7); c.fill(); } },
  { z: 0.12, thick: 0.1, draw: c => { for (const loop of BOW) { c.beginPath(); loop.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); } c.beginPath(); c.arc(KNOT.x, KNOT.y, KNOT.r, 0, 7); c.fill(); } },
  { z: 0.33, thick: 0.04, warm: true, front: true, draw: c => {
    c.lineWidth = THIN_LINE * 0.8;
    for (const { x, y } of EYES) {
      c.beginPath(); c.arc(x, y, EYE_RADIUS, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(x - STITCH, y - STITCH); c.lineTo(x + STITCH, y + STITCH); c.moveTo(x + STITCH, y - STITCH); c.lineTo(x - STITCH, y + STITCH); c.stroke();
    }
  } },
]);

/** 自問自答：問いの印 */
export const question = (grid: Grid) => inflate(grid, [
  { z: 0, thick: 0.17, draw: c => { c.lineWidth = 17; c.beginPath(); c.arc(60, 38, 21, Math.PI, Math.PI * 2.32); c.quadraticCurveTo(60, 62, 60, 77); c.stroke(); } },
  { z: 0, thick: 0.19, warm: true, draw: c => { c.beginPath(); c.arc(60, 101, 9.5, 0, 7); c.fill(); } },
]);

/** スキル：締めるための六角の部品。輪の内側に、ねじの山が見える */
export const nut = (grid: Grid) => inflate(grid, [
  { z: 0, thick: 0.3, draw: c => {
    c.beginPath();
    for (let i = 0; i < 6; i++) c.lineTo(60 + 52 * Math.cos(i * Math.PI / 3), 60 + 52 * Math.sin(i * Math.PI / 3));
    c.closePath(); c.arc(60, 60, 25, 0, 7, true); c.fill('evenodd');
  } },
  { z: 0, thick: 0.05, warm: true, draw: c => { c.lineWidth = 2.4; for (const r of [25, 29]) { c.beginPath(); c.arc(60, 60, r, 0, 7); c.stroke(); } } },
]);

/** プレイ履歴：遊んだ時間の連なる山。1 つの峰が 1 本のゲームで、長く遊んだものほど高い */
export function mountains(grid: Grid, hours: number[]): Shape {
  const shape = blank(grid);
  const { cols, rows } = grid;
  const top = Math.sqrt(Math.max(1, ...hours));
  // 長く遊んだものを真ん中の奥に、ほかを、黄金角でまわりへ散らす
  const peaks = hours.map((value, i) => {
    const [turn, away] = [i * 2.399963, Math.sqrt(i / hours.length)];
    const width = 0.1 + 0.1 * Math.sqrt(value) / top;
    // 裾が届くのは、幅の 5 倍まで
    return { x: Math.cos(turn) * away * 1.3, z: Math.sin(turn) * away * 0.95, height: Math.sqrt(value) / top, width, foot: (5 * width) ** 2 };
  });
  for (let i = 0; i < cols * rows; i++) {
    const x = (i % cols / (cols - 1) - 0.5) * 3.2;
    const z = (Math.floor(i / cols) / (rows - 1) - 0.5) * 2.4;
    let sum = 0;
    for (const peak of peaks) {
      const dx = x - peak.x;
      const dz = z - peak.z;
      const away = dx * dx + dz * dz;
      // 裾の広い、とがった峰にする
      if (away < peak.foot) sum += peak.height * Math.exp(-Math.sqrt(away) / peak.width * 1.15);
    }
    // 峰が重なった所だけ高くなりすぎて、画布の上で切れるので、高いほど抑える
    const height = sum / (1 + sum * 0.42);
    const edge = Math.max(0, 1 - Math.hypot(x / 1.6, z / 1.2) ** 4);
    const lit = Math.min(1, sum);
    dot(shape, i, x, height * 1.02 * edge - 0.62, z, edge * (0.14 + 0.95 * lit), COLD, Math.max(0, lit * 1.5 - 0.5));
  }
  return shape;
}
