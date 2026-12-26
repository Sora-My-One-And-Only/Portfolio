import { CircleGeometry, Group, Mesh, OrthographicCamera, Scene } from 'three';
import { clamp, dice, mix, ramp } from '../maths';
import type { View } from '../views';
import { GALLOP } from './horse';
import { belt, crest, cutout, fir, grass, ground } from './land';
import { plates } from './plates';
import { flat, INK, light } from './print';
import type { Mount } from './ridge';

/** 床の高さ・車輪の太さ（m） */
export const FLOOR = 0.82; const [WHEEL, DRIVER] = [0.38, 0.74];
function wheel(r: number, spokes: number, tone: 'ink' | 'red') { const p = plates(); p.round(tone, 0, 0, r, r * 0.83); p.round('sun', 0, 0, r * 0.86, r * 0.825); p.round(tone, 0, 0, r * 0.26); for (let i = 0; i < spokes; i++) { const a = i / spokes * 6.283; p[tone].bar([0, 0], [Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88], r * 0.115, r * 0.075); } if (spokes > 9) p.round(tone, 0, 0, r * 0.88, r * 0.56, 0.4, 1.7); p.round('sun', 0, 0, r * 0.07); return p.group(0.01); }
/** 台車：車輪 2 つと、横の枠 */
function bogie(x: number) { const root = new Group(), p = plates(); p.box('ink', -0.98, 0.34, 0.98, 0.45); p.box('ink', -0.22, 0.30, 0.22, 0.74); for (const s of [-1, 1]) { p.ink.bar([0.18 * s, 0.70], [0.92 * s, 0.46], 0.075); p.box('ink', 0.62 * s - 0.11, 0.26, 0.62 * s + 0.11, 0.50); p.box('rust', 0.62 * s - 0.055, 0.33, 0.62 * s + 0.055, 0.43); } p.box('rust', -0.17, 0.47, 0.17, 0.50); p.box('rust', -0.17, 0.55, 0.17, 0.58); const wheels = [-0.62, 0.62].map(at => { const one = wheel(WHEEL, 8, 'ink'); one.position.set(at, WHEEL, -0.2); root.add(one); return one; }); root.add(p.group()); root.position.x = x; return { root, wheels }; }
/** 貨車の、屋根と床下。long は長さ（m）、top は、屋根の下の高さ。車体は、画面の部品（文章と絵）が受け持つ */
function boxcar(long: number, last: boolean) {
  const root = new Group(), roof = new Group(), p = plates(), q = plates(), e = long / 2; p.box('ink', -e, FLOOR - 0.17, e, FLOOR + 0.02); p.box('rust', -e + 0.06, FLOOR - 0.055, e - 0.06, FLOOR - 0.03);
  for (const s of [-1, 1]) { p.ink.bar([s * (e - 1.7), FLOOR - 0.16], [s * 0.85, 0.34], 0.035); p.box('ink', s * 0.85 - 0.05, 0.30, s * 0.85 + 0.05, FLOOR - 0.1); p.box('ink', s > 0 ? e : -e - 0.30, FLOOR - 0.15, s > 0 ? e + 0.30 : -e, FLOOR - 0.03); p.box('ink', s * (e + 0.24) - 0.09, FLOOR - 0.24, s * (e + 0.24) + 0.09, FLOOR + 0.05); p.ink.bar([s * (e - 0.12), FLOOR - 0.1], [s * (e - 0.12), 0.30], 0.035); p.ink.bar([s * (e - 0.42), FLOOR - 0.1], [s * (e - 0.42), 0.30], 0.035); p.box('ink', s > 0 ? e - 0.44 : -e + 0.10, 0.28, s > 0 ? e - 0.10 : -e + 0.44, 0.33); }
  p.ink.bar([-0.85, 0.34], [0.85, 0.34], 0.035);
  q.poly('ink', [[-e - 0.14, -0.05], [e + 0.14, -0.05], [e + 0.14, 0.06], [e * 0.5, 0.17], [-e * 0.5, 0.17], [-e - 0.14, 0.06]]); q.box(last ? 'red' : 'rust', -e - 0.10, -0.02, e + 0.10, 0.012);
  if (last) { q.box('ink', -0.95, 0.12, 0.95, 0.60); q.poly('ink', [[-1.10, 0.58], [1.10, 0.58], [1.05, 0.68], [0, 0.76], [-1.05, 0.68]]); for (const x of [-0.72, -0.18, 0.36]) q.box('sun', x, 0.26, x + 0.36, 0.48); q.box('ink', 2.1, 0.10, 2.24, 0.62); q.box('ink', 2.03, 0.60, 2.31, 0.66); }
  else { q.box('ink', -e + 0.2, 0.19, e - 0.2, 0.235); for (let i = 0; i < 9; i++) { const x = mix(-e + 0.5, e - 0.5, i / 8); q.box('ink', x - 0.03, 0.10, x + 0.03, 0.21); } }
  roof.add(q.group()); const carts = [bogie(-e + 1.45), bogie(e - 1.45)]; root.add(p.group(), roof, carts[0].root, carts[1].root); return { root, roof, wheels: carts.flatMap(one => one.wheels) };
}
/** 機関車と炭水車。後ろの端が原点で、左へ進む */
function engine() {
  const root = new Group(), p = plates(), smoke = { x: -11.05, y: 4.05 }; const T = -3.75; // 炭水車の長さ
  p.box('ink', T + 0.25, FLOOR - 0.15, -0.1, FLOOR + 0.05); p.poly('ink', [[T + 0.3, FLOOR], [-0.15, FLOOR], [-0.15, 2.15], [T + 0.3, 2.15]]); p.box('rust', T + 0.45, 1.98, -0.3, 2.02); p.box('rust', T + 0.45, FLOOR + 0.16, -0.3, FLOOR + 0.20); p.poly('dark', [[T + 0.45, 2.12], [-0.5, 2.12], [-0.9, 2.42], [-1.5, 2.56], [-2.3, 2.62], [-2.9, 2.44]]); p.box('ink', -0.35, FLOOR - 0.15, 0.32, FLOOR - 0.03); p.round('rust', -1.95, 1.48, 0.30, 0.255);
  const c = T - 0.25; // 機関室の後ろ
  p.box('ink', c - 7.3, FLOOR - 0.12, c + 0.3, FLOOR + 0.10); p.box('ink', c - 1.95, FLOOR, c, 3.02); p.poly('ink', [[c - 2.25, 3.0], [c + 0.35, 3.0], [c + 0.35, 3.08], [c - 0.9, 3.22], [c - 2.25, 3.10]]); p.box('sun', c - 1.72, 2.02, c - 1.05, 2.72); p.box('sun', c - 0.92, 2.02, c - 0.26, 2.72); p.box('red', c - 1.80, 1.20, c - 0.18, 1.24); p.box('red', c - 1.80, 1.78, c - 0.18, 1.82);
  p.box('ink', c - 6.35, 1.28, c - 1.9, 2.52); p.box('dark', c - 6.35, 2.40, c - 1.95, 2.45); for (const x of [2.6, 3.5, 4.4, 5.3, 6.2]) p.box('rust', c - x, 1.28, c - x + 0.05, 2.52); p.box('ink', c - 7.05, 1.22, c - 6.3, 2.58); p.box('red', c - 7.09, 1.34, c - 7.03, 2.46);
  p.poly('ink', [[c - 6.90, 2.5], [c - 6.50, 2.5], [c - 6.48, 3.06], [c - 6.14, 3.52], [c - 6.40, 3.88], [c - 7.00, 3.88], [c - 7.26, 3.52], [c - 6.92, 3.06]]); p.box('ink', c - 7.06, 3.86, c - 6.34, 3.98); p.box('red', c - 7.22, 3.50, c - 6.18, 3.545);
  p.round('ink', c - 5.35, 2.58, 0.36, 0, 0, Math.PI, 18); p.round('ink', c - 3.25, 2.58, 0.42, 0, 0, Math.PI, 18); p.box('ink', c - 3.33, 2.9, c - 3.17, 3.12); p.box('ink', c - 4.36, 2.5, c - 4.30, 2.92); p.box('ink', c - 3.96, 2.5, c - 3.90, 2.92); p.box('ink', c - 4.40, 2.88, c - 3.86, 2.94); p.poly('sun', [[c - 4.29, 2.62], [c - 3.97, 2.62], [c - 4.06, 2.84], [c - 4.20, 2.84]]);
  p.box('ink', c - 7.62, 2.62, c - 7.0, 3.10); p.round('sun', c - 7.62, 2.86, 0.20, 0, Math.PI / 2, Math.PI * 1.5, 12); p.box('ink', c - 7.3, 2.45, c - 7.15, 2.66); p.box('ink', c - 6.95, 0.42, c - 5.95, 0.98); p.box('rust', c - 6.90, 0.88, c - 6.0, 0.92);
  p.poly('ink', [[c - 7.2, 0.95], [c - 8.25, 0.14], [c - 7.2, 0.14]]); for (let i = 0; i < 5; i++) p.red.bar([c - 7.24, 0.88 - i * 0.02], [c - 8.12 + i * 0.19, 0.17], 0.028); p.ink.bar([c - 6.7, 2.72], [c - 2.0, 2.72], 0.035); root.add(p.group());
  const drivers = [c - 4.55, c - 2.95].map(x => { const one = wheel(DRIVER, 14, 'red'); one.position.set(x, DRIVER, 0.3); root.add(one); return one; }), small = [c - 6.95, c - 5.95, -3.02, -2.22, -1.40, -0.60].map(x => { const one = wheel(WHEEL, 8, 'ink'); one.position.set(x, WHEEL, 0.25); root.add(one); return one; });
  const r = plates(); r.ink.bar([c - 4.55, 0], [c - 2.95, 0], 0.13); r.bone.bar([c - 4.5, 0.03], [c - 3.0, 0.03], 0.022); const rod = r.group(); rod.position.z = 0.6; root.add(rod);
  smoke.x = c - 6.7; return { root, smoke, roll(turn: number) { drivers.forEach(one => { one.rotation.z = turn / DRIVER; }); small.forEach(one => { one.rotation.z = turn / WHEEL; }); rod.position.set(Math.cos(turn / DRIVER) * 0.36, DRIVER + Math.sin(turn / DRIVER) * 0.36, 0.6); } };
}
const [LONG, SPEED] = [46, 6.2];
/** 彩蛋の区切り：ぶつかる・走って戻ってくる・飛び乗る・馬の上に戻る（秒） */
const [HIT, RUNS, LEAP, BACK] = [2.02, 4.3, 6.5, 7.0];

