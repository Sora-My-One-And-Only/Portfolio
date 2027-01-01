import { Group, Scene, Vector3, type Vector3Tuple } from 'three';
import { clamp, mix, ramp } from '../maths';
import { slab } from '../parts';
import { spotOf } from './cells';
import { city } from './city';
import { drawn, join, piece } from './ink';
import { blend, fit, type Kit, lens, only, type Paint, swelled, thump } from './kit';
import { player } from './props';
import { crowd, skull } from './robots';

/** 表紙：青い街へ飛び出してくる兔。下の 3 枚が、足・ピック・うなずくロボットで、1、2、3 と数える */
export async function coverRooms(k: Kit) {
  const { pg, air, toon, star, now, acts, calm } = k, sky = new Scene(), front = new Scene(), stalls = new Scene(), trio = new Scene(), [eye, near, low, side] = [lens(0.5, 200), lens(), lens(), lens()], town = await city(toon, k.small), bait = player(toon), at = new Vector3(), HANG: Vector3Tuple = [-0.80, 2.50, 0.10]; sky.add(town.all); front.add(bait.all); bait.all.position.set(...HANG); bait.all.scale.setScalar(0.88);
  const people = crowd(toon, Array.from({ length: k.small ? 7 : 11 }, (_, i) => [(i - (k.small ? 3 : 5)) * 0.66, i % 2 ? -0.25 : 0.1, 1.0 + 0.12 * ((i * 7) % 3 - 1)]), ['yellow', 'pink', 'cyan', 'green', 'orange'], 'ink'); stalls.add(people.all);
  const heads = ([['pink', 'cream', 2], ['yellow', 'red', 0], ['green', 'navy', 1]] as const).map(([body, trim, kind], i) => { const g = new Group(); g.add(drawn(join([...skull({ body, trim, kind }), piece(slab(0.46, 0.5, 0.30, 0.10), body, { at: [0, -0.56, 0.02] }, { bold: 1.1 }), piece(slab(0.12, 0.2, 0.12, 0.03), 'lead', { at: [0, -0.26, 0.02] }, { bold: 0.7 })]), toon)); g.position.set((i - 1) * 0.62, i === 1 ? 0.04 : -0.02, i === 1 ? 0.12 : -0.05); trio.add(g); return g; });
  const strum = (beat: number) => { const f = beat * 2 - Math.floor(beat * 2); return f < 0.16 ? f / 0.16 : 1 - (f - 0.16) / 0.84; };

  const paint: Record<string, Paint> = {
    city(p, f, leaf) {
      const { beat, time } = now, t = acts.at('player'), warm = t < 0 ? 0 : ramp(0.55, 1.6, t) * (1 - ramp(7.2, 8.4, t)), four = only(beat, 3, 3.4), seat = spotOf(leaf.places.get('hero'), leaf.scale, leaf.up), mob = spotOf(leaf.places.get('mob'), leaf.scale, leaf.up); town.move(beat, calm);
      pg.cut(p); pg.ground({ a: blend('#eafbff', '#fff6cf', warm), b: blend('#a4e5f6', '#ffbd63', warm), from: [0.5, 0.82], to: [0.5, -0.15] }, f, beat);
      k.dress({ line: 0.105, pitch: 0.40, mono: 1, mist: [16, 60] }); air.haze.value.set(mix(0.75, 1.0, warm), mix(0.933, 0.86, warm), mix(0.98, 0.62, warm)); air.heart.value.set(3.4, 4, -13, t < 0 ? -1 : 74 * ramp(0.55, 2.1, t) * (1 - ramp(7.2, 8.4, t)) - 0.7);
      fit(eye, [0, 3.2, 8], [0, 8.2, -20], 27, 34, f, -0.07); pg.scene(sky, eye, f);
      if (seat) pg.ground({ a: '#ffe14a', b: '#ff9326', from: [0, 0], to: [1, 1], burst: { at: [0.5, 0.5], r: 0.44, a: '#ffd62e', b: '#ff8a1c', many: 19, spin: calm ? 0 : Math.floor(beat / 2) * 0.33, only: true } }, { ...seat, x: seat.x - seat.w * 0.5, y: seat.y - seat.h * 0.18, w: seat.w * 2, h: seat.h * 1.4 }, beat, 1 + 0.06 * thump(beat) + 0.14 * four + 0.10 * warm);
      pg.free(); pg.frame(p, 1, 0.44);
      if (seat) {
        // 縦に長い窓では、磁石を、標志の右わきに下げる
        const slim = seat.w > pg.wide * 0.7; HANG[0] = slim ? 0.70 : -0.80; HANG[1] = slim ? 2.62 : 2.50; bait.all.position.set(...HANG);
        const lift = calm ? 0 : 0.035 * Math.sin(time * 2.2) + (0.05 + 0.12 * warm) * thump(beat, 3), hold = t > 0.5 && t < 8.4;
        k.act('leap', front, one => { one.stance.hip[1] += lift; one.stance.feet = one.stance.feet.map(([x, y, z]) => [x, y + lift * 0.8, z]) as typeof one.stance.feet; one.grip!.swing = 0.9 * (1 - Math.min(1, four * 1.6)); one.grip!.strum = 0.3 + 0.6 * four; one.stance.nod += 0.10 * thump(beat); });
        // 磁石：放すと、弧を描いて落ち、胸にはまる。終わりに、また吸い上げられる
        star.body.localToWorld(at.set(0.0, 0.250, -0.165)); const fall = t < 0 ? 0 : t < 0.55 ? ramp(0.12, 0.55, t) ** 1.4 : 1 - ramp(8.45, 9.2, t), swing = calm ? 0 : 0.05 * Math.sin(time * 1.7) + 0.10 * acts.look('player') * Math.sin(time * 14); bait.all.rotation.z = swing * (fall > 0 ? 0.3 : 1); const x = mix(0, at.x - HANG[0], fall), y = mix(-0.175, at.y - HANG[1], fall) + 0.36 * Math.sin(Math.PI * fall) * (t > 1 ? 1 : 0.5), z = mix(0, at.z - HANG[2], fall); bait.box.position.set(x, y, z); bait.box.rotation.set(0, hold ? Math.PI + star.all.rotation.y : 0, fall > 0 && fall < 1 ? fall * 6.28 : 0); bait.box.scale.setScalar(hold ? 0.86 + 0.10 * thump(beat) : 1);
        k.shade(star.all, [0, 1.4, 0], 1.7); k.dress({ line: 0.18, pitch: 0.46, rim: ['#8fe9ff', 0.9] }); air.shadeOn.value = k.small ? 0 : 1; fit(near, [0.7, 0.62, 6.2], [0.02, 1.60, 0], 2.60, 1.8, seat); pg.scene(front, near, seat); k.spot('player', k.seen([HANG[0] + (fall > 0.5 ? at.x - HANG[0] : 0), fall > 0.5 ? at.y : HANG[1] - 0.12, 0.1], near), seat.h * 0.075, k.seen([0.1, 2.72 + lift, 0], near));
      }
      if (mob) { pg.deep(); k.dress({ line: 0.16, pitch: 0.40, rim: ['#42d6f0', 1] }); fit(low, [0, 1.35, 7], [0, 1.18, 0], 0.98, 1, mob); pg.scene(stalls, low, mob); }
    },
    foot(p, f) { const b = calm ? 0 : only(now.beat, 0, 4), [q, g] = swelled(p, f, 1 + 0.05 * b), up = calm ? 0.5 : clamp(1 - Math.abs(now.beat - Math.round(now.beat)) * 9); pg.cut(q); pg.ground({ a: '#ffd029', b: '#ff951f', from: [0.2, 0.1], to: [0.9, 1.2], burst: { at: [0.56, 0.72], r: 0.44, a: '#fffdf4', b: '#ffe98a', many: 13 } }, g, now.beat, 0.35 + 0.65 * thump(now.beat, 4)); k.act('tap', front, one => { one.stance.heel = [0, 0.62 * (1 - up)]; }); bait.all.visible = false; k.dress({ line: 0.15, pitch: 0.38 }); fit(side, [1.7, 0.42, 1.7], [-0.06, 0.13, 0.12], 0.42, 0.52, g); pg.scene(front, side, g); bait.all.visible = true; pg.free(); pg.frame(q, 3, 0.32); },
    pick(p, f) { const b = calm ? 0 : only(now.beat, 1, 4), [q, g] = swelled(p, f, 1 + 0.05 * b); pg.cut(q); pg.ground({ a: '#ff6a9d', b: '#c12370', from: [0.3, 0.1], to: [0.8, 1.2], rays: { at: [0.45, 0.5], many: 34, deep: 0.62, hue: '#ffd0e0' } }, g, now.beat); k.act('strum', front, one => { one.grip!.strum = calm ? 0.4 : strum(now.beat); }); bait.all.visible = false; k.dress({ line: 0.15, pitch: 0.38 }); fit(side, [-0.5, 0.95, 2.4], [-0.12, 0.655, 0.18], 0.46, 0.62, g, 0.10); pg.scene(front, side, g); bait.all.visible = true; pg.free(); pg.frame(q, 4, 0.32); },
    heads(p, f) { const b = calm ? 0 : only(now.beat, 2, 4), [q, g] = swelled(p, f, 1 + 0.05 * b); pg.cut(q); pg.ground({ a: '#6a43b5', b: '#3b1f78', from: [0.5, 0], to: [0.5, 1.2] }, g, now.beat); heads.forEach((one, i) => { const h = calm ? 0 : thump(now.beat - i * 0.04, 3.4); one.rotation.set(-0.30 * h + 0.05, Math.PI + 0.10 * Math.sin(now.beat * Math.PI + i), calm ? 0 : 0.07 * Math.sin(now.beat * Math.PI + i * 0.5)); }); k.dress({ line: 0.15, pitch: 0.38 }); fit(side, [0, 0.05, 5], [0, 0.03, 0], 0.62, 1.62, g); pg.scene(trio, side, g); pg.free(); pg.frame(q, 5, 0.32); },
  };
  return { paint, drop() { town.drop(); bait.drop(); people.drop(); } };
}
