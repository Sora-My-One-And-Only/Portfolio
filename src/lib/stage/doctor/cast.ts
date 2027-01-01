import type { DoctorEgg } from '../../doctor/link';
import { mix, ramp } from '../maths';
import { crawl, drinker, peeker, sleepless, sleeve, TRAIL } from './acts';
import { stand, type Eyes, type Hare, type Wear } from './hare';
import { bed } from './kit';
import type { Outside } from './outside';
import { dice, plate, tone, type Mat } from './plate';
import { count, dot, hit, MANY_CLOTHS, nod, press, pump, ring, row, spike, swing, WAVES, wire, type Beats, type Pens, type Tick } from './pulse';
import type { Room } from './rooms';
import type { Sign, Spot } from './signs';
import type { Xrays } from './xray';

export interface Scene { pens: Pens; now: Tick; time: number; alone: boolean; at(egg: DoctorEgg): number; look(egg: DoctorEgg): number }
const blink = (time: number, seed: number): Eyes => ((time * 0.21 + seed * 0.37) % 1 < 0.03 ? 'shut' : 'x'), flick = (time: number, by = 14) => Math.floor(time * by) % 2;
const begin = ({ pad, glow, w, h }: Pens, back: HTMLCanvasElement) => { glow.globalAlpha = 1; dot(glow, 0, 0, w, h, '#000'); pad.globalAlpha = 1; pad.drawImage(back, 0, 0); };
/** 垂れた線（管やコード） */
function cord(pad: CanvasRenderingContext2D, [x0, y0]: Spot, [x1, y1]: Spot, sag: number, m: Mat) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) + sag); for (const [o, t] of [[1, 1], [0, 5.4]]) for (let i = 0; i <= n; i++) { const k = i / n, x = mix(x0, x1, k), y = mix(y0, y1, k) + sag * 4 * k * (1 - k); dot(pad, x - 1, y + o, 2, 2, tone(m, t)); } }
const parts = new Map<string, HTMLCanvasElement>();
const part = (name: string, w: number, h: number, draw: (p: ReturnType<typeof plate>) => void, edge = true) => { let art = parts.get(name); if (!art) { const p = plate(w, h); draw(p); parts.set(name, art = p.paint({ edge: edge ? '#0b0923' : undefined })); } return art; };

const STEADY: Beats = { at: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1] };
/** 作品ごとの脈と、待っているうさぎの身なり：長い詠唱・重い鎧の間合い・二つ続き・階段・細かい粒 */
export const PATIENTS: { beats: Beats; look: Partial<Hare> & { wear: Wear } }[] = [
  { beats: { at: [0.4, 0.4, 0.6, 0.1, 0.1, 0.1, 1], hold: 2 }, look: { wear: 'witch', gown: 'rose', ears: [-1.2, 1.2] } }, { beats: { at: [0.9, 0, 0.9, 0, 0.9, 0, 1] }, look: { wear: 'knight', gown: 'case' } },
  { beats: { at: [0.7, 0.7, 0, 0.7, 0.7, 0, 1] }, look: { wear: 'band', gown: 'red' } }, { beats: { at: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1], climb: true }, look: { wear: 'builder', gown: 'gold' } }, { beats: { at: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 1], rush: true }, look: { wear: 'goggles', gown: 'mint' } },
];

