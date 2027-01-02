import { Group, Mesh } from 'three';
import { clamp, ramp } from '../maths';
import { gate, type Gate, type Point, spread } from './gate';
import { type Kind, looks, THICK, WAYS } from './kinds';
import { den, type Den, stuff, wear } from './look';
import { HOLE, SHOT, WALLS } from './plan';
import { FLY, rect, type Shard, slabs, STAYS } from './shards';
import type { Skins } from './surfaces';

/** 破れる壁 1 枚。want を true にすると破れ、false にすると、逆回しで、もとに戻る */
export function breakable(room: Den, { layers, long, trace, back }: Kind, z: number, skins: Skins, sharp: number, frame: { centre: Point; size: Point } = { centre: [0, HOLE.y], size: [3.9, 2.8] }) {
  const own = { burst: { value: -1 } }, mesh = new Group(), light = gate(sharp, frame.centre, frame.size), shards = layers.flatMap(one => one.shards), dark = shards.filter(one => one.blocks).map(one => one.poly), far = den(room.mask.value);
  const loose = shards.filter(one => (back ? one.lift : one.at < STAYS && (one.opens ?? !one.lift))).map(one => ({ poly: one.poly, at: one.at, area: spread(one.poly) }));
  // 奥へ飛んでいくかけらは、別に描く。落ちた先は、となりの部屋なので、そこの光を着せる（もとの部屋の光のままだと、床で、黒い板に見える）
  const gone = (one: Shard) => one.at < STAYS && (one.go?.[2] ?? 0) < 0;
  const wears = layers.map(layer => {
    const more = looks(layer, skins), look = (light: Den) => stuff(light, { dirt: 0.07, ...more, before: FLY.before, sway: FLY.sway, uniforms: { ...more.uniforms, ...own } }), near = look(room);
    for (const [part, wear] of [[layer.shards.filter(one => !gone(one)), near], [layer.shards.filter(gone), look(far)]] as const) { if (!part.length) continue; const one = new Mesh(slabs(part, z, THICK), wear); one.frustumCulled = false; mesh.add(one); } return near;
  });
  let [burst, seen, shot, open, over]: [number, number, number, boolean, ((to: Gate) => number) | null] = [-1, -9, -1, false, null];
  return {
    mesh, gate: light, /** 1 枚目の層の材料 */ look: wears[0], z, get burst() { return burst; }, get open() { return open; },
    /** 光の面へ、いつも描き足すもの（絵の影・外を通る人）。ふさいだ広さを返す */ overlay(draw: ((to: Gate) => number) | null) { over = draw; },
    /** next は、壁の向こうの部屋の光。飛び散ってから、着せ替える（はじまりの瞬間は、もとの壁とつながって見えるように） */ dress(next: Den) { wear(far, burst > 0.25 ? next : room); },
    want(next: boolean, now = false) { open = next; if (now) { burst = next ? 9 : -1; seen = -9; } },
    /** key が変わると、光の面を描き直す（絵が倒れていく間など） */
    tick(dt: number, key = 0) {
      if (open) burst = burst < 0 ? 0 : Math.min(9, burst + dt); else if (burst >= 0) { burst = Math.min(burst, long + 0.7) - dt * 2.4; if (burst < 0) burst = -1; } own.burst.value = burst;
      if (Math.min(burst, long + 0.2) === seen && key === shot) return; seen = Math.min(burst, long + 0.2); shot = key; let sum = 0; light.begin(); if (back) { light.fill(back, 1); sum = spread(back); }
      if (!back) for (const { poly, at } of loose) if (burst > at) light.fill(poly, 1);
      for (const { poly, at, area } of loose) { const gone = clamp((burst - at) / 0.14); sum += back ? area * (gone - 1) * 0.9 : area * gone; if ((back || burst > at) && gone < 1) light.fill(poly, 0, 1 - gone); }
      if (burst > 0) for (const poly of dark) light.fill(poly, 0); trace?.(light, burst); if (over) sum -= over(light); light.end(sum);
    },
  };
}
export type Wall = ReturnType<typeof breakable>;
/** 作品の壁。rooms は、それぞれの壁の、手前の部屋 */
export const barriers = (rooms: Den[], skins: Skins, sharp: number) => rooms.map((room, i) => breakable(room, WAYS[i % WAYS.length](), WALLS[i + 1], skins, sharp));
/** 絵がふさいでいる分。down は、うしろへ倒れた割合（0〜1） */
export const shade = (down: () => number) => (to: Gate) => { const high = SHOT.high * Math.cos(ramp(0, 1, down()) * Math.PI / 2); to.fill(rect([-SHOT.wide / 2, HOLE.y - SHOT.high / 2, SHOT.wide / 2, HOLE.y - SHOT.high / 2 + high]), 0); return SHOT.wide * high * 0.96; };