/** 作品：日の中を、右から左へ、貨物列車が走りぬける。車体は画面の部品が受け持ち、屋根・車輪・線路・煙と、わきを駆ける馬を描く。座標は px（左下が原点） */
export function railway(mount: Mount) {
  const scene = new Scene(), camera = new OrthographicCamera(0, 100, 100, 0, -4000, 4000), lamp = light([-0.55, 0.62, 0.30], { cut: [0.22, 0.95] });
  const hills = cutout(), line = crest(90, 14, [[1, 1.7], [3, 1.0], [7, 0.3]], 0.6); ground(hills, line, 90, 0.8, 30); const woods = cutout(), low = crest(70, 6, [[2, 0.6], [5, 0.3]]); ground(woods, low, 70, 0.8, 30); for (let i = 0; i < 24; i++) fir(woods, (i * 2.9 + 1.1 * Math.sin(i * 3.3) + 70) % 70, low(i * 2.9) - 0.4, 2.2 + 2.1 * dice(i, 8), i + 90);
  const back = [belt(hills.done(), flat('#ef8c10'), 90, 3, -900), belt(woods.done(), flat('#cf4a16'), 70, 4, -800)]; back.forEach(one => scene.add(one.root));
  const posts = cutout(); posts.bar([0, -1], [0, 7.4], 0.20, 0.16); for (const y of [6.3, 6.95]) { posts.bar([-0.95, y], [0.95, y], 0.13); for (const x of [-0.8, -0.35, 0.35, 0.8]) posts.bar([x, y], [x, y + 0.26], 0.09); } for (let k = 0; k < 2; k++) for (let i = 0; i < 20; i++) { const sag = (t: number) => 6.56 + k * 0.64 - 3.0 * t * (1 - t); posts.bar([i * 0.9, sag(i / 20)], [(i + 1) * 0.9, sag((i + 1) / 20)], 0.032); } const poles = belt(posts.done(), flat('#d8740c'), 18, 7, -600); scene.add(poles.root);
  const bed = cutout(), edge = crest(LONG, 2, [[3, 0.03], [11, 0.02]]); ground(bed, x => edge(x) - 0.10, LONG, 0.5, 12); for (let i = 0; i < LONG / 0.92; i++) bed.quad([i * 0.92, -0.14], [i * 0.92 + 0.44, -0.14], [i * 0.92 + 0.42, 0.0], [i * 0.92 + 0.02, 0.0]); const track = belt(bed.done(), flat(INK), LONG, 5, -100); scene.add(track.root); const rail = plates(); rail.box('ink', 0, -0.03, 1, 0.045); rail.box('sun', 0, 0.02, 1, 0.045); const rails = rail.group(); rails.position.z = -90; scene.add(rails);
  const weeds = cutout(); grass(weeds, () => 0, LONG, 620, 0.75, 31); const turf = belt(weeds.done(), flat(INK), LONG, 5, 700); scene.add(turf.root); const ties = plates(); for (let i = 0; i < 60; i++) { const x = dice(i, 7) * LONG, y = -0.5 - 1.9 * dice(i, 8), w = 0.3 + 1.2 * dice(i, 9); ties.coal.tri([x, y], [x + w, y + 0.02], [x + w * 0.6, y - 0.07]); } const marks = Array.from({ length: 5 }, () => { const one = ties.group(); one.position.z = 50; scene.add(one); return one; });
  const fleets = new Map<number, ReturnType<typeof boxcar>[]>(), fleet = (long: number) => { if (!fleets.has(long)) fleets.set(long, Array.from({ length: 6 }, (_, i) => { const one = boxcar(long, i === 5); one.root.position.z = -50; scene.add(one.root); return one; })); fleets.forEach((all, key) => { if (key !== long) all.forEach(one => { one.root.visible = false; }); }); return fleets.get(long)!; }, puller = engine(); fleet(8.6); puller.root.position.z = -48; scene.add(puller.root);
  const puffs = Array.from({ length: 30 }, () => { const one = new Mesh(new CircleGeometry(1, 11), flat('#ffc24e')); one.position.z = -700; scene.add(one); return one; });
  const racer = mount('#f3efe6', { coat: '#c4141b', fur: '#f3efe6', hero: true }, lamp), stake = plates(); stake.ink.bar([0, -0.6], [0, 8], 0.30, 0.24); stake.box('ink', -1.1, 6.4, 1.1, 6.62); const post = stake.group(); post.position.z = 640; scene.add(post); racer.horse.root.rotation.y = -Math.PI / 2 + 0.30; scene.add(racer.horse.root);
  /** 彩蛋：よそ見をして、電柱にぶつかり、柱に貼りついたまま連れていかれ、走って追いつく。t は彩蛋の時計（始まっていなければ -1） */
  let [struck, off] = [0, false];
  function act(t: number, { x, w, big, land, beat }: { x: number; w: number; big: number; land: number; beat: number }) {
    const { horse, man } = racer, away = t >= HIT && t < BACK; if (t < HIT || !struck) struck = x; const pole = struck - big * 1.1 + (t - HIT) * w * 0.60; post.visible = t > 0.6 && pole < w * 1.1; post.scale.setScalar(big); post.position.set(pole, land - 4, 640); post.rotation.z = t > HIT ? 0.05 * Math.sin((t - HIT) * 34) * Math.exp(-(t - HIT) * 4) : 0;
    if (away !== off) { off = away; if (away) { scene.add(man.root); man.stand(); } else { horse.frame.add(man.root); man.root.scale.setScalar(1); man.root.rotation.set(0, 0, 0); man.root.position.set(0, 1.60, -0.10); } } horse.crest.rotation.y = away ? 0.55 * ramp(0.3, 0.9, t - HIT) * (1 - ramp(LEAP, BACK, t)) : 0;
    if (!away) { man.ride(beat, 1); const nod = t < 0 || t > BACK ? 0 : ramp(0.05, 0.4, t); man.head.rotation.y = nod * 1.25; man.head.rotation.x *= 1 - nod; if (nod > 0.01) man.pose(man.arms[0], mix(0.72, 2.6, nod), 0.4 * nod, mix(0.8, 1.2, nod)); man.cap.position.y = 0.285 + 0.22 * nod * (1 - ramp(1.5, 1.8, t)); man.cap.rotation.z = 0.35 * nod; return; }
    man.root.scale.setScalar(big); man.root.rotation.set(0, -Math.PI / 2 + 0.30, 0); man.cap.position.y = 0.285; man.cap.rotation.z = 0; man.head.rotation.set(0, 0, 0);
    if (t < RUNS) { const u = t - HIT; man.root.position.set(pole + big * 0.36, land + big * (2.2 - 1.1 * ramp(0.25, 1.3, u)), 665); man.arms.forEach((one, i) => man.pose(one, 1.75, 0.55 + 0.1 * i, 0.35)); man.legs.forEach((one, i) => man.pose(one, 1.25 + 0.2 * i, 0.55, -0.35)); man.head.rotation.x = -0.25; return; }
    const run = ramp(RUNS, LEAP, t), up = clamp((t - LEAP) / (BACK - LEAP)), stride = t * 17; man.root.position.set(mix(mix(w * 1.06, x + big * 1.5, run), x, up), land + big * (mix(0.62 + 0.10 * Math.abs(Math.sin(stride)), 1.60, up) + 1.1 * Math.sin(up * Math.PI)), 665);
    man.legs.forEach((one, i) => man.pose(one, up > 0 ? mix(0.4, 1.2, up) : 1.05 * Math.sin(stride + i * Math.PI), 0.08 + 0.4 * up, -0.35 - 0.55 * Math.max(0, Math.cos(stride + i * Math.PI)))); man.arms.forEach((one, i) => man.pose(one, 2.5 + 0.35 * Math.sin(stride + i * 2), 0.35, 0.25)); man.root.rotation.x = 0.16 * (1 - up);
  }
  const at = { x: 0, y: 0, r: 0 }; let [miles, was] = [0, 0];
  return {
    scene, camera, at,
    /** seats：車体の部品の場所（px。左上が原点）。unitWide：車両 1 両の長さ（m）。rise：地面が、下から上がってくる具合。empty：列車のいない景色だけ */
    draw(view: View, seats: View[], { dt, time, unitWide, spill, rise, empty }: { dt: number; time: number; unitWide: number; spill: number; rise: number; empty: boolean }) {
      const { w, h } = view, first = seats[0], sunk = (1 - rise) * h * 0.55, s = first && first.w > 2 ? first.w / unitWide : h * 0.175, floor = first && first.w > 2 ? h - (first.y - view.y) - first.h : h * 0.30, rail_ = floor - FLOOR * s - sunk; camera.right = w; camera.top = h; camera.updateProjectionMatrix();
      const head = first ? first.x : 0, moved = was && Math.abs(head - was) < w * 3 ? (was - head) / s : 0; was = head; miles += dt * SPEED + Math.max(-0.5, moved) * 0.6; const scaled = (one: { root: Group; slide(m: number, l: number): void }, k: number, y: number, speed: number) => { one.root.scale.setScalar(s * k); one.root.position.y = y; one.slide(miles * speed, -2); };
      scaled(back[0], 0.85, rail_ + s * 1.35, 0.05); scaled(back[1], 0.62, rail_ + s * 0.55, 0.14); scaled(poles, 0.72, rail_, 0.55); scaled(track, 1, rail_, 1); rails.position.set(-10, rail_, -90); rails.scale.set(w + 20, s, 1); scaled(turf, s > 90 ? 0.62 : 0.9, -2 - sunk, 1.75); marks.forEach((one, i) => { const m = miles * 1.25; one.scale.set(s, s, 1); one.position.set(((Math.floor(m / LONG) + i) * LONG - m) * s, rail_, 50); });
      fleet(unitWide).forEach((one, i) => { const seat = seats[i]; one.root.visible = !empty && !!seat; if (!seat) return; const joltY = Math.sin(time * 11 + i * 2.1) * 0.006 * s; one.root.scale.set(s, s, 1); one.root.position.set(seat.x + seat.w / 2, rail_ + joltY * 0.4, -50); one.roof.position.y = seat.h / s + FLOOR; one.wheels.forEach(w_ => { w_.rotation.z = miles / WHEEL; }); });
      puller.root.visible = !empty && !!first; if (first) { puller.root.scale.set(s, s, 1); puller.root.position.set(first.x - 0.55 * s, rail_, -48); puller.roll(miles); }
      const chimney = first && !empty ? { x: first.x - 0.55 * s + puller.smoke.x * s, y: rail_ + puller.smoke.y * s } : { x: -w * 0.35, y: h * 0.72 };
      puffs.forEach((one, i) => { const t = (time * 0.105 + i / puffs.length) % 1, r = s * mix(0.24, 1.15, t ** 0.7) * (0.75 + 0.5 * dice(i, 3)) * clamp((1 - t) * 3.2), x = chimney.x + t * (w * 1.5 + 6 * s) - s * 0.2; one.position.set(x, chimney.y + s * (0.25 + 0.75 * Math.sqrt(t) + 0.34 * Math.sin(i * 2.6 + t * 6)), -700); one.scale.set(Math.max(0.01, r * 1.25), Math.max(0.01, r), 1); one.rotation.z = i + t * 1.2; });
      // わきを駆ける 1 頭。ときどき、少し前へ出る
      const big = h * (s > 90 ? 0.062 : 0.052), x = w * (0.34 + 0.07 * Math.sin(time * 0.31) + 0.02 * Math.sin(time * 0.83)), beat = time / GALLOP.beat, { horse } = racer, land = Math.max(6, h * 0.016) - sunk;
      horse.root.visible = !empty; horse.root.scale.setScalar(big); horse.root.position.set(x, land, 660); horse.go(GALLOP, beat); act(spill, { x, w, big, land, beat }); at.x = x; at.y = h - land - big * 1.45; at.r = big * 1.5;
    },
  };
}
