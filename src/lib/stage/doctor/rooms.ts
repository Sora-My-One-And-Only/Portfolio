import { bed, bill, casing, clipboard, clock, floorboards, pane, plant, snap, tube, wall, type Box } from './kit';
import { dice, plate, type Plate } from './plate';

type Dot = [number, number];
/** 焼いておいた部屋。back はうさぎの後ろ、front は手前（透けている）。spots は、中の人や物の立つ所 */
export interface Room { back: HTMLCanvasElement; front: HTMLCanvasElement | null; /** 開く戸（左の端が、ちょうつがい） */ door?: HTMLCanvasElement; spots: Record<string, Dot> }
/** 画面の部品の場所（ドット）。縦に長い画面の帯では、ない部品がある */
export type Signs = Partial<Record<'chart' | 'scope' | 'shot' | 'view' | 'rack', Box>>;
const front = (w: number, h: number, draw: (p: Plate) => void) => { const p = plate(w, h); draw(p); return p.paint({ edge: undefined }); };

/** 紹介：夜の診察室。左に、紙のカルテをはさんだ板。右に、4 本の波形を映す大きな監護仪。ベッドのうさぎに、線がつながっている */
export function office(w: number, h: number, { chart, scope }: Signs): Room {
  const p = plate(w, h), floor = Math.round(h * 0.80), dado = Math.round(h * 0.52), alone = !scope, bx = alone ? w * 0.22 : Math.round(scope.x + scope.w * 0.16), by = Math.round(h - 9);
  wall(p, dado, floor, dado, 'wall', 2.6); floorboards(p, floor, w * 0.5);
  const glass = alone ? { x: w * 0.12, y: 14, w: w * 0.50, h: h * 0.36 } : { x: scope.x - 22, y: 12, w: Math.min(w - 8, scope.x + scope.w + 24) - scope.x + 22, h: dado - 26 }; pane(p, snap(glass), alone ? 3 : 5, 3); p.box(glass.x - 8, glass.y - 7, glass.w + 16, 5, 'mint', 3); for (let i = 0; i < 5; i++) p.box(glass.x, glass.y + i * 4, glass.w, 2, 'mint', 3.4 - (i % 2) * 0.6);
  const lx = alone ? w * 0.84 : Math.min(w - 26, scope.x + scope.w - 22), ly = by - 1; if (!alone) { bill(p, chart ? chart.x + chart.w + 13 : 150, 40, 20, 27, 'cloth', 'eye'); plant(p, w - 12 > lx + 26 ? w - 12 : lx - 32, ly - 2, 26, 4); }
  // 戸棚：中に、眠れないうさぎがいる
  p.box(lx - 17, ly - 62, 34, 62, 'ink', 0.8); p.slab(lx - 16, ly - 61, 32, 58, 'case', 3); p.box(lx - 16, ly - 61, 32, 2, 'case', 5.4); p.box(lx - 14, ly - 3, 4, 3, 'case', 1.6); p.box(lx + 10, ly - 3, 4, 3, 'case', 1.6);
  const door = front(28, 52, q => { q.slab(0, 0, 28, 52, 'case', 4); for (let i = 0; i < 4; i++) q.box(6, 6 + i * 3, 16, 1, 'case', 1.6); q.slab(22, 25, 3, 8, 'steel', 6); q.box(5, 33, 12, 8, 'cloth', 5.8); q.box(7, 35, 8, 1, 'ink', 3); q.box(7, 37, 5, 1, 'ink', 3); }); p.box(lx - 14, ly - 57, 28, 52, 'ink', 1);
  // 点滴と、枕もとの引き出し
  const ix = bx + 92; if (!alone || w > 150) { p.box(ix, by - 58, 2, 56, 'steel', 5); p.box(ix - 6, by - 59, 14, 2, 'steel', 5); p.card(ix - 9, by - 57, 9, 14, 2, 'mint', 5.4); p.box(ix - 8, by - 50, 7, 6, 'mint', 6.6); p.seg(ix - 5, by - 43, ix - 14, by - 26, 0.7, 'mint', 6); p.box(ix - 6, by - 3, 14, 2, 'steel', 4); }
  bed(p, bx, by, 76, 'back'); if (chart) clipboard(p, snap(chart)); if (scope) { const s = snap(scope); casing(p, s); for (const u of [0.24, 0.76]) p.box(s.x + s.w * u, 0, 4, Math.max(0, s.y - 9), 'steel', 2.6); }
  p.light(bx + 40, by - 20, 74, 54, 1.7, [0.06, 0.18, 0.24]); if (alone) tube(p, w * 0.3, 5, 40, h * 0.7, 1.1); else { p.light(scope.x + scope.w * 0.5, scope.y + scope.h + 14, scope.w * 0.62, 44, 0.9, [0, 0.16, 0.12]); if (chart) p.light(chart.x + chart.w * 0.5, chart.y + chart.h * 0.4, 100, 110, 0.9, [0.10, 0.10, 0.2]); }
  return { back: p.paint({ floor, shine: 0.4 }), front: front(w, h, q => bed(q, bx, by, 76, 'front')), door, spots: { patient: [bx + 34, by - 21], locker: [lx, ly - 4], wire: [bx + 40, by - 34], plug: scope ? [scope.x + scope.w * 0.24, scope.y + scope.h + 9] : [bx + 60, by - 60] } };
}