/** 夜の病院の外（表紙）と、朝の外（お礼）。章のあいだは、窓が踊る背景になる。p は、いまの章。land は、窓が線に降りた所と勢い */
export function street(s: Scene, out: Outside, p: number, land: Spot | null, main: boolean) {
  const { pens, now, time, alone } = s, { pad, glow, w, h } = pens, day = ramp(1.2, 4.8, p), y = out.floor + 15, c = main ? 1 - ramp(0.03, 0.42, p) : 0, e = main ? ramp(4.62, 5, p) : 0, beat = now.n === 6 ? hit(now.k, 4) : 0;
  begin(pens, out.night); if (day > 0) { pad.globalAlpha = day; pad.drawImage(out.dawn, 0, 0); pad.globalAlpha = 1; }
  // 病棟の灯りは、2 拍ごとに、どこかの部屋でついたり消えたりする
  if (day < 1 && out.panes.length) for (let j = 0; j < 3; j++) { const n = Math.floor(now.all / 2) + j * 31, one = out.panes[(n * 7 + j * 5) % out.panes.length], on = dice(n, j) > 0.5; pad.globalAlpha = 1 - day; dot(pad, one.x, one.y, one.w, one.h, tone(on ? 'gold' : 'sky', on ? 5.4 : 1.2)); if (on) dot(pad, one.x, one.y, one.w, 3, tone('gold', 3.6)); dot(pad, one.x + 6, one.y, 1, one.h, tone('brick', 2)); pad.globalAlpha = 1; }
  const [sx, sy] = [out.roof[0], out.roof[1] - 21]; glow.globalAlpha = (1 - day) * (0.35 + 0.5 * beat); dot(glow, sx - 9, sy - 9, 18, 18, tone('rose', 5)); glow.globalAlpha = 1;
  const hx = alone ? w - 74 : Math.round(w * 0.75), bx = (alone ? -8 : 22) - (1 - c) * 150, by = h - 7;
  if (c > 0.5) {
    if (beat > 0.05) for (const r of [17, 11, 5]) { pad.globalAlpha = 0.16 * beat; dot(pad, hx - r, y - 78, r * 2, 92, tone('case', 6)); pad.globalAlpha = 1; }
    const { x, struck } = row(pens, mix(-14, bx + 84, c), mix(w + 14, hx - 12, c), y, 15, now, STEADY); if (now.n < 7 && !struck) count(pens, now.n, x, y - 32 - 5 * hit(now.k, 6)); else if (struck) count(pens, 6, hx, y - 38 - 6 * hit(now.k, 5), tone('leaf', 7));
  } else { const [lx, lk] = land ?? [0, 0], group = e > 0.9 && now.n === 6 ? hit(now.k, 3) : 0; wire(pens, -2, w + 2, x => y + (lk > 0.02 ? spike((x - lx) / 1.7) * lk * 17 : 0) + (group > 0.03 ? spike(((x + 14) % 46) - 23) * group * 9 : 0), 'leaf', { t: 6.4 }); if (lk > 0.05) ring(pens, lx, y, 1 - lk); }
  if (c > 0) {
    pump(pens, hx, y + (1 - c) * 60, alone ? 11 : 13, beat); if (beat) ring(pens, hx, y, now.k * 1.15);
    pad.drawImage(part('bed', 100, 62, q => bed(q, 4, 58, 76, 'back')), Math.round(bx) - 4, by - 58); stand(pad, { pose: 'bed', thermo: true, bob: nod(now), eyes: beat > 0.3 ? 'wide' : blink(time, 1), ears: beat > 0.3 ? [-0.3, 0.4] : undefined }, bx + 34, by - 20); pad.drawImage(part('quilt', 100, 62, q => bed(q, 4, 58, 76, 'front')), Math.round(bx) - 4, by - 58);
    const { cloth, away } = sleeve(s.at('sleeve'), MANY_CLOTHS), shy = s.look('sleeve') > 0 ? flick(time, 18) * 2 : 0; press(pens, w - (alone ? 46 : 70), h - 9, swing(now), cloth, away + (1 - c) * 190 + shy);
  }
  if (e > 0) {
    const all: (Partial<Hare> & { wear: Wear })[] = [{ wear: 'none' }, ...PATIENTS.map(one => one.look), { wear: 'doctor' }], list = alone ? all.slice(0, 5) : all, from = alone ? 0.10 : 0.45, to = alone ? 0.74 : 0.86;
    list.forEach((one, i) => { const k = Math.min(1, Math.max(0, e * 1.7 - i * 0.1)), x = mix(w * 0.80, w * (from + (to - from) * i / (list.length - 1)), k), walk = k < 1 ? Math.abs(Math.sin(k * Math.PI * 4)) * 9 : 0, up = k < 1 ? walk : now.n === 6 ? 9 * Math.sin(Math.PI * Math.min(1, now.k * 1.4)) : 0; if (k <= 0) return; stand(pad, { ...one, pose: up > 1 ? 'jump' : (Math.floor(now.all) + i) % 2 ? 'wave' : 'stand', bob: nod(now), eyes: one.wear === 'none' && now.n > 5 ? 'happy' : blink(time, i) }, x, h - 8 - (i % 2) * 5 - up); if (k >= 1 && now.n >= 6) { const a = (now.n - 6 + now.k) / 2; if (a < 0.9) pump(pens, x + 4, h - 74 - (i % 2) * 5 - a * 26, a < 0.7 ? 4 : 2, 0); } });
    const { away, head } = peeker(s.at('intern')); if (head > 0) stand(pad, { pose: 'stand', wear: 'intern', flip: true, ears: [-0.5, 0.1] }, w + 30 - 46 * head, h - 4); press(pens, w - (alone ? 26 : 42), h - 14, Math.floor(now.all) % 2 ? -1 : -0.4, sleeve(-1, MANY_CLOTHS).cloth, (1 - e) * 190 + away + (s.look('intern') > 0 ? flick(time, 18) * 2 : 0), false);
  }
}

