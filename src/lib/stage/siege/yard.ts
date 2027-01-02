import { BoxGeometry, CylinderGeometry, Group, Mesh, type Object3D } from 'three';
import { dice } from '../maths';
import { bit, fuse, slab, solid } from '../parts';
import { gate, type Point } from './gate';
import { looks } from './kinds';
import { type Den, stuff } from './look';
import { BRICK, masonry } from './masonry';
import { FRONT, SASH, SLAB } from './plan';
import { sash } from './sash';
import { FLY, fray, type Shard, slabs, STAYS } from './shards';
import { side } from './shell';
import { outlook, shine } from './sky';
import type { Skins } from './surfaces';

const OUT = FRONT - 0.17, WIDE = 11, TOP = 8.6, L = SLAB.wide / 2, R = SLAB.high, STONE = '#c4bba9', f = (v: number) => v.toFixed(3);
/** 外の壁の汚れ：窓台の下と、まぐさの両端の雨だれ・地面ぎわの湿り・うっすら浮いた白い塩・大きな色むら */
const WORN = `{ vec2 w = vSpot.xy; float broad = n3(vec3(w * 0.22, 9.0)), run = n3(vec3(w.x * 9.0, w.y * 0.5, 3.0)), a = ${f(SASH.y - SASH.high / 2 - 0.09)} - w.y, b = ${f(R)} - w.y;
  float under = smoothstep(0.0, 0.04, a) * exp(-max(0.0, a) * 1.3) * smoothstep(${f(SASH.wide / 2 + 0.20)}, ${f(SASH.wide / 2 + 0.10)}, abs(w.x - ${f(SASH.x)})), ends = smoothstep(0.0, 0.05, b) * exp(-max(0.0, b) * 1.1) * smoothstep(0.20, 0.03, abs(abs(w.x) - ${f(L + 0.22)}));
  base *= (0.80 + 0.40 * broad) * (1.0 - 0.55 * max(under, ends) * smoothstep(0.30, 0.62, run)); base *= mix(vec3(0.58, 0.62, 0.55), vec3(1.0), smoothstep(0.0, 0.7, w.y + 0.35 * (broad - 0.5))); base = mix(base, vec3(0.34, 0.325, 0.30), 0.32 * smoothstep(0.60, 0.74, n3(vec3(w * 0.55, 21.0))) * (0.4 + 0.6 * g)); }`;