/** 作品：候診の広間。左の大きな監護仪に絵が映り、下の長いすで、5 羽が順番を待つ。右は、夜の街を見下ろす、背の高い窓（文章のうしろを、静かな空にする） */
export function hall(w: number, h: number, { shot }: Signs, alone: boolean): Room {
  const p = plate(w, h), floor = Math.round(h * 0.82), s = snap(shot ?? { x: 20, y: 30, w: 150, h: 84 }), right = alone ? w : Math.round(s.x + s.w + 26);
  wall(p, Math.round(h * 0.56), floor, Math.round(h * 0.56), 'wall', 2.3); floorboards(p, floor, w * 0.4);
  if (!alone) { const g = { x: right + 6, y: 0, w: w - right - 6, h: floor - 5 }; pane(p, g, 1, 9, 'steel', 2.6); p.clip(g.x, 0, g.w, g.h); for (let y = 0; y < g.h; y++) p.box(g.x, y, g.w, 1, 'sky', 0.4 + y / g.h * 1.2); for (let i = 0, x = g.x - 4; x < g.x + g.w; i++) { const a = 14 + dice(i, 6) * 22, t = 8 + dice(i, 7) * 20; p.box(x, g.h - t, a, t, 'brick', 0.9); p.box(x, g.h - t, a, 1, 'brick', 1.8); for (let j = 4; j < t - 3; j += 6) for (let k = 3; k < a - 3; k += 5) if (dice(k + j * 9, i) > 0.72) p.lit(x + k, g.h - t + j, 2, 2, 'gold', 2.4); x += a + 1; } for (let i = 0; i < 60; i++) p.lit(g.x + dice(i, 1) * g.w, dice(i, 2) * g.h * 0.5, 1, 1, 'cloth', 1.8 + dice(i, 3) * 2); p.clip(); p.lamp(g.x, g.y, g.w, g.h); p.box(right - 2, 0, 8, floor, 'case', 2.4); p.box(right - 2, 0, 1, floor, 'case', 4.6); p.box(right - 8, floor - 17, w, 12, 'case', 2.6); p.box(right - 8, floor - 17, w, 1, 'case', 4.8); }
  // 呼び出しの札と、壁の丸いぼたん（スマホでは、監護仪が横幅いっぱいなので、その下の、壁が見えている所へ）
  const cx = alone ? w - 11 : right - 12, cy = alone ? Math.round(s.y + s.h + 38) : Math.round(h * 0.52); p.card(cx - 7, cy - 9, 14, 18, 3, 'ink', 0.8); p.card(cx - 6, cy - 8, 12, 16, 2, 'steel', 5); p.oval(cx, cy - 1, 4, 4, 'red', 5, 1.6); p.box(cx - 3, cy + 5, 6, 1, 'ink', 2); if (!alone) clock(p, cx + 1, 25, 7, 9.4);
  if (shot) { const box = { ...s, h: s.h + 17 }; casing(p, box, { handle: s.y > 24 }); p.box(s.x, s.y + s.h, s.w, 2, 'case', 3); p.box(s.x, s.y + s.h + 2, s.w, 15, 'ink', 0.8); p.lamp(s.x, s.y, s.w, s.h + 17); }
  // 長いす
  const by = Math.round(h - (alone ? 6 : 13)), x0 = s.x - 10, wide = s.w + 20; p.box(x0, by - 4, wide, 4, 'red', 3.4); p.box(x0, by - 4, wide, 1, 'red', 5); p.box(x0, by, wide, 2, 'steel', 4); for (let i = 0; i <= 4; i++) p.box(x0 + 6 + i * (wide - 14) / 4, by + 2, 2, 8, 'steel', 3); p.box(x0, by - 24, wide, 12, 'red', 2.4); p.box(x0, by - 24, wide, 1, 'red', 4); for (let i = 1; i < 5; i++) p.box(x0 + i * wide / 5, by - 24, 1, 24, 'red', 1);
  p.light(s.x + s.w * 0.5, s.y + s.h * 0.6, s.w * 0.95, h * 0.8, 1.5, [0.05, 0.14, 0.24]); p.light(cx, cy, 24, 24, 0.8, [0.4, 0, 0.1]);
  return { back: p.paint({ floor, shine: 0.45 }), front: null, spots: { bench: [s.x + s.w / 10, by - 2], bell: [cx, cy - 1], strip: [s.x, s.y + s.h + 9.5] } };
}

