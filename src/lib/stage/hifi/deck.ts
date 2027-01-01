import { type BufferGeometry, Group } from 'three';
import { SIDE } from '../../hifi/link';
import { slab, taper } from '../parts';
import { mix, ramp } from '../maths';
import { discard, drawn, join, piece } from './ink';
import type { Hue } from './paint';
import { ball, plate, ring, rod } from './shapes';
import type { Toon } from './toon';

/** レコードの、溝の半径（m。外から中へ、片面の曲が並ぶ）と、盤の厚みの真ん中の高さ */
const OUT = 0.640, IN = 0.300, MID = 0.046, PIVOT = [0.90, -0.56] as const, ARM = Math.hypot(PIVOT[0], PIVOT[1]);
/** 針を r の溝に置くときの、腕の角度 */
const swing = (r: number) => { const L = ARM - 0.05, c = (L * L + ARM * ARM - r * r) / (2 * L * ARM); return Math.acos(Math.min(1, Math.max(-1, c))); };
const POPS: Hue[] = ['red', 'yellow', 'cyan', 'pink', 'orange', 'green'];

/** レコードの機械。上から見る。盤は、表と裏の両面に曲が入っていて、札の色と兔の顔がちがう。面を替えると、腕がよけて、盤が跳ねて裏返る */
export function deck(toon: Toon) {
  const all = new Group(), flip = new Group(), disc = new Group(), arm = new Group(), head = new Group(), a: BufferGeometry[] = [], put = (list: BufferGeometry[], shape: BufferGeometry, hue: Hue, at: [number, number, number] = [0, 0, 0], feel: Parameters<typeof piece>[3] = {}, turn: [number, number, number] = [0, 0, 0], size: number | [number, number, number] = 1) => { list.push(piece(shape, hue, { at, turn, size }, feel)); };
  put(a, slab(2.36, 0.22, 1.74, 0.09), 'orange', [0.20, -0.14, 0], { bold: 1.4 }); put(a, slab(2.22, 0.03, 1.60, 0.07), 'cream', [0.20, -0.026, 0], { bold: 0.7 }); put(a, rod(0.76, 0.05, 0.76, 60), 'steel', [0, 0.010, 0], { bold: 1.0, gloss: 1 }); for (let i = 0; i < 48; i++) { const w = i / 48 * Math.PI * 2; put(a, slab(0.030, 0.026, 0.010, 0.002), 'ink', [Math.cos(w) * 0.763, 0.010, Math.sin(w) * 0.763], { bold: 0, fold: 0 }, [0, -w + Math.PI / 2, 0]); }
  // 盤をとめる、まん中の軸。裏返すときも、ここに残る
  put(a, rod(0.012, 0.09, 0.010, 12), 'steel', [0, 0.080, 0], { bold: 0.7, gloss: 1 });
  // 右の端：腕の台・つまみ・上下の棒
  put(a, rod(0.17, 0.06, 0.16, 34), 'navy', [PIVOT[0], 0.02, PIVOT[1]], { bold: 1.0 }); put(a, slab(0.10, 0.03, 0.62, 0.02), 'ink', [1.16, 0.0, 0.32], { bold: 0.7 }); put(a, slab(0.17, 0.06, 0.10, 0.02), 'red', [1.16, 0.035, 0.22], { bold: 0.9, gloss: 1 }); for (let i = 0; i < 9; i++) put(a, slab(0.05, 0.008, 0.010, 0.002), 'lead', [1.26, -0.008, 0.06 + i * 0.065], { bold: 0, fold: 0 }); for (const [x, hue] of [[0.86, 'cyan'], [1.00, 'yellow']] as const) put(a, rod(0.052, 0.05, 0.046, 18), hue, [x, 0.01, 0.70], { bold: 0.8, gloss: 1 }); put(a, rod(0.075, 0.05, 0.066, 22), 'steel', [-0.84, 0.01, 0.68], { bold: 0.9, gloss: 1 }); put(a, slab(0.02, 0.012, 0.07, 0.004), 'ink', [-0.84, 0.040, 0.655], { bold: 0, fold: 0 }, [0, 0.6, 0]);
  for (const [x, z] of [[-0.86, -0.74], [1.28, -0.74], [1.28, 0.74]]) put(a, rod(0.026, 0.02, 0.022, 6), 'steel', [x, -0.004, z], { bold: 0.5 }); all.add(drawn(join(a), toon));
  // 盤の片面：6 曲の帯に分かれた溝と、まん中の札。札の兔は、目がまわると、うずまきになる。裏の兔は、片目をつぶっている
  const face = (label: Hue, ray: Hue, wink: boolean) => {
    const g = new Group(), b: BufferGeometry[] = [], f: BufferGeometry[] = [], eyes = wink ? [-1] : [-1, 1];
    for (let i = 0; i <= SIDE * 2; i++) put(b, ring(mix(OUT + 0.02, IN - 0.02, i / (SIDE * 2)), i % 2 ? 0.0032 : 0.0075, 72).rotateX(Math.PI / 2).scale(1, 0.4, 1), i % 2 ? 'grape' : 'lead', [0, 0.060, 0], { bold: 0, fold: 0 });
    put(b, rod(0.232, 0.010, 0.232, 48), label, [0, 0.062, 0], { bold: 0.9 }); for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2 + 0.26; put(b, plate([[0, 0.150], [0.026, 0.205], [-0.026, 0.205]], 0.004, 0).rotateX(-Math.PI / 2), ray, [0, 0.069, 0], { bold: 0, fold: 0 }, [0, w, 0]); }
    for (const s of [-1, 1]) { put(f, ball(0.030, 14, 10), 'red', [s * 0.048, 0.070, -0.112], { bold: 0.6, fold: 0 }, [0, s * -0.22, 0], [0.8, 0.25, 2.3]); } put(f, slab(0.190, 0.012, 0.128, 0.026).rotateX(0), 'cream', [0, 0.072, 0.010], { bold: 0.8 }); for (const s of eyes) put(f, rod(0.030, 0.008, 0.030, 18), 'ink', [s * 0.046, 0.080, 0.000], { bold: 0, fold: 0 }); if (wink) put(f, slab(0.054, 0.006, 0.013, 0.004), 'ink', [0.046, 0.080, 0.000], { bold: 0, fold: 0 }, [0, 0.22, 0]); put(f, slab(0.070, 0.006, 0.014, 0.004), 'ink', [0, 0.080, 0.046], { bold: 0, fold: 0 });
    const dots = drawn(join(eyes.map(s => piece(rod(0.011, 0.004, 0.011, 12), 'white', { at: [s * 0.046 - 0.006, 0.086, -0.008] }, { glow: 1, bold: 0, fold: 0 }))), toon), dizzy = drawn(join([-1, 1].map(s => piece(taper(Array.from({ length: 22 }, (_, i) => { const w = i * 0.62; return [s * 0.046 + Math.cos(w) * (0.003 + i * 0.0011), 0.087, Math.sin(w) * (0.003 + i * 0.0011)] as [number, number, number]; }), () => 0.0030, 44, 6), 'white', {}, { glow: 1, bold: 0, fold: 0 }))), toon);
    g.add(drawn(join(b), toon), drawn(join(f), toon), dots, dizzy); for (const one of g.children) one.position.y = -MID; return { g, dots, dizzy };
  }, sides = [face('yellow', 'orange', false), face('cyan', 'navy', true)], body: BufferGeometry[] = [];
  put(body, rod(0.70, 0.026, 0.70, 72), 'black', [0, 0, 0], { bold: 1.1 }); sides[1].g.rotation.z = Math.PI; disc.add(drawn(join(body), toon), sides[0].g, sides[1].g); flip.position.y = MID; flip.add(disc); all.add(flip);
  const shine = drawn(join([0, 1].flatMap(i => [0, 1].map(k => piece(plate([[0.03, 0.262], [0.03 + 0.012 * k, 0.262], [0.150 + 0.05 * k, 0.660], [0.092, 0.680]], 0.002, 0).rotateX(-Math.PI / 2), 'grape', { at: [0, 0.066, 0], turn: [0, 0.70 + i * Math.PI + k * 0.30, 0] }, { bold: 0, fold: 0, glow: 1 })))), toon); all.add(shine);
  // 腕：根もとの重りから、針の付いた頭まで（向きは、盤の真ん中を指すのが 0）
  const c: BufferGeometry[] = [], L = ARM - 0.05; put(c, rod(0.060, 0.10, 0.052, 20), 'steel', [0, 0.02, 0], { bold: 0.9, gloss: 1 }); put(c, taper([[0, 0.075, 0], [0, 0.090, -L * 0.5], [0.0, 0.085, -L + 0.12]], () => 0.017, 20, 10), 'steel', [0, 0, 0], { bold: 0.9, gloss: 1, fold: 0 }); put(c, rod(0.060, 0.12, 0.060, 20).rotateX(Math.PI / 2), 'red', [0, 0.075, 0.16], { bold: 1, gloss: 1 }); put(c, rod(0.020, 0.12, 0.020, 10).rotateX(Math.PI / 2), 'steel', [0, 0.075, 0.06], { bold: 0.7, fold: 0 }); arm.add(drawn(join(c), toon)); const h: BufferGeometry[] = []; put(h, slab(0.086, 0.045, 0.165, 0.014), 'red', [0, 0.078, -L + 0.055], { bold: 1, gloss: 1 }); put(h, slab(0.012, 0.012, 0.07, 0.003), 'yellow', [0.060, 0.090, -L + 0.02], { bold: 0.6 }, [0, 0.4, 0]); put(h, rod(0.004, 0.030, 0.012, 6), 'white', [0, 0.052, -L], { bold: 0.4, fold: 0 }); head.add(drawn(join(h), toon)); arm.add(head); arm.position.set(PIVOT[0], 0.03, PIVOT[1]); all.add(arm);
  // 音の星：打つたびに、盤のまわりへ飛ぶ
  const stars = Array.from({ length: 7 }, (_, i) => { const g = new Group(); g.add(drawn(join([piece(plate(Array.from({ length: 8 }, (_, k) => { const w = k / 8 * Math.PI * 2, r = k % 2 ? 0.020 : 0.062; return [Math.cos(w) * r, Math.sin(w) * r] as [number, number]; }), 0.02, 0.003).rotateX(-Math.PI / 2), POPS[i % 6], {}, { bold: 0.9, glow: 1 })]), toon)); all.add(g); return g; }), way = Math.atan2(PIVOT[0], PIVOT[1]), /** 腕を、盤の外へよけておく角度 */ aside = swing(0.86); let at = 0, spin = 0, up = 0;
  return {
    all,
    /** track：かけている曲（0 から）。since：曲を替えてからの秒。turned：面を替えてからの秒。scrub：手でこすられている強さ（逆に回る） */
    step(track: number, since: number, turned: number, beat: number, dt: number, scrub: number, dizzy_: number, calm: boolean) {
      // 裏返す：腕が外へよけ、盤が浮いて半回転し、2 拍で着いて、3 拍めに針が下りる
      const side = Math.floor(track / SIDE) % 2, flying = !calm && turned < 1.5, rise = flying ? ramp(0.12, 0.36, turned) * ramp(0.91, 0.70, turned) : 0, roll = Math.PI * (side - (flying ? 1 - ramp(0.22, 0.80, turned) : 0)); flip.position.y = MID + 0.74 * rise; flip.rotation.z = roll;
      const want = swing(mix(OUT - 0.02, IN + 0.02, (track % SIDE + 0.35) / SIDE)), goal = flying && turned < 0.92 ? aside : want, k = calm ? 1 : flying ? ramp(0.06, 0.16, turned) : ramp(0.10, 0.40, since); up = calm ? 0 : flying ? ramp(0, 0.10, turned) * ramp(1.42, 1.28, turned) : ramp(0, 0.10, since) * ramp(0.56, 0.44, since); at += (goal - at) * (calm || (k >= 1 && !flying) ? 1 : Math.min(1, dt * 14 * k + (at === 0 ? 1 : 0)));
      arm.rotation.set(-0.16 * up, way + at + 0.004 * Math.sin(beat * 1.6), 0); if (!calm) spin += dt * (3.49 * (1 - scrub) - 15 * scrub) * (up > 0.5 ? 0.6 : 1) * (Math.cos(roll) < 0 ? -1 : 1); /* 裏を見ているときは、回る向きも裏返る */ disc.rotation.y = -spin; for (const one of sides) { one.dots.visible = dizzy_ < 0.5; one.dizzy.visible = dizzy_ >= 0.5; } shine.visible = rise < 0.01; shine.rotation.y = 0.03 * Math.sin(spin * 2);
      const f = beat - Math.floor(beat), n = Math.floor(beat); stars.forEach((one, i) => { const w = i * 2.4 + n * 1.9, r = 0.80 + 0.30 * f + 0.06 * i; one.visible = !calm && (i % 2 === n % 2) && f < 0.7; one.position.set(Math.cos(w) * r - 0.1, 0.16, Math.sin(w) * r * 0.9); one.scale.setScalar(Math.max(0.01, Math.sin(Math.PI * Math.min(1, f / 0.7)) * 1.3)); one.rotation.y = f * 2 + i; });
    },
    drop: () => discard(all),
  };
}
export type Deck = ReturnType<typeof deck>;
