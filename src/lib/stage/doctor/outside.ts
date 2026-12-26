import { clock, floorboards, heart, town, type Box } from './kit';
import { dice, plate, type Mat } from './plate';

/** 外の景色の中の、決まった場所（ドットの座標） */
export interface Outside { night: HTMLCanvasElement; dawn: HTMLCanvasElement; /** 建物の窓。0 から順に、紹介・作品・分析・連絡の部屋 */ rooms: Box[]; /** ほかの窓（拍に合わせて、灯りがついたり消えたりする） */ panes: Box[]; floor: number; roof: [number, number] }

/**
 * 夜の病院の外。大きな月、遠くの街、窓の灯った病棟、玄関、ぬれた道。
 * 章のあいだで窓が踊るときの背景も、終わりの夜明けも、この 1 枚から作る（day で、空と明かりだけを変える）
 */
export function outside(w: number, h: number, tall = false): Outside {
  const floor = Math.round(h * 0.80), [bx, bw, by] = tall ? [Math.round(w * 0.40), Math.round(w * 0.56), Math.round(h * 0.20)] : [Math.round(w * 0.63), Math.min(136, Math.round(w * 0.33)), Math.round(h * 0.07 + 38)], rooms: Box[] = [], panes: Box[] = [];
  const draw = (day: boolean) => {
    const p = plate(w, h), wall: Mat = day ? 'case' : 'brick', lift = day ? 2 : 0, moon: [number, number, number] = [bx - w * 0.02, h * 0.25, h * 0.155]; rooms.length = panes.length = 0;
    town(p, { x: 0, y: 0, w, h: floor }, 11, day);
    if (!day) { p.oval(...([moon[0], moon[1], moon[2], moon[2]] as const), 'rose', 6.2, 0.9); for (const [a, b, r] of [[-0.4, -0.2, 0.2], [0.1, 0.35, 0.26], [-0.1, -0.55, 0.13], [-0.55, 0.3, 0.12]]) p.oval(moon[0] + a * moon[2], moon[1] + b * moon[2], r * moon[2], r * moon[2] * 0.86, 'rose', 5.2, -0.8); }
    // 雲：平たい底に、丸いこぶ
    for (let i = 0; i < 9; i++) { const x = dice(i, 40) * w * 1.1 - 20, y = h * (0.30 + 0.30 * dice(i, 41)), s = 10 + dice(i, 42) * 18; p.clip(0, 0, w, Math.round(y)); for (let k = 0; k < 5; k++) p.oval(x + (k - 2) * s * 0.55, y, s * (0.42 - Math.abs(k - 2) * 0.07), s * (0.34 - Math.abs(k - 2) * 0.10), day ? 'dawn' : 'sky', day ? 6.6 : 3.4 + (y / h) * 4, 1.4); p.clip(); }
    // 手前の並木
    for (let i = 0; i < (bx + 10) / 17; i++) { const x = i * 17 + dice(i, 7) * 8 - 4, r = 9 + dice(i, 8) * 7; p.box(x - 1, floor - r, 3, r, 'wood', 1 + lift * 0.6); p.oval(x, floor - r - 4, r, r * 0.9, 'leaf', 1.5 + lift, 1.6); p.oval(x - r * 0.4, floor - r * 0.7 - 2, r * 0.7, r * 0.6, 'leaf', 1.2 + lift, 1.2); }
    // 病棟
    const bh = floor - by, wing = Math.round(bw * 0.24); p.box(bx - wing, by + bh * 0.36, wing + 2, bh * 0.64, wall, 2.2 + lift * 0.7); p.box(bx - wing - 2, by + bh * 0.36 - 3, wing + 3, 4, wall, 4 + lift * 0.6); p.box(bx, by, bw, bh, wall, 2.9 + lift * 0.7); p.box(bx, by, 5, bh, wall, 3.9 + lift * 0.6); p.box(bx + bw - 9, by, 9, bh, wall, 1.8 + lift * 0.6); p.box(bx - 3, by - 4, bw + 6, 5, wall, 4.6 + lift * 0.5); p.box(bx - 3, by, bw + 6, 1, wall, 1.4);
    const cols = Math.max(4, Math.floor((bw - 22) / 21)), rows = Math.max(3, Math.floor((bh - 42) / 21)), gap = (bw - 14 - cols * 14) / cols;
    const glass = (x: number, y: number, k: number) => { p.box(x - 1, y - 1, 16, 14, wall, 1.2); const on = k > 0.40; if (day) { p.box(x, y, 14, 12, 'dawn', 5 + (k > 0.7 ? 1.4 : 0)); } else p.lit(x, y, 14, 12, on ? (k > 0.82 ? 'mint' : 'gold') : 'sky', on ? 4.6 + k : 1.4); if (on && !day) { p.lit(x, y, 14, 3, k > 0.82 ? 'mint' : 'gold', 3.6); if (k > 0.62 && k < 0.74) { p.lit(x + 4, y + 6, 6, 6, 'ink', 2); p.lit(x + 4, y + 2, 2, 5, 'ink', 2); p.lit(x + 8, y + 2, 2, 5, 'ink', 2); } } p.box(x + 6, y, 1, 12, wall, 2 + lift); p.box(x - 2, y + 12, 18, 2, wall, 4.4 + lift * 0.6); };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const [x, y] = [Math.round(bx + 8 + c * (14 + gap)), by + 14 + r * 21], home = r === 1 && c === 1 ? 0 : r === 2 && c === cols - 2 ? 1 : r === 1 && c === cols - 1 ? 2 : r === 3 && c === 1 ? 3 : -1; if (home >= 0) rooms[home] = { x, y, w: 14, h: 12 }; else panes.push({ x, y, w: 14, h: 12 }); glass(x, y, home >= 0 ? 0.55 : dice(r * 9 + c, 21)); }
    for (let r = 0; r < Math.floor(bh * 0.5 / 20); r++) glass(bx - wing + Math.round((wing - 14) / 2), by + Math.round(bh * 0.36) + 10 + r * 20, dice(r, 77)); for (let i = 0; i < 4; i++) rooms[i] ??= { x: bx + 20 + i * 20, y: by + 40, w: 14, h: 12 };
    // 屋上：ハートの看板・水のタンク・草
    const sx = bx + bw * 0.34; p.box(sx - 9, by - 12, 2, 9, 'steel', 2 + lift); p.box(sx + 7, by - 12, 2, 9, 'steel', 2 + lift); p.oval(sx, by - 21, 14, 14, 'steel', 2.4 + lift); if (day) p.oval(sx, by - 21, 12, 12, 'cloth', 7); else for (let i = 0; i < 1; i++) { p.oval(sx, by - 21, 12, 12, 'cloth', 6.8); } heart(p, sx, by - 21, 6.6, 'red', 4.8); p.box(sx - 7, by - 21, 4, 1, 'cloth', 7); p.dot(sx - 3, by - 22, 'cloth', 7); p.dot(sx - 2, by - 24, 'cloth', 7); p.dot(sx - 1, by - 20, 'cloth', 7); p.dot(sx, by - 18, 'cloth', 7); p.dot(sx + 1, by - 21, 'cloth', 7); p.box(sx + 2, by - 21, 5, 1, 'cloth', 7);
    p.box(bx + bw * 0.70, by - 17, 20, 14, 'steel', 2.6 + lift); p.box(bx + bw * 0.70, by - 17, 20, 1, 'steel', 4.4 + lift); p.oval(bx + bw * 0.70 + 10, by - 17, 10, 4, 'steel', 3.4 + lift, 1); for (let i = 0; i < 6; i++) p.oval(bx + bw * 0.52 + i * 4, by - 5, 3.4, 3 + dice(i, 5) * 3, 'leaf', 2 + lift, 1);
    // 玄関：ひさしと、灯りのもれる扉
    const ex = Math.round(bx + bw * 0.5), ey = floor - 25; p.box(ex - 25, ey - 1, 50, 26, wall, 1.6 + lift); if (day) p.box(ex - 21, ey + 4, 42, 21, 'day', 5); else p.lit(ex - 21, ey + 4, 42, 21, 'gold', 5.8); if (!day) { p.lit(ex - 21, ey + 4, 42, 4, 'gold', 6.8); p.lit(ex - 14, ey + 15, 6, 10, 'wood', 3); p.lit(ex + 8, ey + 17, 8, 8, 'leaf', 3); } for (const x of [-21, -1, 19]) p.box(ex + x, ey + 4, 2, 21, 'steel', 3 + lift); p.slab(ex - 30, ey - 6, 60, 7, 'case', 4.4 + lift * 0.4); p.box(ex - 30, ey + 1, 60, 1, 'ink', 1); clock(p, ex, ey - 16, 6, 3);
    // 道と、街灯
    floorboards(p, floor, w * 0.42, 2.2 + lift); p.box(0, floor, w, 4, 'steel', 3 + lift); p.box(0, floor, w, 1, 'steel', 5 + lift * 0.7); p.box(0, floor + 4, w, 1, 'ink', 1);
    for (const x of tall ? [w * 0.16] : [w * 0.10, w * 0.52]) { p.box(x, floor - 58, 2, 60, 'steel', 2.4 + lift); p.box(x - 3, floor - 2, 8, 4, 'steel', 2 + lift); p.seg(x + 1, floor - 58, x + 13, floor - 61, 1, 'steel', 2.6 + lift); p.slab(x + 9, floor - 62, 12, 4, 'steel', 3.4 + lift); if (!day) { p.lit(x + 11, floor - 58, 8, 1, 'gold', 7); p.cone(x + 15, floor - 57, 4, 0.34, 70, 1.5, [0.42, 0.26, 0.05]); p.light(x + 15, floor + 8, 34, 9, 1.6, [0.4, 0.22, 0.05]); } }
    if (!day) { p.light(moon[0], moon[1], moon[2] * 2.3, moon[2] * 2.3, 1.1, [0.30, 0.06, 0.22]); p.light(ex, floor + 6, 48, 26, 2.6, [0.55, 0.32, 0.05]); p.light(sx, by - 18, 46, 40, 1.6, [0.3, 0.12, 0.16]); } else { p.beam(-w * 0.1, 0, w * 0.5, h, w * 0.4, 0.7, [0.34, 0.16, 0]); p.light(w * 0.2, floor, w * 0.7, h * 0.3, 1, [0.4, 0.2, 0]); }
    return p.paint({ floor: floor + 5, shine: day ? 0.42 : 0.62 });
  };
  return { night: draw(false), dawn: draw(true), rooms, panes, floor, roof: [bx + bw * 0.34, by] };
}