/** 抜けた壁の、左右の縁に残ったれんが。段ごとに、半分ずつずれて、開口の中へ突き出す。外から見て左の、4 段分は、ぐらついていて、たたくと落ちる */
function ends(): Shard[] {
  const { long, high } = BRICK, loose = [22, 23, 24, 25], all: Shard[] = [], k = (n: number) => { const v = Math.round(255 * (0.72 + 0.28 * dice(n, 6, 3))); return `rgb(${v}, ${v}, ${v})`; };
  for (const s of [1, -1]) for (let j = 0; j < Math.floor(R / high); j++) {
    const odd = j % 2, tip = odd ? L - 9.5 * long : L - 10 * long, n = j + (s > 0 ? 0 : 60), falls = s > 0 && loose.includes(j), luck = dice(n, 1, 3); if (!falls && luck < (odd ? 0.42 : 0.24)) continue;
    const far = falls || luck > 0.72 ? tip : tip * (0.35 + 0.5 * dice(n, 2, 3)), [y0, y1] = [j * high, (j + 1) * high], jag = far === tip ? [[L - tip, y0], [L - tip, y1]] as Point[] : fray([L - far, y0], [L - far + 0.02 * (dice(n, 3, 3) - 0.5), y1], n, 3, 1.3), poly: Point[] = [[L + 0.01, y1], ...[...jag].reverse(), [L + 0.01, y0]], more: Partial<Shard> = { tint: k(n), gloss: 0.12, rough: true };
    all.push({ poly: s > 0 ? poly : poly.map(([x, y]): Point => [-x, y]).reverse(), at: falls ? 0.04 * (j - 22) : STAYS, ...more, ...(falls ? { go: [-0.35 - 0.3 * dice(j, 1), 0.2, -0.5 - 0.5 * dice(j, 2)], spin: [(dice(j, 3) - 0.5) * 3, -Math.PI / 2] } : {}) });
  }
  return all;
}
/** 屋外：れんがの外の壁と、2 階の窓、石の敷かれた庭、向かいの家並み、空。夕方（連絡先）と、朝（お礼）で、色が変わる */
export function yard(room: Den, skins: Skins, sharp: number) {
  const { x, y, wide, high } = SASH, [wx, ww, wy, wh] = [x - wide / 2, x + wide / 2, y - high / 2, y + high / 2], look = stuff(room, { dirt: 0.25 }), box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d), brick = masonry(skins.brick, WORN);
  const bricks = solid(fuse([...[[-WIDE, -L, 0, R], [L, WIDE, 0, R], [-WIDE, WIDE, R, wy], [-WIDE, wx, wy, wh], [ww, WIDE, wy, wh], [-WIDE, WIDE, wh, TOP]].map(([x0, x1, y0, y1]) => side.away(x0, x1, y0, y1, OUT)), side.right(L, OUT, OUT + 0.19, 0, R), side.left(-L, OUT, OUT + 0.19, 0, R)]), stuff(room, { ...brick, dirt: 0.06 }));
  // 石：まぐさ・窓の上・窓台。雨の当たる下の縁が、黒ずんでいる
  const stone = solid(fuse([bit(slab(L * 2 + 0.5, 0.25, 0.24, 0.012), STONE, { at: [0, R + 0.125, OUT + 0.04] }, 0.14), bit(slab(wide + 0.36, 0.075, 0.27, 0.012), STONE, { at: [x, wy - 0.045, OUT - 0.055], turn: [0.07, 0, 0] }, 0.16), bit(slab(wide + 0.28, 0.21, 0.13, 0.010), STONE, { at: [x, wh + 0.105, OUT - 0.01] }, 0.14)]), stuff(room, { skin: skins.concrete, size: 1.3, bump: 0.9, dirt: 0.10, /* 雨だれは、まばらに、太さもまちまちに（そろえると、木目に見える） */ paint: '{ float run = 0.62 * n3(vec3(vSpot.x * 2.6, 3.0, 5.0)) + 0.38 * n3(vec3(vSpot.x * 15.0, vSpot.y * 1.2, 8.0)); base *= (0.84 + 0.32 * n3(vSpot * 1.3)) * (1.0 - 0.34 * smoothstep(0.52, 0.70, run)); }' }));
  const metal = solid(fuse([bit(box(WIDE * 2, 0.16, 0.62), '#2c363f', { at: [0, TOP + 0.05, OUT - 0.26] }, 0.4), bit(new CylinderGeometry(0.07, 0.07, WIDE * 2, 12).rotateZ(Math.PI / 2), '#3c4852', { at: [0, TOP - 0.03, OUT - 0.56] }, 0.5, 0.5), bit(new CylinderGeometry(0.055, 0.055, TOP, 12), '#3c4852', { at: [6.1, TOP / 2, OUT - 0.09] }, 0.5, 0.5), ...[1.2, 3.6, 6].map(h => bit(box(0.16, 0.05, 0.10), '#4c5862', { at: [6.1, h, OUT - 0.05] }, 0.5, 0.5))]), look), window = sash(room, OUT);
  // 庭の敷石：1 枚ごとに色が違い、すきまは暗い
  const ground = solid(side.floor(-45, 45, -110, OUT, 0, '#9aa0a2', 0.34), stuff(room, { skin: skins.cement, size: 3.4, bump: 0.6, dirt: 0.10, paint: '{ vec2 q = vSpot.xz / 0.62, f7 = abs(fract(q) - 0.5); vec3 r = h3(floor(q) + 3.0); float px = max(fwidth(q.x), fwidth(q.y)), gap = smoothstep(0.484 - px, 0.490, max(f7.x, f7.y)) * (1.0 - smoothstep(0.03, 0.25, px)); base *= (0.74 + 0.44 * r.x) * mix(vec3(0.97, 1.0, 1.03), vec3(1.06, 1.0, 0.92), r.y) * (1.0 - 0.62 * gap); gloss *= 1.0 - 0.7 * gap; }' }));
  const own = { burst: { value: -1 } }, more = looks({ shards: [], skin: 'brick', size: 1, bump: 1, core: '#94513c', tint: '#ffffff', bricks: true }, skins), edge = new Mesh(slabs(ends(), OUT + 0.08, 0.13), stuff(room, { ...more, dirt: 0.07, before: FLY.before, sway: FLY.sway, uniforms: { ...more.uniforms, ...own } })); edge.layers.enable(1); edge.frustumCulled = false;
  const all = new Group(); all.add(bricks, stone, metal, window.wood, window.glass, ground, edge, outlook());
  // 夕日は、壁の片側（外から見て左）だけに当たる。境目は、斜め
  const dusk = gate(sharp, [0, 4.5], [16, 11]); dusk.begin(); dusk.fill([[-1.5, -1], [8, -1], [8, 10], [1.85, 10]], 1); dusk.end(16 * 11 * 0.5);
  return { all: all as Object3D, dusk, own, at: OUT, /** 夕方（0）から、朝（1）へ。on は、窓の明かり */ draw(morning: number, on: number, veil: number) { shine(morning, veil); window.on.value = on; } };
}