/** 分析：放射線の部屋。大きな灯箱に、いま見ている 1 枚。下の長い灯箱に、ほかの記事の写真が、2 段に掛かっている */
export function films(w: number, h: number, { view, rack }: Signs, alone: boolean): Room {
  const p = plate(w, h), floor = Math.round(h * 0.86), v = snap(view ?? { x: 12, y: 20, w: w - 24, h: (w - 24) / 3.1 });
  p.box(0, 0, w, floor, 'ink', 4.4); for (let i = 0; i < w; i += 40) p.box(i, 0, 1, floor, 'ink', 3); p.box(0, floor - 5, w, 5, 'case', 1.6); p.box(0, floor - 5, w, 1, 'case', 3); floorboards(p, floor, w * 0.6, 1.6);
  const light = (b: Box) => { p.card(b.x - 8, b.y - 8, b.w + 16, b.h + 16, 4, 'ink', 0.4); p.card(b.x - 7, b.y - 7, b.w + 14, b.h + 14, 3, 'steel', 3.6); p.box(b.x - 4, b.y - 7, b.w + 8, 1, 'steel', 6); p.box(b.x - 3, b.y - 3, b.w + 6, b.h + 6, 'ink', 1); };
  light(v); p.lit(v.x - 2, v.y - 2, v.w + 4, v.h + 4, 'day', 6.4); if (rack) { const r = snap(rack); light(r); p.lit(r.x - 2, r.y - 2, r.w + 4, r.h + 4, 'day', 6); for (const y of [r.y + r.h / 2 - 1]) p.lit(r.x - 2, y, r.w + 4, 2, 'steel', 4); }
  if (!alone) { // 左の下：書類の棚と、骨の模型
    const x = 16, y = floor + 10; p.slab(x, y - 34, 62, 34, 'steel', 2.6); for (let i = 0; i < 3; i++) { p.slab(x + 3, y - 31 + i * 11, 56, 9, 'steel', 3.2); p.box(x + 26, y - 28 + i * 11, 10, 2, 'steel', 5.4); } for (let i = 0; i < 9; i++) p.box(x + 5 + i * 4, y - 46 + dice(i, 3) * 3, 3, 12, dice(i, 4) > 0.5 ? 'rose' : 'gold', 2 + dice(i, 5)); }
  const dx = alone ? 26 : Math.max(98, v.x - 26); p.light(v.x + v.w / 2, v.y + v.h, v.w * 0.8, h * 0.66, 1.9, [0.03, 0.22, 0.34]); if (rack) p.light(rack.x + rack.w / 2, rack.y + rack.h + 10, rack.w * 0.7, 40, 1.5, [0.03, 0.2, 0.3]); p.light(dx, floor - 30, 50, 60, 0.9);
  return { back: p.paint({ floor, shine: 0.6 }), front: null, spots: { doctor: [dx, h - 5], bug: rack ? [rack.x + rack.w - 8, rack.y + rack.h - 6] : [v.x + v.w - 8, v.y + v.h - 4] } };
}

