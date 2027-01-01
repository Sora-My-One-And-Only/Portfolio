import { Scene } from 'three';
import { link } from '../../hifi/link';
import { clamp, ramp } from '../maths';
import { barista, mic, pads, pedals, talk, type Tool } from './band';
import { spotOf, type Leaf } from './cells';
import { deck } from './deck';
import { blend, fit, type Kit, lens, type Paint, thump } from './kit';
import { SOLOS } from './poses';
import { sweeper } from './props';

/** 作品ごとの、兔の格子の色（明るい・網点・集中線） */
const SOLO_HUES = [['#ff9326', '#e23b2c', '#ffd77a'], ['#42d6f0', '#2f7cec', '#c9f6ff'], ['#ff6a9d', '#b81c4b', '#ffd0e0'], ['#86e35a', '#1f9c62', '#e2ffc9'], ['#ffd029', '#ff951f', '#fff3bd']] as const;

/** プロフィール・作品・分析の章の、格子の中 */
export function pageRooms(k: Kit) {
  const { pg, toon, now, acts, calm } = k, over = [0, 0, 0, 0], eye = lens(), cafe = new Scene(), clerk = barista(toon), stage = new Scene(), floor = new Scene(), dust = sweeper(toon), desk = new Scene(), disc = deck(toon); cafe.add(clerk.all); floor.add(dust.all); desk.add(disc.all); let [walk, face, tale, turned] = [0.2, 1, link.tale, -1e9];
  const band = [mic, talk, pads, pedals].map(make => { const scene = new Scene(), tool: Tool = make(toon); scene.add(tool.all); return { scene, tool }; });
  /** 楽器 1 枚：指されると、集中線が出て、楽器が前へ出る */
  const tool = (i: number, a: string, b: string, ray: string, look: (f: Parameters<Paint>[1], on: number) => void): Paint => (p, f) => {
    const on = over[i] += ((link.topic === i ? 1 : 0) - over[i]) * (calm ? 1 : Math.min(1, now.dt * 12)), g = { ...f, h: f.h * 0.88 }; pg.cut(p); pg.ground({ a, b, from: [0.4, 0.15], to: [0.7, 1.05], rays: on > 0.05 ? { at: [0.5, 0.42], many: 44, deep: 0.30 + 0.32 * on, hue: ray } : undefined }, f, now.beat);
    const { scene, tool: one } = band[i]; one.step(now.beat, on, now.time); k.shade(one.all, [0, 0.8, 0], 1.7); k.dress({ line: 0.17, pitch: 0.42 }); k.air.shadeOn.value = k.small ? 0 : 1; look(g, on); pg.scene(scene, eye, g); pg.free(); pg.frame(p, 7 + i, 0.40);
  };
  const paint: Record<string, Paint> = {
    mic: tool(0, '#ff9326', '#e8302f', '#ffd77a', (f, on) => { fit(eye, [0.55 - 0.3 * on, 1.42, 4.4 - 0.5 * on], [0, 1.22, 0], 1.10 - 0.10 * on, 0.92 - 0.08 * on, f, 0.08, 1.02); }),
    talk: tool(1, '#42d6f0', '#1d86d8', '#d6f8ff', (f, on) => { fit(eye, [0, 1.15, 6.2 - 0.5 * on], [0.03, 1.12, 0], 1.90 - 0.10 * on, 1.36 - 0.08 * on, f, -0.04); }),
    pads: tool(2, '#ffd029', '#ff951f', '#fff6c8', (f, on) => { fit(eye, [0.9, 3.5, 2.5 - 0.3 * on], [0.02, 0, 0.06], 1.36 - 0.10 * on, 1.36 - 0.10 * on, f, 0.26); }),
    pedals: tool(3, '#ff6a9d', '#c12370', '#ffd0e0', (f, on) => { fit(eye, [1.0, 3.4, 2.4 - 0.3 * on], [0.06, 0, 0.06], 1.22 - 0.10 * on, 1.36 - 0.10 * on, f, 0.42); }),
    /** 意見の多いコーヒー機。押すと、茶わんを差し出す */
    cafe(p, f) { const t = acts.at('coffee'), give = t < 0 ? 0.25 * acts.look('coffee') : ramp(0, 0.35, t) * (1 - ramp(3.0, 3.5, t)); pg.cut(p); pg.ground({ a: '#86e35a', b: '#1f9c62', from: [0.3, 0.2], to: [0.9, 1.1] }, f, now.beat); clerk.step(now.beat, give, now.time); k.shade(clerk.all, [0, 0.7, 0], 1.3); k.dress({ line: 0.16, pitch: 0.42 }); k.air.shadeOn.value = k.small ? 0 : 1; fit(eye, [-0.5, 1.10, 5.2], [0.10, 0.80, 0], 1.52, 2.1, f); pg.scene(cafe, eye, f); const at = k.seen([0, 0.76, 0.3], eye); pg.free(); pg.frame(p, 12, 0.40); k.spot('coffee', at, f.h * 0.30); },
    /** 作品：兔の見得。作品が替わると、くるりと回って跳び、次の姿で着く */
    solo(p, f) {
      const s = (now.clock - link.smash) / 1000, i = link.work % 5, spin = calm ? 1 : ramp(0, 0.36, s), [a, b, ray] = SOLO_HUES[i], old = SOLO_HUES[turned < 0 ? i : turned % 5], name = SOLOS[spin < 0.45 && turned >= 0 ? turned % 5 : i]; if (spin >= 1) turned = i;
      pg.cut(p); pg.ground({ a: blend(old[0], a, spin), b: blend(old[1], b, spin), from: [0.3, 0.1], to: [0.8, 1.15], rays: { at: [0.5, 0.52], many: 40, deep: 0.52 + 0.10 * thump(now.beat), hue: ray } }, f, now.beat);
      k.act(name, stage, one => { const punch = thump(now.beat, 3.6), hop = calm ? 0 : 0.42 * Math.sin(Math.PI * spin) * (spin < 1 ? 1 : 0), down = 0.030 * punch; one.stance.hip[1] += hop - (hop ? 0 : down); if (hop) one.stance.feet = one.stance.feet.map(([x, y, z]) => [x, y + hop, z]) as typeof one.stance.feet; one.turn += spin < 1 ? 6.283 * spin : 0; const w = now.beat * 2 - Math.floor(now.beat * 2); if (!calm && !one.grip!.swing) one.grip!.strum = w < 0.16 ? w / 0.16 : 1 - (w - 0.16) / 0.84; else if (!calm && Math.floor(now.beat) % 4 === 3) one.grip!.swing! *= 1 - Math.min(1, thump(now.beat, 3) * 1.5); one.stance.nod += 0.10 * punch; });
      k.shade(k.star.all, [0, 1.0, 0], 1.6); k.dress({ line: 0.16, pitch: 0.42 }); k.air.shadeOn.value = k.small ? 0 : 1; const [mid, tall] = name === 'slide' ? [1.00, 1.46] : name === 'star' ? [1.62, 1.95] : name === 'kick' ? [1.22, 1.76] : [1.36, 1.62]; fit(eye, [0.2, 0.9, 6], [name === 'kick' ? -0.08 : 0, mid, 0], tall, 1.45, f, 0.05); pg.scene(stage, eye, f); pg.free(); pg.frame(p, 14, 0.40);
    },
    /** 分析：かけている曲の溝へ、針が移る。面を替えると、盤が裏返る。盤を押すと、こすったように逆へ回る */
    deck(p, f) {
      if (tale !== link.tale) tale = link.tale; const t = acts.at('deck'), scrub = t < 0 ? 0 : ramp(0, 0.08, t) * (1 - ramp(0.7, 1.0, t)) * (0.55 + 0.45 * Math.cos(t * 15)), shake = t >= 0 && t < 1 ? Math.sin(t * 46) * (1 - t) : 0; pg.cut(p); pg.ground({ a: '#8457d6', b: '#3b1f78', from: [0.2, 0.0], to: [0.9, 1.15], rays: { at: [0.44, 0.52], many: 46, deep: 0.40, hue: '#b18cf5' } }, f, now.beat); disc.step(tale, (now.clock - link.scratch) / 1000, (now.clock - link.flip) / 1000, now.beat, now.dt, scrub, t > 0.3 && t < 4.6 ? 1 : 0, calm); k.shade(disc.all, [0.2, 0, 0], 1.7); k.dress({ line: 0.17, pitch: 0.42 }); k.air.shadeOn.value = k.small ? 0 : 1; fit(eye, [0.55 + 0.02 * shake, 3.4, 2.1], [0.19 + 0.05 * shake, -0.04, 0.0], 1.72, 2.42, f, -0.05 + 0.012 * shake); pg.scene(desk, eye, f); const at = k.seen([0, 0.06, 0], eye); pg.free(); pg.frame(p, 15, 0.42); k.spot('deck', at, f.h * 0.27);
    },
  };
  return {
    paint,
    /** 作品の章の、格子と格子の間の白いすきまを、はいて回るロボット。拍に合わせて、少しずつ進む */
    sweep(leaf: Leaf) {
      const road = spotOf(leaf.places.get('road'), leaf.scale, leaf.up); if (!road) return; const t = acts.at('sweep'), size = road.h * 2.3, long = Math.max(1, road.w - size), look = acts.look('sweep'), step = calm ? 0 : now.beat - Math.floor(now.beat); if (t < 0 && look < 0.2 && !calm) { walk += face * now.dt * 0.085 * (0.25 + 2.2 * Math.max(0, Math.sin(Math.PI * Math.min(1, step * 1.6)))); if (walk > 1) face = -1; if (walk < 0) face = 1; walk = clamp(walk); }
      // 押されると、とび上がって、絵の後ろへ隠れ、しばらくして、そっと顔を出す
      const jump = t < 0 ? 0 : Math.sin(Math.PI * clamp(t / 0.26)), hide = t < 0 ? 0 : ramp(0.26, 0.62, t) * (1 - 0.42 * ramp(1.3, 1.7, t)) * (1 - ramp(4.3, 4.9, t)), x = road.x + size / 2 + long * walk, y = road.y + road.h / 2 - size * 0.30 * jump - size * 1.15 * hide, f = { x: x - size / 2, y: y - size * 0.62, w: size, h: size, hit: 0 };
      dust.all.scale.x = 1; dust.brush.rotation.y = calm ? 0 : now.time * (hide ? 3 : 14); dust.eyes.scale.y = t >= 0 ? 1.5 : look > 0.3 ? 1.35 : Math.sin(now.time * 1.1) > 0.98 ? 0.15 : 1; dust.all.rotation.set(0, face > 0 ? -0.35 : 0.35, calm ? 0 : 0.05 * Math.sin(now.beat * Math.PI)); dust.brush.position.x = 0.36 * face; pg.free(); k.dress({ line: 0.13, pitch: 0.36 }); fit(eye, [0, 0.95, 3], [0, 0.26, 0], 0.98, 0.98, f); pg.scene(floor, eye, f); k.spot('sweep', [x, y - size * 0.04], size * 0.42);
    },
    drop() { clerk.drop(); dust.drop(); disc.drop(); band.forEach(one => one.tool.drop()); },
  };
}