const INKS: Mat[] = ['leaf', 'day', 'gold', 'rose'];
/** 診察室：4 本の波形は、左から右へ、描き直されながら流れていく */
export function ward(s: Scene, room: Room, rows: Sign[]) {
  const { pens, now, time } = s, { pad } = pens, { patient, locker, plug, wire: chest } = room.spots, hot = rows.some(one => one.hot); begin(pens, room.back);
  const z = sleepless(s.at('locker')), [lx, ly] = [locker[0], locker[1] + 4], shake = s.look('locker') > 0 && !z ? flick(time, 16) : 0;
  if (z?.seen) stand(pad, { pose: z.jump ? 'jump' : now.n % 2 ? 'wave' : 'stand', wear: 'samurai', gown: 'red', bob: nod(now), ears: [-0.3, 0.3] }, lx + z.x, ly - 2 - z.up); if (room.door) pad.drawImage(room.door, Math.round(lx) - 14 + shake, ly - 57, Math.max(4, Math.round(28 * (1 - 0.86 * (z?.open ?? 0)))), 52);
  cord(pad, chest, plug, 10, 'mint'); stand(pad, { pose: 'bed', thermo: !hot, bob: nod(now), eyes: hot ? 'wide' : blink(time, 2), ears: hot ? [-0.25, 0.3] : undefined }, ...patient); if (room.front) pad.drawImage(room.front, 0, 0);
  rows.forEach((one, j) => { const [x0, x1, y, tall] = [one.x + 3, one.x + one.w * 0.70, one.y + one.h * 0.63, one.h * (one.hot ? 0.36 : 0.27)], span = x1 - x0, head = (time * 44 + span * 0.62) % span; if (one.hot) { pad.globalAlpha = 0.16; dot(pad, one.x, one.y, one.w, one.h, tone(INKS[j], 5)); pad.globalAlpha = 1; } const age = (x: number) => (((head - (x - x0)) % span) + span) % span; wire(pens, x0, x1, x => y + WAVES[j](time + 60 - age(x) / 44) * tall, INKS[j], { t: j === 1 ? 5.2 : 6.2, dark: false, shine: one.hot ? 1 : 0.6, fade: x => { const a = age(x); return a > span - 8 ? 0 : 1 - a / span * 0.7; } }); });
}

