import { CapsuleGeometry, Color, ExtrudeGeometry, Group, type Scene, Shape, SphereGeometry, type Texture, Vector3, type Vector3Tuple } from 'three';
import { clamp, mix, ramp } from '../maths';
import { bit, slab } from '../parts';
import { blind } from './blind';
import { CANDY, cart, discard, pictured, shaded } from './carts';
import { curtains } from './curtain';
import { elders } from './elders';
import { furniture, PILLOWS } from './furniture';
import { host, type Makings } from './host';
import type { Looks } from './looks';
import { lights, type Mood, MOODS } from './moods';
import { photos, selfie } from './photos';
import { bulbs, porch } from './porch';
import { type Act, arriving, closing, drawing, lying, type Mind, peeking, seated, texting } from './poses';
import { shell } from './shell';
import { C, FAR, PANE, ROOM, SEAT, type Spot } from './tones';
import { KIND } from '../weave';
import { BACK, heartShape, windows } from './window';
import { FRONT_WORKS } from '../../../content/front-page';

const SIZE = 0.84, LEFT = -ROOM.wide / 2, hide = (one: { visible: boolean }, on: boolean) => { one.visible = on; };
/** 腰かけの上に立てたカセットの、決まりの置き場所。作品の数だけ、枕と彼女の間に収まるように並べる（world-miside-wide.css の .mi-carts とそろえる） */
const SHELF = FRONT_WORKS.map((_, i) => ({ x: -1.76 + i * Math.min(0.42, 1.16 / Math.max(1, FRONT_WORKS.length - 1)), y: SEAT.high + 0.175, w: 0.25, h: 0.32 }));
/** 章ごとの、抱き枕の置き場所。同じ部屋なのに、少しずつ違う */
const MOVED: Record<number, [Vector3Tuple, Vector3Tuple][]> = { 2: [[[-0.36, 0.115, 1.02], [-1.20, 0.20, 0.30]], [[-2.70, 0.650, 0.300], [-0.30, 0.42, -0.10]]] };

