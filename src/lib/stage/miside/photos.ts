import { Group, Mesh, SphereGeometry, type Texture, type Vector3Tuple } from 'three';
import { clamp, mix, ramp } from '../maths';
import { bit, slab, taper } from '../parts';
import { stuff } from '../stuff';
import { KIND } from '../weave';
import { discard, pane, shaded } from './carts';
import type { Looks } from './looks';
import { C, type Spot, TRUE } from './tones';
import { heartShape } from './window';

/** 札（写真）の、白い縁の割合：上・横と、下（字を書く所） */
export const RIM = { side: 0.066, low: 0.30 } as const;
/** 写しは、1 枚の絵に、横 3 × 縦 2 で並べてある。5 枚目は、自撮り */
export const GRID = [3, 2] as const;
const album = (atlas: { value: Texture | null }) => stuff({ own: { atlas }, head: `${TRUE} vec3 gShot = vec3(0.0);`, paint: 'vec3 a = texture2D(atlas, vStuff).rgb; diffuseColor.rgb = pow(a, vec3(2.2)) * 0.16; gShot = back(a) * 0.80; gloss = 0.4; metal = 0.0;', shine: 'lit += gShot;' });
const snap = (i: number, w: number, h: number, y: number, z: number) => { const one = pane(w, h, [0, y, z]), uv = one.getAttribute('uv'); for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) + i % GRID[0]) / GRID[0], (uv.getY(k) + (i < GRID[0] ? 1 : 0)) / GRID[1]); return one; };
/** 撮ったばかりの、自撮りの 1 枚。電話から出てきて、目の前で止まり、腰かけの上に置かれる */
export function selfie(looks: Looks, atlas: { value: Texture | null }) {
  const look = album(atlas), all = new Group(), [w, h] = [0.30, 0.31]; shaded(all, looks.candy, bit(slab(w, h, 0.0075, 0.003), '#fffaf3', {}, 0.34)); const one = new Mesh(snap(4, w - 0.036, h - 0.085, 0.026, 0.0046), look); all.add(one);
  return { all, /** t は、撮ってからの時計。from は、電話の場所 */ fly(t: number, from: Vector3Tuple) { const a = ramp(1.6, 2.2, t), b = ramp(4.3, 5.1, t), hold: Vector3Tuple = [-0.30, 1.46, 1.75], rest: Vector3Tuple = [-1.62, 0.655, 0.24], at = from.map((n, i) => mix(mix(n, hold[i], a), rest[i], b)) as Vector3Tuple; all.position.set(at[0], at[1] + 0.14 * Math.sin(b * Math.PI), at[2]); all.rotation.set(mix(-0.05, -0.20, b), mix(0, 0.10, b), mix(-0.06, 0.09, b)); all.scale.setScalar(mix(mix(0.2, 1.5, a), 1, b)); }, drop() { discard(all); look.dispose(); } };
}
/** ひもに、洗濯ばさみで留めた写真 */
export function photos(looks: Looks, atlas: { value: Texture | null }) {
  const look = album(atlas); let all = new Group(), cards: Group[] = [];
  return {
    get all() { return all; },
    /** spots は、写真 1 枚ずつの場所。ひもは、その上を渡す */
    hang(spots: Spot[], home: Group) {
      discard(all); all = new Group(); cards = []; home.add(all); if (!spots.length) return; const rows = new Map<number, Spot[]>(); spots.forEach(one => { const y = Math.round(one.y * 20); rows.set(y, [...(rows.get(y) ?? []), one]); });
      rows.forEach(line => { const top = line[0].y + line[0].h / 2 + 0.018, a = Math.min(...line.map(one => one.x - one.w / 2)) - 0.055, b = Math.max(...line.map(one => one.x + one.w / 2)) + 0.055, sag = (x: number) => top + 0.040 * ((2 * (x - a) / (b - a) - 1) ** 2); shaded(all, looks.cloth, bit(taper(Array.from({ length: 9 }, (_, i) => { const x = a + (b - a) * i / 8; return [x, sag(x), 0.034] as Vector3Tuple; }), () => 0.0052, 60, 7), '#fff3e8', {}, 0.12, KIND.wool)); shaded(all, looks.metal, ...[a, b].map(x => bit(new SphereGeometry(0.015, 16, 12), C.brass, { at: [x, sag(x), 0.030] }, 0.8, 0.92)));
        line.forEach(({ x, y, w, h }, n) => { const i = spots.indexOf(line[n]), card = new Group(), side = w * RIM.side, low = h * RIM.low, [pw, ph] = [w - side * 2, h - side - low], y0 = -h / 2 - 0.018; card.position.set(x, y + h / 2 + 0.018, 0.040); shaded(card, looks.candy, bit(slab(w, h, 0.0075, 0.003), '#fffaf3', { at: [0, y0, 0] }, 0.34)); const photo = new Mesh(snap(i, pw, ph, y0 + h / 2 - side - ph / 2, 0.0046), look); photo.receiveShadow = true; card.add(photo);
          shaded(card, looks.candy, bit(slab(0.020, 0.074, 0.018, 0.005), ['#f7a072', C.lilac, '#ef6f93', C.sky][i % 4], { at: [0, 0.000, 0.012] }, 0.6), bit(heartShape(0.030, 0.014), '#fff6f0', { at: [0, 0.004, 0.022] }, 0.6)); all.add(card); cards[i] = card; }); });
    },
    /** 指している写真は、こちらへ起きて揺れる */
    tick(time: number, much: number[]) { cards.forEach((one, i) => { const k = clamp(much[i]); one.rotation.set(-0.16 * k, 0, 0.012 * Math.sin(time * 0.9 + i * 1.7) + k * 0.07 * Math.sin(time * 6 + i)); one.position.z = 0.040 + 0.030 * k; }); },
    drop() { discard(all); look.dispose(); },
  };
}