/** 広間：名前を呼ばれた 1 羽から、監護仪へ線がつながる。監護仪の下の細い画面に、その作品の脈が打つ */
export function lounge(s: Scene, room: Room, shot: Sign | undefined, seats: Sign[], since: number) {
  const { pens, now, time } = s, { pad, glow } = pens, { bench, bell, strip } = room.spots, n = Math.max(0, seats.findIndex(one => one.on)), beat = now.n === 6 ? hit(now.k, 4) : 0; begin(pens, room.back);
  const xs = seats.map(one => one.x + one.w / 2), mine = xs[n] ?? bench[0], up = since < 0.45 ? 15 * Math.sin(Math.PI * since / 0.45) : now.n === 6 ? 6 * Math.sin(Math.PI * Math.min(1, now.k * 1.5)) : 0;
  if (shot) { const [x0, x1] = [strip[0] + 5, strip[0] + shot.w - 15]; row(pens, x0, x1, strip[1], 7, now, PATIENTS[n].beats); pump(pens, x1 + 7, strip[1], 4, beat); cord(pad, [shot.x + shot.w / 2, shot.y + shot.h + 27], [mine, bench[1] - 14 - up], 4, 'case'); }
  xs.forEach((x, i) => { const own = i === n, look = PATIENTS[i].look, hot = seats[i].hot && !own; stand(pad, { ...look, pose: own && up > 2 ? 'jump' : 'sit', bob: own || i % 2 === now.n % 2 ? nod(now) : 0, eyes: own ? (beat > 0.4 ? 'happy' : blink(time, i)) : hot ? 'wide' : blink(time, i + 3) }, x, bench[1] - (own ? up : hot ? 2 : 0), !own && !hot); });
  const t = s.at('bell'), down = t >= 0 && t < 0.5; dot(glow, bell[0] - 3, bell[1] - 3, 6, 6, tone('red', down || s.look('bell') > 0 ? 6 : 2 + 2 * beat)); if (down) dot(pad, bell[0] - 3, bell[1] - 4, 6, 2, tone('red', 2)); else if (s.look('bell') > 0) dot(pad, bell[0] - 3, bell[1] - 4, 4, 2, tone('red', 7));
}

