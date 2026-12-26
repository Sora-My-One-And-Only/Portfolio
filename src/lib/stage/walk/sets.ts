import type { Material, Object3D } from 'three';
import { link } from '../../walk/link';
import { dice } from '../maths';
import { hang, haul, lean, nearer, RIM, type Seat } from './haul';
import { ground } from './land';
import { BLUE, CREAM, GREEN, INK, RED, YELLOW } from './pal';
import { legs, post, roof, slab, stick } from './props';
import { onPlane, type Plane } from './route';

/** 路しるべの板の色。文字の色は、world-walk-sections.css の .wk-arm で、同じ順にそろえる */
const ARMS = [RED, CREAM, BLUE, YELLOW], CARDS = [YELLOW, BLUE, GREEN, RED];
/** 画面の部品の下に立つ、板・札・路しるべ。大きさは、いつも画面の部品に合わせる */
export function sets(parent: Object3D, material: Material) {
  const paper = 0.09, notice = slab(BLUE, 21, material, { paper, extra: (w, h) => [...legs(YELLOW)(w, h), ...roof(w, h)] }), sign = slab(RED, 33, material, { paper, extra: legs(INK) }), photo = slab(YELLOW, 45, material, { paper, extra: legs(INK) }), story = slab(BLUE, 39, material, { paper, extra: legs(INK) }), crown = slab(GREEN, 27, material, { paper }), cards = CARDS.map((color, i) => slab(color, 51 + i * 4, material, { paper })), sticks = CARDS.map(() => stick(CREAM, material)), pillar = post(material), arms = Array.from({ length: 12 }, (_, i) => slab(ARMS[i % 4], 71 + i * 3, material, { thick: 0.085, point: i % 2 ? 1 : -1 }));
  const moving = haul(parent, material), push = arms.map(() => 0), raise = cards.map(() => 0); [notice, sign, photo, story, crown, ...cards, ...arms].forEach(one => parent.add(one.mesh)); [pillar, ...sticks].forEach(one => { one.visible = false; parent.add(one); });
  return {
    haul: moving, sticks, arms,
    /** gust：拡声器の声が届いた強さ。札が、うしろへ、あおられる */
    tick(dt: number, time: number, calm: boolean, p: number, planes: Plane[] | null, seats: Map<string, Seat>, gust: number) {
      const near = (stop: number) => !!planes && Math.abs(p - stop) < 0.8, ease = (now: number, goal: number, k: number) => (calm ? goal : now + (goal - now) * (1 - Math.exp(-dt * k)));
      const fix = (one: ReturnType<typeof slab>, name: string, move?: (seat: Seat) => [number, number, number], out = -0.012, rim = RIM) => { const seat = seats.get(name), on = !!seat && near(seat.stop) && seat.w > 0; one.mesh.visible = on; if (!on) return null; const plane = planes![seat.stop], [dx, dy, deg] = move?.(seat) ?? [0, 0, 0]; const k = nearer(out) * plane.unit; one.fit((seat.w + rim * 2) * k, (seat.h + rim * 2) * k); hang(one.mesh, plane, seat, dx, dy, deg, out); if (move) lean(seat, dx, dy, deg); return seat; };
      fix(notice, 'notice'); fix(sign, 'mail'); fix(photo, 'photo'); fix(story, 'story'); fix(crown, 'crown', undefined, 0.17);
      cards.forEach((one, i) => {
        raise[i] = ease(raise[i], +(link.card === i), 9); const shake = gust * Math.sin(time * 31 + i * 2) * 1.6, seat = fix(one, `card-${i}`, () => [gust * (i % 2 ? 7 : -5), -raise[i] * 22, (calm ? 0 : Math.sin(time * 0.9 + i * 1.9) * 0.55) + (dice(i, 3, 95) - 0.5) * 2.4 + raise[i] * (i % 2 ? 1.4 : -1.4) + shake + gust * (i % 2 ? 3 : -3)]);
        sticks[i].visible = !!seat; if (!seat) return; const plane = planes![seat.stop]; onPlane(plane, seat.x + seat.w / 2, seat.y + seat.h + RIM - raise[i] * 22, -0.05, sticks[i].position); sticks[i].scale.y = Math.max(0.2, sticks[i].position.y - ground(sticks[i].position.x, sticks[i].position.z) + 0.3);
      });
      arms.forEach((one, i) => { const way = i % 2 ? 1 : -1; push[i] = ease(push[i], link.article === i ? 1 : link.arm === i ? 0.45 : 0, 10); fix(one, `arm-${i}`, () => [way * push[i] * 24, 0, (dice(i, 5, 96) - 0.5) * 3.4 * (1 - push[i] * 0.7) + (calm ? 0 : Math.sin(time * 9 + i) * push[i] * (1 - push[i]) * 3)], 0.10 + (i % 3) * 0.012, 7); });
      const pole = seats.get('post'), on = !!pole && near(pole.stop) && pole.h > 0; pillar.visible = on; if (on) { const plane = planes![pole.stop]; onPlane(plane, pole.x + pole.w / 2, pole.y, -0.02, pillar.position).addScaledVector(plane.down, 4.5 / plane.unit); pillar.quaternion.copy(plane.turn); }
      moving.tick(dt, calm, near(2), planes?.[2] ?? null, [...seats.values()].filter(one => one.one.dataset.seat?.startsWith('shot-')));
    },
  };
}
export type Sets = ReturnType<typeof sets>;