/** 部屋の見せ方：表紙から入る道のり・机へ出る道のり（0〜1。どちらでもなければ -1）・窓に見えている作品・日よけの記事・選んでいる番号・縦に長い画面か */
export interface Frame { enter?: number; leave?: number; shown?: number; tale?: number; pick?: number; slim?: boolean }
/** カセットの、窓のまわりの座標での置き場所 */
export const CARTS = SHELF;
/** 部屋と、中のものぜんぶ。部屋は 1 つだけで、章ごとに、時間と、置いてあるものを替えて描く */
export function rooms({ scene, looks, make, small, atlas, works, covers }: { scene: Scene; looks: Looks; make: Makings; small: boolean; atlas: { value: Texture | null }; works: (i: number) => Texture | null; covers: (i: number) => Texture | null }) {
  const room = new Group(), nook = new Group(), plain = new Group(), box = shell(looks), win = windows(looks), cur = curtains(looks), fur = furniture(looks), door = porch(looks), old = elders(looks), me = host(make), sun = lights(scene, small), roll = blind(looks), cord = photos(looks, atlas), held = new Group();
  nook.add(win.all, cur.all, fur.all, old.all, held); room.add(box.all, nook); scene.add(room, plain, door.all); old.all.position.set(PANE.x - SEAT.wide / 2 + 0.60, 0.122, 0.40); old.all.scale.setScalar(0.98);
  // 手に持つもの：耳の付いた電話と、携帯機
  const phone = new Group(), play = new Group(); shaded(phone, looks.candy, bit(slab(0.112, 0.205, 0.016, 0.007), '#ee7d97', {}, 0.6), ...[-1, 1].map(s => bit(new CapsuleGeometry(0.013, 0.036, 5, 10), '#ee7d97', { at: [s * 0.026, 0.128, 0], turn: [0, 0, s * -0.16], size: [1, 1, 0.55] }, 0.6)), bit(heartShape(0.026, 0.006), '#fff6f0', { at: [0, 0.010, -0.011], turn: [0, Math.PI, 0] }, 0.6), bit(slab(0.098, 0.186, 0.004, 0.002), '#dfeaff', { at: [0, 0, 0.0085] }, 0.7));
  shaded(play, looks.candy, bit(slab(0.250, 0.112, 0.026, 0.012), '#fbeee6', {}, 0.6), ...[-1, 1].map(s => bit(slab(0.052, 0.118, 0.030, 0.014), s < 0 ? C.knit : C.sky, { at: [s * 0.118, 0, 0] }, 0.6)), bit(slab(0.150, 0.086, 0.004, 0.002), '#3b2a5c', { at: [0, 0, 0.0145] }, 0.85), ...[-1, 1].map(s => bit(new SphereGeometry(0.012, 14, 10), '#3a1d3c', { at: [s * 0.118, 0.026, 0.016] }, 0.6)), bit(heartShape(0.022, 0.006), '#fff6f0', { at: [0, 0, -0.016], turn: [0, Math.PI, 0] }, 0.6));
  me.all.add(phone, play); const stickers = SHELF.map(({ w, h }, i) => pictured(looks, w, h, CANDY[i % CANDY.length])), shelf = new Group(); stickers.forEach(one => shelf.add(one.all)); nook.add(shelf);
  let rack = new Group(), slots: Group[] = []; const blank = cart(looks, 0.30, 0.20, '#f5e9e2', '#fffdf8', false).all, stars = bulbs(looks, [[0.55, 2.50, 0.05], [0.95, 2.36, 0.07], [1.45, 2.46, 0.05], [1.95, 2.34, 0.07], [2.45, 2.46, 0.05], [2.90, 2.38, 0.07]], 22, 2.6), titles: (Group | null)[] = []; plain.add(rack, blank, stars.all, roll.all, cord.all);
  // 自撮りに一緒に写る、大きなマウスの矢印（綿を詰めた、ぬいぐるみ）
  const arrow = new Group(), tip = (k: number) => { const one = new Shape(), at = [[0, 0], [0, -1], [0.235, -0.78], [0.395, -1.14], [0.545, -1.07], [0.385, -0.72], [0.70, -0.72]].map(([x, y]) => [(x - 0.26) * 0.62, (y + 0.57) * 0.62]); at.forEach(([x, y], i) => (i ? one.lineTo(x, y) : one.moveTo(x, y))); one.closePath(); return new ExtrudeGeometry(one, { depth: 0.05, bevelEnabled: true, bevelThickness: k * 0.8, bevelSize: k, bevelSegments: 5 }); }; shaded(arrow, looks.cloth, bit(tip(0.052), C.ink, { at: [0, 0, -0.010] }, 0.12, KIND.canvas), bit(tip(0.024), '#fffaf5', { at: [0, 0, 0.030] }, 0.12, KIND.canvas));
  const tones = new Map<number, Color>(), sampler = Object.assign(document.createElement('canvas'), { width: 8, height: 8 }).getContext('2d', { willReadFrequently: true })!;
  /** 作品の絵の、平均の色（部屋の明かりを染める） */
  function toneOf(i: number) { const known = tones.get(i); if (known) return known; const art = works(i); if (!art) return null; sampler.drawImage(art.image as CanvasImageSource, 0, 0, 8, 8); const d = sampler.getImageData(0, 0, 8, 8).data, c = new Color(0, 0, 0); for (let k = 0; k < 64; k++) c.add(new Color().setRGB(d[k * 4] / 255, d[k * 4 + 1] / 255, d[k * 4 + 2] / 255, 'srgb')); const top = Math.max(c.r, c.g, c.b, 1e-4); c.multiplyScalar(1 / top); tones.set(i, c); return c; }
  const card = selfie(looks, atlas); nook.add(card.all); let taken = false;
  const hand = new Vector3(), v = new Vector3(), thing = (one: Group, a: Vector3Tuple, b: Vector3Tuple, lean: number, lift: number) => { one.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + lift, (a[2] + b[2]) / 2 - 0.030); one.rotation.set(lean, 0, 0); };
  /** 彼女を、している事のとおりに置く */
  function act({ at, turn, pose, hold = null }: Act, home: Group, time: number, size = SIZE) { if (me.all.parent !== home) home.add(me.all); me.all.position.set(...at); me.all.rotation.set(0, turn, 0); me.all.scale.setScalar(size); me.pose(pose, time); hide(phone, hold === 'phone'); hide(play, hold === 'play'); const [a, b] = pose.hands; if (hold === 'phone') { const far = Math.abs(a[0] - b[0]) > 0.3; if (far) { phone.position.set(b[0], b[1] + 0.03, b[2] - 0.05); phone.rotation.set(0.10, 0.30, 0); } else thing(phone, a, b, -0.52, 0.030); } if (hold === 'play') { const far = Math.abs(a[0] - b[0]) > 0.4; thing(play, a, far ? [a[0] + 0.27, a[1], a[2]] : b, -0.62, 0.02); } hide(me.all, true); }
  let lean = 0.055, pane: Spot = { x: PANE.x, y: PANE.y, w: PANE.w, h: PANE.h }, size = 1;
  return {
    room, plain, door, me, sun, roll, cord, act, titles, arrow, blank,
    /** 窓のまわりの大きさを変える。床と、左の壁に付けたまま */
    fit(by: number, mid: number) { size = by; nook.scale.setScalar(by); nook.position.x = LEFT * (1 - by); pane = { x: nook.position.x + PANE.x * by, y: PANE.y * by, w: PANE.w * by, h: PANE.h * by }; looks.me.pane.value = [pane.x, pane.y, pane.w / 2, pane.h / 2]; box.fit(looks.me.pane.value); const k = (FAR + BACK * by) / FAR, at = (cam: number, n: number) => cam + (n - cam) * k; win.own.frame.value = [(at(mid, pane.x) - nook.position.x) / by - PANE.x, at(1.25, pane.y) / by - PANE.y, PANE.w * k, PANE.h * k]; },
    /** 窓のまわりの座標から、部屋の座標へ */
    out: (at: Vector3Tuple, to = new Vector3()) => to.set(nook.position.x + at[0] * size, at[1] * size, at[2] * size),
    get pane() { return pane; },
    /** 棚とカセットを、画面の一覧の場所に合わせて組む */
    stack(spots: Spot[], empty: Spot | null, z = 0.055) { lean = z; discard(rack); rack = new Group(); slots = []; plain.add(rack); const rows = new Map<number, Spot[]>(); spots.forEach(one => { const y = Math.round(one.y * 30); rows.set(y, [...(rows.get(y) ?? []), one]); }); rows.forEach(line => { const a = Math.min(...line.map(one => one.x - one.w / 2)) - 0.045, b = Math.max(...line.map(one => one.x + one.w / 2)) + 0.045, y = line[0].y - line[0].h / 2 - 0.013; shaded(rack, looks.paint, bit(slab(b - a, 0.026, 0.105, 0.008), C.paint, { at: [(a + b) / 2, y, 0.052] }, 0.5), bit(slab(b - a, 0.030, 0.014, 0.005), '#fbf0e9', { at: [(a + b) / 2, y + 0.010, 0.106] }, 0.5)); }); spots.forEach(({ x, y, w, h }, i) => { const one = cart(looks, w, h, CANDY[i % CANDY.length], '#fff6ec', false).all; one.position.set(x, y, 0.030); rack.add(one); slots[i] = one; }); hide(blank, !!empty); if (empty) blank.position.set(empty.x, empty.y, 0.05); },
    /** 章 i の部屋にする。f は、表紙から入る道のり、または、机へ出る道のり（0〜1） */
    set(i: number, mind: Mind, { enter = -1, leave = -1, shown = 0, tale = 0, pick = -1, slim = false }: Frame) {
      const flip = i === 3, side = flip ? -1 : 1, { time, swap } = mind, near = leave >= 0; room.scale.x = side; looks.me.side.value = side; looks.me.time.value = time; hide(room, true); hide(plain, true); hide(door.all, false);
      const mood = [MOODS.morning, MOODS.morning, MOODS.noon, MOODS.dusk, MOODS.night, MOODS.night][i], tone = i === 2 ? toneOf(shown) : null, turn = enter >= 0 && i > 1 ? 1 - clamp(enter * 1.7 - 0.2) : 0, light = sun.set(looks, mood, { b: MOODS.morning, k: turn, side, extra: tone ? { color: tone, much: 0.55 * (1 - turn) } : undefined }); win.sky(mood.sky, MOODS.morning.sky, turn); win.own.time.value = time; win.own.shown.value = i === 2 && works(shown) ? 1 : 0; if (i === 2) { const art = works(shown); if (art) win.own.picture.value = art; }
      // カーテン：作品を替えるときと、花を触ったときに閉まる
      const t = mind.at('curtain'), change = swap < 1.0 ? ramp(0, 0.34, swap) * (1 - ramp(0.44, 0.98, swap)) : 0, spook = i === 2 && t >= 0 ? ramp(0.35, 1.0, t) * (1 - ramp(2.45, 3.05, t)) : 0, shut = i === 2 ? Math.max(change, spook) : 0; cur.hang(shut, time, i === 2 ? change * 0.6 + 0.4 * spook : 0); const loose = spook > 0 ? ramp(0.05, 0.35, t) * (1 - ramp(3.0, 3.3, t)) : 0; cur.pair[1].tie.rotation.z += loose * 1.2; cur.pair[1].tie.position.y -= loose * 0.16; const peep = i === 2 && t >= 0 ? ramp(1.0, 1.4, t) * (1 - ramp(2.2, 2.5, t)) : 0; looks.me.shade.value = [PANE.x + 0.66 - 0.18 * ramp(0.9, 2.3, t), PANE.y + 0.04 + 0.02 * Math.sin(time * 4), peep > 0.02 ? 1.02 * mix(0.9, 1, peep) : 0];
      // 腰かけの戸棚：いちばん左だけ、ひとりでに開く
      const c = i === 1 ? mind.at('closet') : -1, ajar = c < 0 ? 0.06 * (i === 1 ? mind.look('closet') : 0) : mind.calm ? 0 : ramp(0.0, 0.9, c) * (1 - ramp(2.10, 2.24, c)); fur.doors[0].rotation.y = -ajar * 1.05; hide(old.all, ajar > 0.004); old.peek(ajar, time);
      fur.cushions.forEach((one, k) => { const moved = k > 1 ? MOVED[i]?.[k - 2] : null, home = PILLOWS[k]; one.position.set(...(moved?.[0] ?? home.at)); one.rotation.set(...(moved?.[1] ?? home.turn)); });
      hide(shelf, i === 2 && !slim); if (i === 2) stickers.forEach((one, k) => { const art = works(k), on = k === pick, up = on ? 1 : 0, { x, y } = SHELF[k]; if (art && !one.all.userData.dressed) { one.dress(art, FRONT_WORKS[k].focus); one.all.userData.dressed = true; } const lift = (one.all.userData.up = mix(one.all.userData.up ?? up, up, mind.calm ? 1 : 0.18)) as number; one.all.position.set(x, y + 0.045 * lift + (lift > 0.02 ? 0.004 * Math.sin(time * 2.4) : 0), 0.235 + 0.05 * lift); one.all.rotation.set(-0.10 * (1 - lift), 0, on ? 0.03 * Math.sin(time * 1.6) : 0); });
      hide(cord.all, i === 1 && !slim); hide(rack, i === 3 && !slim); hide(roll.all, i === 3 && !slim); hide(blank, i === 3); hide(stars.all, i >= 4); looks.me.stars.value = i >= 4 ? 1 : 0; // 題名は、戸をくぐったあとで、ふくらんで出る（戸口から、字の切れ端だけが見えないように）
      const puff = enter < 0 ? 1 : ramp(0.17, 0.42, enter); titles.forEach((one, k) => { if (one) { hide(one, k === i && puff > 0.01); one.scale.setScalar(Math.max(0.01, puff + 0.16 * Math.sin(puff * Math.PI))); } });
      if (i === 3) { const art = covers(tale); roll.shown.value = art ? 1 : 0; if (art) roll.picture.value = art; slots.forEach((one, k) => { const on = k === pick ? 1 : 0, lift = (one.userData.up = mix(one.userData.up ?? on, on, mind.calm ? 1 : 0.2)) as number; one.position.z = 0.030 + 0.075 * lift; one.rotation.x = -0.05 * (1 - lift); }); const b = mind.at('blank'), out = b < 0 ? 0.10 * mind.look('blank') : ramp(0, 0.7, b) * (1 - ramp(5.7, 6.2, b)); blank.rotation.set(-0.16 + 0.1 * out, 0, 0.10 - 0.30 * out); blank.position.z = lean + 0.30 * out; }
      if (enter >= 0 && enter < (i === 1 ? 0.42 : 0.35)) hide(me.all, false); else act(enter >= 0 && i === 1 ? arriving(mind, enter) : near ? closing(mind, leave) : i === 2 ? drawing(mind) : i === 3 ? lying(mind) : i === 4 ? texting(mind) : seated(mind), nook, time);
      const s = i === 4 && !near ? mind.at('selfie') : -1; if (s > 1.6) taken = true; hide(card.all, i >= 4 && taken); if (taken) card.fly(s < 0 ? 9 : mind.calm ? 2.6 : s, [me.all.position.x - 0.36 * SIZE, 1.24 * SIZE, 0.36 + 0.40 * SIZE]);
      if (i >= 4) { hand.set(0, 0.86 * SIZE, 0.36 + 0.42 * SIZE); this.out([me.all.position.x, hand.y + 0.18, me.all.position.z + 0.44], v); sun.phone.position.copy(v); if (near) sun.phone.intensity *= mix(1, 0.75, clamp(leave * 2)); }
      return light;
    },
    /** 表紙の、戸口のまわりだけにする */
    outside(mind: Mind, k: number) { hide(room, false); hide(plain, false); hide(door.all, true); const light = sun.set(looks, MOODS.porch); if (k < 0.42) act(peeking(mind, k), door.all, mind.time, 0.90); else hide(me.all, false); return light; },
    /** 何も置いていない所にする（写真を撮るとき） */
    nothing(mood: Mood) { hide(room, false); hide(plain, false); hide(door.all, false); looks.me.side.value = 1; looks.me.shade.value = [0, 0, 0]; return sun.set(looks, mood); },
    /** 閉めたカーテンだけを残す（ページの切り替えに使う絵を撮るとき） */
    veil(on: boolean) { room.scale.x = 1; hide(room, on); hide(box.all, !on); nook.children.forEach(one => hide(one, !on || one === cur.all)); cur.pair.forEach((one, i) => { hide(one.tie, !on); hide(one.all, !on || i === 0); }); if (on) { nook.scale.setScalar(1); nook.position.x = 0; cur.hang(1, 0, 0); } },
    /** 覚えていることを忘れる（組み立ての下見で動かした分） */
    fresh() { taken = false; },
    drop() { [box, win, cur, fur, door, old, me, roll, cord, stars, card].forEach(one => one.drop()); stickers.forEach(one => { discard(one.all); one.drop(); }); [rack, blank, phone, play, arrow].forEach(discard); },
  };
}
export type Rooms = ReturnType<typeof rooms>;