/** 連絡：病院の 1 階の、夜どおし開いている喫茶。桃色の灯りの看板と、湯気の立つ機械。カウンターに、眠れない客が 1 羽 */
export function cafe(w: number, h: number, alone: boolean): Room {
  const p = plate(w, h), floor = Math.round(h * 0.84), x0 = alone ? 4 : Math.round(w * 0.47), top = Math.round(floor - 40), wide = w - x0;
  p.box(0, 0, w, floor, 'brick', 1.5); for (let y = 0, r = 0; y < floor; y += 7, r++) for (let x = (r % 2) * -9; x < w; x += 18) { p.box(x, y, 17, 6, 'brick', 1.72 + (dice(x + r * 37, 2) - 0.5) * 0.5); p.box(x, y, 17, 1, 'brick', 2.2); } p.box(0, floor - 6, w, 6, 'wood', 1.8); p.box(0, floor - 6, w, 1, 'wood', 3.4); floorboards(p, floor, w * 0.6, 2);
  // 棚：カップと、びんと、豆の袋
  for (let s = 0; s < 2; s++) { const y = top - 58 + s * 27; p.slab(x0 + 14, y, wide - 40, 3, 'wood', 4); p.box(x0 + 14, y + 3, wide - 40, 2, 'ink', 1); for (let i = 0, x = x0 + 18; x < w - 34; i++) { const k = dice(i, 60 + s); if (k < 0.45) { p.box(x, y - 6, 7, 6, 'cloth', 5.4); p.box(x, y - 6, 7, 1, 'cloth', 7); p.box(x + 7, y - 5, 2, 3, 'cloth', 4); x += 12; } else if (k < 0.75) { const m = k < 0.6 ? 'mint' : 'gold'; p.box(x, y - 11, 6, 11, m, 3.4); p.box(x + 2, y - 14, 2, 3, m, 4.4); p.box(x + 1, y - 10, 1, 8, m, 5.6); p.box(x, y - 7, 6, 4, 'cloth', 5.4); x += 9; } else { p.poly([[x, y - 11], [x + 9, y - 11], [x + 10, y], [x - 1, y]], 'wood', 4.4, 1); p.box(x, y - 12, 9, 2, 'wood', 3); p.oval(x + 4.5, y - 5, 2.4, 2.4, 'cloth', 6); x += 14; } } }
  // カウンターと、機械
  p.box(x0, top, wide, floor - top + 4, 'wood', 2.8); for (let x = x0; x < w; x += 13) p.box(x, top, 1, floor - top + 4, 'wood', 1.8); p.slab(x0 - 5, top - 4, wide + 6, 6, 'wood', 5.4); p.box(x0 - 5, top + 2, wide + 6, 2, 'ink', 1); p.box(x0, floor + 1, wide, 3, 'ink', 1.4);
  const mx = alone ? w - 40 : w - 62, my = top - 4; p.card(mx - 17, my - 30, 36, 30, 3, 'steel', 4.4); p.box(mx - 15, my - 30, 32, 1, 'steel', 6.6); p.box(mx - 13, my - 25, 28, 6, 'red', 4); p.box(mx - 13, my - 25, 28, 1, 'red', 5.6); p.box(mx - 11, my - 14, 24, 11, 'ink', 1); p.box(mx - 7, my - 14, 4, 4, 'steel', 5); p.box(mx + 5, my - 14, 4, 4, 'steel', 5); p.box(mx - 8, my - 6, 6, 4, 'cloth', 6); p.box(mx - 15, my - 3, 32, 3, 'steel', 3); for (let i = 0; i < 4; i++) p.lit(mx - 11 + i * 4, my - 17, 2, 2, i % 2 ? 'gold' : 'mint', 6);
  // 客の側：足の高いいす
  const sx = alone ? w * 0.34 : x0 + 46, sy = top + 13; p.card(sx - 11, sy, 22, 4, 2, 'red', 4.6); p.box(sx - 9, sy, 18, 1, 'red', 6.2); p.box(sx - 1, sy + 4, 3, h - sy - 12, 'steel', 4.6); p.box(sx - 9, h - 8, 19, 2, 'steel', 4); p.oval(sx, h - 5, 10, 2.6, 'steel', 3.4);
  // 灯り
  const lamps = alone ? [w * 0.3, w * 0.74] : [x0 + 30, x0 + wide * 0.44, x0 + wide * 0.76]; for (const x of lamps) { p.box(x, 0, 1, 16, 'ink', 2); p.poly([[x - 3, 14], [x + 4, 14], [x + 10, 23], [x - 9, 23]], 'red', 4, 1); p.lit(x - 6, 23, 13, 2, 'gold', 7); p.cone(x + 0.5, 25, 7, 0.36, top - 14, 2, [0.62, 0.34, 0.06]); } p.light(x0 + wide * 0.45, top + 4, wide * 0.7, 26, 1.4, [0.5, 0.24, 0.02]);
  return { back: p.paint({ floor: floor + 4, shine: 0.45 }), front: null, spots: { stool: [sx, sy + 3], cup: [sx + 21, top - 5], keeper: [mx - 42, top + 13], steam: [mx - 5, my - 8], sign: [alone ? w * 0.5 : x0 + wide * 0.26, alone ? 15 : 50], bar: [x0, top - 4] } };
}
