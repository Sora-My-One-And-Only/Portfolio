import { BoxGeometry, type Color, CylinderGeometry, Group, Mesh, PlaneGeometry, Vector3 } from 'three';
import { bit, fuse, solid, taper } from '../parts';
import { gate } from './gate';
import { coat, type Den, plain, stuff } from './look';
import { FEED, FRONT, HALF, HIGH, SLAB } from './plan';
import { rect } from './shards';
import { side } from './shell';
import type { Shot } from './shots';
import type { Skins } from './surfaces';

/** 部屋の壁（rooms.ts）と同じ、上と下の塗り分け */
const [UP, LOW] = ['#93a0a8', '#5b6c76'], { cols: COLS, foot: FOOT } = FEED, WIDE = (FEED.wide - FEED.gap * (COLS - 1)) / COLS;
/** 小さな画面の真ん中（壁の下の端を原点にした、x と y） */
export const cell = (i: number): [number, number] => [-FEED.wide / 2 + (i % COLS + 0.5) * WIDE + (i % COLS) * FEED.gap, FEED.top - FEED.big - FEED.gap - FEED.small / 2 - Math.floor(i / COLS) * (FEED.small + FEED.gap)];

/** 画面の並ぶ壁：大きな 1 枚と、小さな画面が、記事の数だけ。先へ進むと、壁ごと外へ倒れて、はね橋になる */
export function monitors(room: Den, skins: Skins, feeds: Shot[], sharp: number) {
  const all = new Group(), look = stuff(room, { dirt: 0.16 }), wall = stuff(room, { skin: skins.plaster, size: 1.93, bump: 0.5, dirt: 0.08, paint: coat(UP, LOW) }), light = gate(sharp, [0, 1.5], [5.6, 3.4]), [w, h] = [SLAB.wide, SLAB.high];
  const bezel = (x: number, y: number, wide: number, high: number) => bit(new BoxGeometry(wide + 0.05, high + 0.05, 0.07), '#0f151b', { at: [x, y, 0.045] }, 0.5), wire = (from: [number, number], to: [number, number], sag: number) => bit(taper([[from[0], from[1], 0.05], [from[0] + 0.02, from[1] - sag * 0.6, 0.09], [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - sag, 0.10], [to[0] - 0.02, to[1] - sag * 0.6, 0.09], [to[0], to[1], 0.05]], () => 0.010, 22, 6), '#0b0f13', {}, 0.3);
  all.add(solid(bit(new BoxGeometry(w, h, 0.18), UP, { at: [0, h / 2, -0.07] }), wall), solid(fuse([bezel(0, FEED.top - FEED.big / 2, FEED.wide, FEED.big), ...feeds.map((_, i) => bezel(...cell(i), WIDE, FEED.small)), wire([-1.80, FOOT + 0.21], [-2.18, 0.16], 0.10), wire([-0.9, FOOT + 0.07], [0.1, FOOT + 0.05], 0.16), wire([0.4, FOOT + 0.05], [1.5, FOOT + 0.07], 0.21), bit(new BoxGeometry(0.30, 0.20, 0.10), '#2a343d', { at: [-2.14, 0.20, 0.06] }, 0.4), ...[0, 1, 2].map(i => bit(new CylinderGeometry(0.008, 0.008, 0.02, 8).rotateX(Math.PI / 2), ['#ff7a2a', '#8fd06a', '#8fd06a'][i], { at: [-2.21 + i * 0.05, 0.24, 0.115] }, 0.2)), ...[-1, 1].map(s => bit(new BoxGeometry(0.09, h, 0.05), '#4a5660', { at: [s * (w / 2 - 0.06), h / 2, 0.035] }, 0.5, 0.6))]), look));
  // 大きな画面：次の映像が、斜めの線で切り替わる
  const own = { a: { value: feeds[0].map }, b: { value: feeds[0].map }, turn: { value: 1 }, way: { value: 1 } }, big = new Mesh(new PlaneGeometry(FEED.wide, FEED.big).translate(0, FEED.top - FEED.big / 2, 0.083), plain(own, 'uniform sampler2D a, b; uniform float turn, way;', `float u = way > 0.0 ? vUv.x : 1.0 - vUv.x, s = u + (vUv.y - 0.5) * 0.16, e = mix(1.16, -0.16, turn), k = smoothstep(e - 0.003, e + 0.003, s); c = mix(texture2D(a, vUv + vec2(way * 0.05 * turn, 0.0)).rgb, texture2D(b, vUv - vec2(way * 0.07 * (1.0 - turn), 0.0)).rgb, k); c += vec3(1.0, 0.36, 0.05) * smoothstep(0.012, 0.0, abs(s - e)) * step(turn, 0.999);`)); all.add(big);
  const minis = feeds.map((one, i) => { const [x, y] = cell(i), mine = { map: { value: one.map }, on: { value: 0.4 } }, mesh = new Mesh(new PlaneGeometry(WIDE, FEED.small).translate(x, y, 0.083), plain(mine, 'uniform sampler2D map; uniform float on;', 'c = texture2D(map, vUv).rgb * on;')); all.add(mesh); return mine; });
  // いま映している画面の、だいだい色の枠
  const rim = new Group(), [rw, rh] = [WIDE / 2 + 0.018, FEED.small / 2 + 0.018]; rim.add(new Mesh(fuse([[0, rh, rw * 2 + 0.022, 0.022], [0, -rh, rw * 2 + 0.022, 0.022], [-rw, 0, 0.022, rh * 2], [rw, 0, 0.022, rh * 2]].map(([x, y, a, b]) => new BoxGeometry(a, b, 0.012).translate(x, y, 0.092))), plain({}, '', 'c = vec3(0.93, 0.29, 0.035);'))); all.add(rim); all.position.set(0, 0, FRONT);
  const spot = new Vector3(...cell(0), 0), to = new Vector3(); let [shown, fall, was] = [0, 0, -1];
  // 倒れない所：左右と、上
  const [l, r] = [-w / 2, w / 2], rest = solid(fuse([side.near(-HALF, l, 0, HIGH, FRONT + 0.02, UP), side.near(r, HALF, 0, HIGH, FRONT + 0.02, UP), side.near(l, r, h, HIGH, FRONT + 0.02, UP)]), wall);
  return {
    all, rest, light, /** 映っている絵の、だいたいの色 */ get tone(): Color { return feeds[shown].tone; },
    /** down：外へ倒れた割合。start：どの記事から見せるか */
    draw(dt: number, now: number, hover: number, down: number, calm: boolean) {
      if (now !== shown) { const step = (now - shown + feeds.length * 1.5) % feeds.length - feeds.length / 2; own.way.value = step < 0 ? -1 : 1; own.a.value = feeds[shown].map; own.b.value = feeds[now].map; own.turn.value = calm ? 1 : 0; shown = now; } own.turn.value = Math.min(1, own.turn.value + dt * (own.turn.value < 0.5 ? 1.1 + 6 * own.turn.value : 1.0 + 6 * (1 - own.turn.value)));
      minis.forEach((one, i) => { const aim = i === now ? 1 : i === hover ? 0.95 : 0.46; one.on.value += (aim - one.on.value) * (1 - Math.exp(-dt * 9)); }); spot.lerp(to.set(...cell(now), 0), calm ? 1 : 1 - Math.exp(-dt * 13)); rim.position.copy(spot);
      fall = down; const a = fall * Math.PI / 2; all.rotation.x = -a; all.position.y = 0.17 * Math.sin(a); if (Math.abs(fall - was) < 0.002) return; was = fall; light.begin(); if (fall > 0) light.fill(rect([l, h * Math.cos(a), r, h]), 1); light.end(w * h * (1 - Math.cos(a)));
    },
    /** はじめに映す記事（作り直したときに、前に見ていたものから） */ start(i: number) { shown = i; own.a.value = own.b.value = feeds[i].map; spot.set(...cell(i), 0); },
  };
}
