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
function dot(shape: Shape, i: number, x: number, y: number, z: number, light: number, rgb: readonly number[]) {
  shape.at.set([x, y, z, light], i * 4);
  shape.hue.set([rgb[0], rgb[1], rgb[2], 255], i * 4);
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
  return Uint8Array.from({ length: cols * rows }, (_, i) => data[i * 4 + 3]);
}

/** 塗られた所の縁までの距離（上下の端までを 1 とする） */
function depthOf(mask: Uint8Array, { cols, rows }: Grid) {
  const [stepX, stepY] = [2 / cols, 2 / rows];
  const far = new Float32Array(cols * rows * 2);
  const size = (i: number) => Math.hypot(far[i * 2] * stepX, far[i * 2 + 1] * stepY);
  for (let i = 0; i < mask.length; i++) if (mask[i] > 127) far[i * 2] = 9999;
  const pull = (i: number, dx: number, dy: number) => {
    const x = i % cols + dx;
    const y = Math.floor(i / cols) + dy;
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    const j = y * cols + x;
    const [a, b] = [Math.abs(far[j * 2]) + Math.abs(dx), Math.abs(far[j * 2 + 1]) + Math.abs(dy)];
    if (Math.hypot(a * stepX, b * stepY) < size(i)) { far[i * 2] = a; far[i * 2 + 1] = b; }
  };
  for (let i = 0; i < mask.length; i++) for (const [dx, dy] of [[-1, 0], [0, -1], [-1, -1], [1, -1]]) pull(i, dx, dy);
  for (let i = mask.length - 1; i >= 0; i--) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) pull(i, dx, dy);
  return Float32Array.from(mask, (_, i) => size(i));
}

interface Part { draw: (c: CanvasRenderingContext2D) => void; /** 真ん中の奥行き */ z: number; /** ふくらむ厚み */ thick: number; warm?: boolean; /** 表の面だけに出す（目など） */ front?: boolean }

/** 平たい形を、ぬいぐるみのようにふくらませる。偶数の線が表、奇数の線が裏の面を通る */
function inflate(grid: Grid, parts: Part[]): Shape {
  const shape = blank(grid);
  const { cols, rows } = grid;
  const spot = (i: number) => [(i % cols / (cols - 1) - 0.5) * 2, 1 - Math.floor(i / cols) / (rows - 1) * 2] as const;
  // 光らない点も、自分の場所に置く。真ん中に集めておくと、縁から中心へ、余計な線が伸びる
  for (let i = 0; i < cols * rows; i++) dot(shape, i, ...spot(i), 0, 0, COLD);
  for (const { draw, z, thick, warm, front } of parts) {
    const depth = depthOf(stencil(grid, draw), grid);
    for (let i = 0; i < depth.length; i++) {
      const row = Math.floor(i / cols);
      const back = row % 2 === 1;
      if (depth[i] <= 0 || (front && back)) continue;
      const rise = Math.min(1, depth[i] / thick);
      const round = Math.sqrt(1 - (1 - rise) ** 2);
      // 縁ほど明るく、正面を向いた所ほど透ける
      const rim = 0.2 + 0.8 * (1 - round) ** 1.5;
      dot(shape, i, ...spot(i), z + (back ? -1 : 1) * thick * round * 0.92, warm ? 1.5 : back ? rim * 0.6 : rim, warm ? WARM : COLD);
    }
  }
  return shape;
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
    return { x: Math.cos(turn) * away * 1.3, z: Math.sin(turn) * away * 0.95, height: Math.sqrt(value) / top, width: 0.1 + 0.1 * Math.sqrt(value) / top };
  });
  for (let i = 0; i < cols * rows; i++) {
    const x = (i % cols / (cols - 1) - 0.5) * 3.2;
    const z = (Math.floor(i / cols) / (rows - 1) - 0.5) * 2.4;
    let sum = 0;
    for (const peak of peaks) {
      const reach = Math.hypot(x - peak.x, z - peak.z) / peak.width;
      // 裾の広い、とがった峰にする
      if (reach < 5) sum += peak.height * Math.exp(-reach * 1.15);
    }
    // 峰が重なった所だけ高くなりすぎて、画布の上で切れるので、高いほど抑える
    const height = sum / (1 + sum * 0.42);
    const edge = Math.max(0, 1 - Math.hypot(x / 1.6, z / 1.2) ** 4);
    const lit = Math.min(1, sum);
    dot(shape, i, x, height * 1.02 * edge - 0.62, z, edge * (0.14 + 0.95 * lit), COLD.map((cold, k) => cold + (WARM[k] - cold) * Math.max(0, lit * 1.5 - 0.5)));
  }
  return shape;
}