/** 小さな虫：とげの付いた、まるい体 */
function bug({ pad, glow }: Pens, x: number, y: number, flat: number, step: number) { const art = part(flat > 0.5 ? 'splat' : `bug${step}`, 17, 15, p => { if (flat > 0.5) { p.oval(8, 11, 6, 2, 'rose', 4); return; } for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + step * 0.4; p.seg(8, 7, 8 + Math.cos(a) * 6, 7 + Math.sin(a) * 5.4, 0.7, 'rose', 4.6); } p.oval(8, 7, 4.2, 3.8, 'rose', 4.4, 1.4); p.box(6, 6, 1, 2, 'cloth', 7); p.box(9, 6, 1, 2, 'cloth', 7); }); pad.drawImage(art, Math.round(x) - 8, Math.round(y) - 7); if (flat < 0.5) dot(glow, x - 2, y - 2, 4, 4, tone('rose', 3)); }
/** 放射線の部屋：記事の数だけの写真。虫が渡り歩いた写真は、横にずれて乱れる */
export function reading(s: Scene, room: Room, films: Sign[], xray: Xrays) {
  const { pens, now, time } = s, { pad } = pens, t = s.at('bug'), run = crawl(t), { doctor, bug: home } = room.spots; begin(pens, room.back);
  const place = (i: number): Spot => (i < 0 || !films[i] ? home : [films[i].x + films[i].w / 2, films[i].y + films[i].h / 2]), hurt = run && run.hit < 0.3 ? run.been : [];
  films.forEach((one, i) => {
    const up = one.on ? 3 : one.hot ? 1 : 0, [x, y, a, b] = [Math.round(one.x) + 1, Math.round(one.y) + 2 - up, Math.round(one.w) - 2, Math.round(one.h) - 4], art = xray.get(i, a - 4, b - 5); if (one.on) dot(pad, x - 1, y - 1, a + 2, b + 2, tone('red', 5)); dot(pad, x, y, a, b, tone('tile', 1));
    if (art) { if (!hurt.includes(i)) pad.drawImage(art, x + 2, y + 3); else for (let j = 0; j < art.height; j += 2) { const by = Math.round((dice(j + i * 9, Math.floor(time * 9)) - 0.5) * 9), from = Math.max(0, -by), wide = art.width - Math.abs(by); pad.drawImage(art, from, j, wide, 2, x + 2 + Math.max(0, by), y + 3 + j, wide, 2); } }
    dot(pad, x + a / 2 - 5, y - 2, 10, 5, tone('ink', 1)); dot(pad, x + a / 2 - 4, y - 2, 8, 4, tone('steel', one.on ? 7 : 5)); dot(pad, x + a / 2 - 4, y + 1, 8, 1, tone('steel', 3));
  });
  const [ex, ey] = place(TRAIL[TRAIL.length - 1]), chase = run ? ramp(1.9, 2.6, t) - ramp(4.5, 5.1, t) : 0, dx = mix(doctor[0], ex - 20, films.length ? chase : 0), hop = chase > 0 && chase < 1 ? Math.abs(Math.sin(chase * Math.PI * 3)) * 6 : 0;
  if (chase > 0) { // はさみ板で、ぱしん
    const a = run!.hit < -0.16 ? -1.5 : run!.hit < 0 ? mix(-1.5, 0.15, (run!.hit + 0.16) / 0.16) : 0.15, [hx, hy] = [dx + 15, doctor[1] - 34 - hop], tx = hx + Math.cos(a) * 12; stand(pad, { pose: 'stand', wear: 'doctor', bob: nod(now) }, dx, doctor[1] - hop); const p = part(`pad${a.toFixed(1)}`, 40, 44, q => { q.seg(8, 22, 8 + Math.cos(a) * 12, 22 + Math.sin(a) * 12, 1.4, 'wood', 5); q.seg(8 + Math.cos(a) * 13, 22 + Math.sin(a) * 13, 8 + Math.cos(a) * 25, 22 + Math.sin(a) * 25, 5, 'cloth', 6, 1); }); pad.drawImage(p, Math.round(hx) - 8, Math.round(hy) - 22); if (run!.hit > 0 && run!.hit < 0.3) ring(pens, (tx + ex) / 2, ey, run!.hit / 0.3, 'gold');
  } else stand(pad, { pose: 'point', wear: 'doctor', bob: nod(now) }, ...doctor);
  if (!run) bug(pens, home[0], home[1] - (s.look('bug') > 0 ? flick(time, 10) * 2 : 0), 0, flick(time, 2.5)); else if (run.hit < 1.5) { const [a, b] = [place(run.from), place(run.to)], k = run.k; if (run.hit < 0) bug(pens, mix(a[0], b[0], k), mix(a[1], b[1], k) - Math.sin(Math.PI * k) * 9, 0, flick(time, 12)); else bug(pens, ex, Math.min(ey + 420 * Math.max(0, run.hit - 0.3) ** 2, pens.h - 6), 1, 0); }
}

