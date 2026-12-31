import type { Vector3Tuple } from 'three';
import { dice } from '../maths';
import type { Glow } from './concrete';
import { AREA } from './field';
import { type Guide, type Rect, type Tile, tile } from './tiles';
import type { Slab } from './wall';

/** 章ごとの明るさと、目の位置。章が変わると、ゆっくり移る */
export interface Mood { key: [hex: string, power: number, at: Vector3Tuple, to: Vector3Tuple]; dome: [sky: string, ground: string, power: number]; lamp: [hex: string, power: number, at: Vector3Tuple]; /** 奥へ行くほど溶けこむ色と、その濃さ */ air: [hex: string, thick: number]; /** 石がない所に見えるもの（明るさ。0 で真っ暗） */ void: number; /** 見つめる先（奥の線が集まる所） */ eye: [number, number]; /** うさぎの輪郭に当たる光 */ rim: [hex: string, power: number, from: Vector3Tuple]; /** うさぎの正面を起こす明かり */ fill?: number; glow?: Glow; expo?: number }
/** 部屋 1 つ：場所の割り当てと、石 1 つずつの落ち着く所。set が null を返した石は、置かない */
export interface Form { rects: Record<string, Rect>; cells?: Record<string, [number, number]>; loose?: Record<string, number>; set(t: Tile, r: (n: number) => number): Partial<Slab> | null; mood: Mood; /** 石が動き出す所 */ from: [number, number]; /** 縦に長い画面：帯の中に見せる範囲と、広い画面とは違う場所に置くもの */ slim: { view: Rect; rects?: Record<string, Rect>; eye?: [number, number] } }
const R = (x0: number, y0: number, x1: number, y1: number): Rect => ({ x0, y0, x1, y1 }), mid = (t: Rect) => [(t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2] as const, side = (t: Rect) => t.x1 - t.x0;
/** 何もない壁の、石ごとの出入り */
const rough = (r: (n: number) => number, much = 1) => [-0.46, -0.24, -0.10, 0, 0, 0.08, 0.16, 0.32, 0.62][Math.floor(r(1) * 9)] * much;
const flat = (r: (n: number) => number, tone: number): Partial<Slab> => ({ z: r(1) * 0.03 - 0.02, tone }), sign = (r: (n: number) => number): Partial<Slab> => ({ z: (r(1) - 0.5) * 0.13, tone: 0.86 });
const KEY: Mood['key'] = ['#fff6ea', 1050, [-7, 15, 13], [0, 0.6, 0]], DOME: Mood['dome'] = ['#aeb3ba', '#2a2424', 1.0], RIM: Mood['rim'] = ['#dfe8ff', 0.55, [0.6, 0.7, -0.6]];

/** 0〜5 が章、6 は、専用ページのうしろの、何もない壁 */
export const FORMS: Form[] = [
  // 表紙：大きな広間。奥の光へ、階段が上がっていく
  { rects: { name: R(-7.6, -4.4, -1.4, 4.1), gate: R(0.7, -2.1, 7.9, 3.9), steps: R(0.7, -6.1, 7.9, -2.1), core: R(3.05, -2.1, 5.55, 2.0), brick: R(-0.85, -2.45, 0.05, -1.45) }, cells: { steps: [1, 14], core: [1, 1] }, loose: { name: 1.6, gate: 0.72 }, from: [4.3, 0], slim: { view: R(0.35, -3.9, 8.25, 4.1) },
    set(t, r) {
      const [x, y] = mid(t); if (t.of === 'core') return { z: -17, glow: 1 }; if (t.of === 'steps') return { z: 1.0 - t.row * 0.72, tone: 0.92 }; if (t.of === 'name') return { z: r(1) * 0.07, tone: 0.60 }; if (t.of === 'brick') return { z: 0.62, long: 1.5, tone: 1.12 };
      if (t.of === 'gate') { const q = Math.max(Math.abs(x - 4.3) / 3.6, y / 3.9); return { z: (q > 0.80 ? -1.4 : q > 0.58 ? -5.0 : q > 0.40 ? -9.0 : -12.5) - r(2) * 0.9, tone: 0.9 }; }
      const near = Math.max(0.7 - t.x1, t.x0 - 7.9), edge = near > -0.05 && near < 0.25, over = t.y0 > 3.85 && t.x1 > 0.6 && t.x0 < 8; return { z: edge ? 0.7 + r(3) * 1.1 : over ? 1.0 + r(3) * 0.7 : rough(r, 1.15), tone: x < -0.6 ? 0.78 : 1 };
    },
    mood: { key: ['#f3f4ff', 820, [-8, 15, 14], [-1.5, 0.4, 0]], dome: ['#8f97a6', '#1f1416', 0.62], lamp: ['#ff3a2a', 30, [4.3, 0.4, -4.2]], air: ['#12090c', 0.42], void: 0, eye: [4.3, -0.5], rim: ['#ff4030', 2.6, [0.1, 0.25, -1]], fill: 0.62, glow: { at: [3.05, -2.1, 5.55, 2.0], z: -17, reach: 21, power: 1.15 } } },
  // プロフィール：書庫の壁。4 つの引き出しと、冷蔵庫の見張り部屋
  { rects: { title: R(-8.2, 1.75, 8.2, 4.1), text: R(-8.2, -2.25, 2.3, 1.45), cave: R(3.0, -2.2, 8.2, 1.35), rack: R(-8.4, -4.62, 8.4, -2.58), drawer0: R(-8.2, -4.45, -4.25, -2.75), drawer1: R(-4.05, -4.45, -0.1, -2.75), drawer2: R(0.1, -4.45, 4.05, -2.75), drawer3: R(4.25, -4.45, 8.2, -2.75) }, cells: { cave: [3, 2] }, loose: { title: 1.25, text: 1.8, rack: 2 }, from: [-8, 3], slim: { view: R(2.55, -2.62, 8.65, 1.75), eye: [5.6, -0.4] },
    set(t, r) {
      const [x, y] = mid(t); if (t.of === 'title') return sign(r); if (t.of === 'text') return flat(r, 0.46); if (t.of === 'cave') return { z: -3.5 - r(1) * 0.12, tone: 1.0 }; if (t.of === 'rack') return { z: -0.95, tone: 0.7, glow: 1 }; if (t.of) return { z: 0.22, tone: 0.70 };
      const edge = (y < 1.75 && y > 1.35) || (y > -2.75 && y < -2.2 && Math.abs(x) < 8.4); return { z: edge ? 0.10 + r(2) * 0.16 : rough(r), tone: 0.9 };
    },
    mood: { key: KEY, dome: DOME, lamp: ['#ffe9c8', 44, [5.4, 0.95, -0.9]], air: ['#0f0f11', 0.3], void: 0, eye: [1.6, -0.3], rim: RIM } },
  // 作品：絵のくぼみと、綴じこみ。くぼみの右肩の石に、うさぎが立つ
  { rects: { title: R(-8.2, 2.1, -0.8, 4.1), pic: R(-8.2, -3.455, 1.0, 1.72), ledge: R(-0.75, 1.72, 1.75, 1.98), folder: R(1.95, -4.7, 8.15, 4.0), foot: R(-8.2, -4.7, 1.0, -3.75) }, cells: { pic: [13, 7], ledge: [1, 1] }, loose: { title: 1.1, folder: 1.7, foot: 1.6 }, from: [0.4, 2.4], slim: { view: R(-8.75, -3.95, 1.75, 4.35), eye: [-3.2, 0.2] },
    set(t, r) {
      if (t.of === 'title') return sign(r); if (t.of === 'pic') return { z: 0, glow: -1, tone: 0.7, long: 6 }; if (t.of === 'ledge') return { z: 1.5, tone: 0.95 }; if (t.of === 'folder') return { z: -0.55 - r(1) * 0.05, tone: 0.55 }; if (t.of === 'foot') return flat(r, 0.42);
      const [x, y] = mid(t), rim = x > -8.6 && x < 1.9 && y > -3.8 && y < 2.0; return { z: rim ? 0.14 + r(2) * 0.16 : rough(r, 0.9), tone: 0.92 };
    },
    mood: { key: ['#fff4e6', 900, [-6, 15, 13], [0, 0.8, 0]], dome: DOME, lamp: ['#ffffff', 0, [0.3, 3.4, 3.0]], air: ['#0f0f11', 0.3], void: 0, eye: [-0.4, 0.2], rim: RIM } },
  // 分析：映写室。灯を落とした部屋に、映写機と、光る台
  { rects: { title: R(-8.2, 1.9, 2.9, 4.05), screen: R(-8.2, -2.03, 2.9, 1.555), text: R(3.4, -2.4, 8.3, 1.0), table: R(-8.2, -4.1, 8.2, -2.62), ledge: R(3.9, 1.12, 8.1, 1.44) }, cells: { screen: [6, 2], table: [1, 1], ledge: [1, 1] }, loose: { title: 1.15, text: 1.7 }, from: [6, 2.5], slim: { view: R(-4.75, -3.05, 4.75, 3.6), rects: { screen: R(-4.2, -2.6, 4.2, 0.113), ledge: R(-0.4, 0.62, 4.0, 0.92), title: R(-20, 9, -19.6, 9.4), text: R(-20, 9, -19.6, 9.4), table: R(-20, 9, -19.6, 9.4) }, eye: [0, 0.2] },
    set(t, r) {
      if (t.of === 'title') return sign(r); if (t.of === 'screen') return { z: 0, glow: -1, tone: 0.8 }; if (t.of === 'text') return flat(r, 0.5); if (t.of === 'table') return { z: 0.0, glow: 2, tone: 0.5 }; if (t.of === 'ledge') return { z: 2.3, tone: 0.9 };
      const [x, y] = mid(t), rim = x > -8.6 && x < 3.3 && y > -2.5 && y < 1.9; return { z: rim ? 0.10 + r(2) * 0.10 : rough(r, 0.85), tone: 0.85 };
    },
    mood: { key: ['#dfe6f5', 330, [-6, 15, 13], [0, 1.6, 0]], dome: ['#7f8896', '#241c18', 0.62], /* 棚の影が、下の文章のうしろを、すっぽり暗くするように、右の上から照らす */ lamp: ['#ffe2b0', 25, [6.8, 2.95, 3.05]], air: ['#0a0b0d', 0.35], void: 0, eye: [0.4, 0.2], rim: ['#ffd9a0', 1.3, [-1, 0.25, -0.35]] } },
  // 連絡先：高いくぼみの中に、赤い電話。文章の下を、手紙の管が走る
  { rects: { title: R(-8.2, 1.3, 1.8, 4.0), text: R(-8.2, -2.6, 1.4, 0.95), cave: R(2.4, -3.9, 8.1, 3.7), plinth: R(3.85, -3.9, 5.60, -1.30), pipe: R(-14, -3.86, 2.0, -3.14) }, cells: { cave: [2, 3], plinth: [1, 1], pipe: [5, 1] }, loose: { title: 1.4, text: 1.8 }, from: [5, 0], slim: { view: R(2.0, -4.25, 8.5, 2.4), eye: [5.25, -0.9] },
    set(t, r) {
      if (t.of === 'title') return sign(r); if (t.of === 'text') return flat(r, 0.46); if (t.of === 'cave') return { z: -3.6 - r(1) * 0.1, tone: 0.95 }; if (t.of === 'plinth') return { z: -0.70, tone: 1.1 }; if (t.of === 'pipe') return { z: -0.62, tone: 0.8 };
      const [x, y] = mid(t), rim = x > 2.0 && x < 8.5 && y > -4.3 && y < 4.1; return { z: rim ? 0.16 + r(2) * 0.3 : rough(r, 0.95), tone: 0.9 };
    },
    mood: { key: ['#f2f3ff', 780, [-7, 15, 13], [0, 0.6, 0]], dome: DOME, lamp: ['#ffffff', 62, [5.2, 2.7, -0.7]], air: ['#110b0c', 0.34], void: 0, eye: [1.2, -0.6], rim: ['#ff5a48', 0.8, [-0.8, 0.3, -0.6]] } },
  // お礼：壁がなくなって、白い何もない所に、石が浮いている
  { rects: { stand: R(2.35, -4.0, 5.45, -3.0) }, cells: { stand: [3, 1] }, from: [4, -3], slim: { view: R(-0.1, -4.9, 7.9, 6.2), eye: [3.9, -0.6] },
    set(t, r) {
      if (t.of === 'stand') return { z: 0.35 - (t.col === 1 ? 0 : 0.35 + 0.3 * r(3)), long: 2.6 + r(4), tone: 1.0 }; const [x, y] = mid(t), out = Math.max(Math.abs(x - 3.9) / 8, Math.abs(y) / 5.6); if (r(2) > 0.30 || side(t) > 1.4) return null;
      const far = x < 2.2 && Math.abs(y) < 5 ? 7 + r(5) * 9 : (1 - Math.min(1, out)) * 6 + r(5) * 9; return { z: -far, long: 0.4 + r(6) * 1.7, tone: 1.0 };
    },
    mood: { key: ['#ffffff', 900, [-5, 16, 10], [3, 0, -2]], dome: ['#ffffff', '#e8edf4', 3.4], lamp: ['#ffffff', 0, [0, 0, 6]], air: ['#f4f6f8', 1], void: 1, eye: [2.6, -0.4], rim: ['#ffffff', 0.4, [0, 1, 0]] } },
  // 専用ページのうしろ：灯りを落とした、ただの壁
  { rects: {}, from: [0, 0], slim: { view: R(-8, -8, 8, 8) }, set(t, r) { const [x] = mid(t); return { z: rough(r, Math.abs(x) > 5 ? 1.1 : 0.5), tone: 0.8 }; },
    mood: { key: ['#f1f3ff', 520, [-9, 14, 12], [-2, 0, 0]], dome: ['#8d95a2', '#1c1718', 0.6], lamp: ['#ff3a2a', 0, [0, -6, 4]], air: ['#0d0d10', 0.3], void: 0, eye: [0, 0], rim: RIM } },
];

/** 部屋の石を、場所の実際の大きさに合わせて、並べる。places は、画面の部品から測った場所（なければ、決まりの場所） */
export function lay(form: Form, seed: number, places: Record<string, Rect> = {}, slim = false): Slab[] {
  const rects = { ...form.rects, ...(slim ? form.slim.rects : places) };
  // 文章が長い言語や狭い窓で、文章の場所が下の台にかかると、台が 2 つの石に割れて、継ぎ目の線が見える。台の手前で止める
  if (rects.text && rects.table) rects.text = { ...rects.text, y0: Math.max(rects.text.y0, rects.table.y1 + 0.05) };
  const guides: Guide[] = Object.entries(rects).map(([name, r]) => ({ ...r, name, cells: form.cells?.[name], loose: form.loose?.[name] })), out: Slab[] = [];
  tile(AREA, guides, seed).forEach((t, i) => { const r = (n: number) => dice(i * 7 + n, seed + n), [x, y] = mid(t), late = Math.hypot(x - form.from[0], (y - form.from[1]) * 1.3) / 17 * 0.62 + r(9) * 0.16, own = form.set(t, r); if (own) out.push({ ...t, z: 0, long: 16, tone: 1, glow: 0, late, ...own }); });
  return out;
}