/** 喫茶：桃色の灯りの看板は、カップの形。湯気の代わりに、心電線が立ちのぼる */
export function bar(s: Scene, room: Room, busy: boolean) {
  const { pens, now, time } = s, { pad, glow } = pens, { stool, cup, keeper, steam, sign, bar: top } = room.spots, state = drinker(s.at('coffee')), buzz = state === 'buzz'; begin(pens, room.back);
  pad.save(); pad.beginPath(); pad.rect(0, 0, pens.w, top[1] - 1); pad.clip(); stand(pad, { pose: 'stand', wear: 'barista', gown: 'wood', bob: nod(now), eyes: blink(time, 5) }, ...keeper); pad.restore();
  const neon = part('neon', 44, 34, p => { p.seg(8, 14, 30, 14, 1, 'rose', 6); p.seg(8, 14, 10, 27, 1, 'rose', 6); p.seg(30, 14, 28, 27, 1, 'rose', 6); p.seg(10, 27, 28, 27, 1, 'rose', 6); p.seg(31, 16, 36, 17, 1, 'rose', 6); p.seg(36, 17, 36, 22, 1, 'rose', 6); p.seg(36, 22, 30, 24, 1, 'rose', 6); p.seg(4, 31, 35, 31, 1, 'gold', 6); }, false), [x, y] = [Math.round(sign[0]) - 20, Math.round(sign[1]) - 14], quick = busy || buzz ? 4 : 1; pad.drawImage(neon, x, y); glow.drawImage(neon, x, y);
  wire(pens, x - 14, x + 54, u => y + 4 + spike((((u - x) - (time * 34 * quick)) % 34 + 34) % 34 - 17) * (quick > 1 ? 10 : 7), 'leaf', { t: 6.4, dark: false });
  for (let i = 0; i < 5; i++) for (const [a, b, many] of [[...steam, 1], [cup[0], cup[1] - 7, state === 'calm' ? 0.8 + s.look('coffee') : 0]] as const) { const k = (time * 0.45 + i / 5) % 1; if (many <= 0 || (many < 1 && i > 2)) continue; pad.globalAlpha = 0.55 * (1 - k); dot(pad, a + Math.sin(k * 7 + i) * 2.4, b - k * 19, k < 0.5 ? 2 : 3, 2, tone('cloth', 6)); pad.globalAlpha = 1; }
  const shiver = buzz ? flick(time, 26) * 2 - 1 : 0, ears: Spot | undefined = buzz ? [-0.05 + shiver * 0.1, 0.05 - shiver * 0.1] : undefined;
  if (state === 'asleep') { stand(pad, { pose: 'sleep', eyes: 'shut', ears: [-1.4, 1.4], bob: Math.floor(time) % 2 }, stool[0] + 4, top[1] + 13); for (let i = 0; i < 2; i++) { const k = (time * 0.4 + i / 2) % 1, [a, b, z] = [stool[0] + 18 + k * 12, top[1] - 22 - k * 22, i ? 5 : 4]; dot(pad, a, b, z, 1, '#fff'); for (let j = 1; j < z - 1; j++) dot(pad, a + z - 1 - j, b + j, 1, 1, '#fff'); dot(pad, a, b + z - 1, z, 1, '#fff'); } }
  else stand(pad, { pose: state === 'drink' ? 'drink' : 'sit', gown: 'case', eyes: buzz ? 'dizzy' : state === 'drink' || state === 'fade' ? 'shut' : blink(time, 7), bob: state === 'fade' ? 2 : nod(now), ears }, stool[0] + shiver, stool[1]);
  if (state !== 'drink') { const [a, b] = [Math.round(cup[0]) + (s.look('coffee') > 0 && state === 'calm' ? flick(time, 14) : 0), Math.round(cup[1])]; dot(pad, a - 5, b - 8, 11, 9, '#0b0923'); dot(pad, a - 4, b - 7, 8, 7, tone('cloth', 6)); dot(pad, a - 4, b - 7, 8, 1, tone('wood', state === 'calm' ? 2 : 6)); dot(pad, a + 4, b - 5, 2, 3, tone('cloth', 5)); }
}

/** 彩蛋のある所（ドット）と、押せる広さ。mouth は、台詞の出る所 */
export function restOf(egg: DoctorEgg, w: number, h: number, room: Room | null, talk: { mine?: number } = {}): { at: Spot; r: number; mouth: Spot } {
  const p = room?.spots; if (egg === 'sleeve') return { at: [w - 24, h - 35], r: 19, mouth: [w - 60, h - 64] }; if (egg === 'intern' || !p) return { at: [w - 20, h - 40], r: 17, mouth: [w - 56, h - 74] };
  if (egg === 'locker') return { at: [p.locker[0], p.locker[1] - 26], r: 19, mouth: [p.locker[0] - 38, p.locker[1] - 62] }; if (egg === 'bell') return { at: [p.bell[0], p.bell[1]], r: 10, mouth: [talk.mine ?? p.bench[0], p.bench[1] - 58] };
  if (egg === 'bug') return { at: [p.bug[0], p.bug[1]], r: 9, mouth: [p.doctor[0] + 8, p.doctor[1] - 66] }; return { at: [p.cup[0], p.cup[1] - 4], r: 10, mouth: [p.stool[0], p.stool[1] - 56] };
}
