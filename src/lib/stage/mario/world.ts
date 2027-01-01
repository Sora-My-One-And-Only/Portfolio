import { Euler, Mesh, Quaternion, Vector3 } from 'three';
import { allArticles } from '../../../content/front-page';
import type { MarioWord } from '../../../content/world-words/mario';
import { assetUrl } from '../../asset-url';
import { cap as lid } from '../../mario/cover';
import { type Egg, HOLDS, link, onTouch, say, SIDES, TIERS, WIDE } from '../../mario/link';
import { between, flat, type Frame, home, inside, seen, spanOf, spot, stick } from '../../mario/plan';
import type { Staged } from '../../scene/runner';
import { journey, rest } from '../journey';
import { clamp, ramp } from '../maths';
import { plays, type Turn } from '../plays';
import { practice } from '../practice';
import { flyer, type Seat, seat, trail } from './cap';
import { looks } from './looks';
import { album } from './rack';
import { sheet } from './sheet';
import { type Scene, tricks } from './tricks';
import { type Beat, type Host, type Place, troupe } from './troupe';

const ARTICLES = allArticles('mario').slice(0, SIDES * TIERS);

const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'], LAST = 5;
/** 章が縦に流れる版面での、画布の高さ（窓の高さとの割合）。world-mario.css と、必ずそろえる */
const ROOM = 1.42;
/** 彩蛋ごとの、長さ・ひとこと・動きを減らす設定のときに見せる形・ある章 */
const PLAYS: Record<Egg, Turn<MarioWord>> = {
  cab: { long: 7.7, lines: [['back', 5.2, 7.5], ['round', 0.15, 1.4]], still: [0.1, 3.0], chapter: 0 }, wall: { long: 5.0, lines: [['old', 1.0, 3.6]], still: [1.6, 3.2], chapter: 0 }, case: { long: 6.4, lines: [['pack', 1.3, 5.2]], still: [2.2, 3.4], chapter: 1 }, dance: { long: 4.2, lines: [['dance', 0.4, 3.5]], still: [0.6, 3.0], chapter: 2 },
  spin: { long: 5.8, lines: [['dizzy', 2.7, 5.5]], still: [3.2, 3.2], chapter: 3 }, post: { long: 7.0, lines: [['letter', 1.9, 6.4]], still: [3.0, 4.0], chapter: 4 }, photo: { long: 7.4, lines: [['again', 4.4, 6.8], ['pose', 0.4, 1.9]], still: [3.4, 4.0], chapter: 5 },
};
/** 彩蛋ごとの、押す所：物の置き場所（data-place）の中での、真ん中と広さ（割合） */
const AREAS: Partial<Record<Egg, [number, number, number, number]>> = { cab: [0, -0.10, 0.84, 1.05], case: [0, -0.47, 0.56, 0.60], spin: [0, -0.04, 1.0, 1.0], post: [0, -0.04, 0.92, 1.05], photo: [0, -0.02, 0.72, 1.0] };
/** 帽子をかぶりきるまでは、前のページの絵のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!lid.falling()) last = still(); return last; }; }
/** 帽子が飛んでいるところ：どこから（at の x・y は、紙の上の px。窓が動いても、紙に付いてくるように）・どこへ・かかる秒・高さ・回る数 */
interface Flight { from: Seat | null; to: number; clock: number; span: number; high: number; turns: number }

/** 超级马力欧 奥德赛 の世界：広げた旅の手引きの上を、赤い帽子が飛んでいく。載られたものは、印刷から起き上がって、動きだす */
export const MARIO_SHEET: Staged = {
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_300_000, 1_150_000], chase: Infinity }, async ({ calm, small, gone }) => {
    const paper = await sheet(canvas, small), { renderer, scene, eye } = paper; await rest(); const book = album(), make = await looks(small, paper.env, book.map); await rest();
    const troop = await troupe(make, paper.cast, scene, small, rest), { hosts } = troop, whole = { rise: { value: 1 }, from: { value: new Vector3() }, reach: { value: 99 } }, hat = flyer(make.dressed(whole)), dots = trail(); scene.add(hat.all, dots.all); paper.cast(hat.all, whole); await rest(); const trick = await tricks(make, paper, hosts, hat, small, rest); await rest();
    const root = canvas.closest<HTMLElement>('.world')!, wide = matchMedia(WIDE), acts = plays(PLAYS, onTouch, say, calm), mouse: [number, number] = [0, 0], gaze: [number, number] = [0, 0], move = (event: PointerEvent) => { if (event.pointerType === 'mouse') { mouse[0] = event.clientX / innerWidth * 2 - 1; mouse[1] = event.clientY / innerHeight * 2 - 1; } }; addEventListener('pointermove', move, { passive: true });
    let [W, H, unit, on, next, clock, words, mark, top, blank] = [4, 4, 220, -1, -1, 0, '', null as Element | null, -1, ''], wearer = -1, flight: Flight | null = null, landed = 9, asked = false, drawn = 0, borrowed = false, loose = false, lastFrames: Frame[] = [], printed = false, street: { x: number; y: number; w: number; h: number; cx: number; cy: number; a: number } | null = null, ground: Frame = { x: 2, y: 2, a: 0, z: 1 };
    const [a, b, eyeSeat] = [seat(), seat(), seat()], boxes: { el: HTMLElement; root: HTMLElement; w: number; h: number; place: Place }[] = [], sizes = new Map<number, { els: HTMLElement[]; el: HTMLElement; w: number; h: number }>(), cards = new Map<Host, { el: HTMLElement; x: number; y: number; w: number; h: number }>(), FACE = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0)), REAR = new Quaternion().setFromEuler(new Euler(0.35, 0.5, 0));
    const pinned = () => HOLDS && !calm && wide.matches, inner = (i: number) => [...document.querySelectorAll<HTMLElement>(`#${IDS[i]} :is(.mo-in, .mo-over)`)];

    /** 部品の場所を測る（傾きや拡大を掛ける前の px） */
    function measure() {
      sizes.clear(); cards.clear(); boxes.length = 0; IDS.forEach((_, i) => { const els = inner(i), [el] = els; if (el) sizes.set(i, { els, el, w: el.offsetWidth, h: el.offsetHeight }); });
      hosts.forEach((host, i) => { const page = sizes.get(host.chapter), el = page?.el.querySelector<HTMLElement>(`[data-place="${host.place}"]`); if (!page || !el) return; const r = flat(el, page.el); boxes[i] = { el, root: page.el, w: page.w, h: page.h, place: { x: r.x + r.w / 2 - page.w / 2, y: r.y + r.h / 2 - page.h / 2, w: r.w, h: r.h } }; const card = document.querySelector<HTMLElement>(`#${IDS[host.chapter]} [data-glue]`); if (card) cards.set(host, { el: card, ...flat(card, card.closest<HTMLElement>('.mo-in, .mo-over')!) }); });
      const page = sizes.get(0), figure = page?.el.querySelector<HTMLElement>('.mo-photo-avenue'), art = figure?.querySelector('img'); street = page && figure && art ? { ...flat(art, page.el), cx: flat(figure, page.el).x + figure.offsetWidth / 2, cy: flat(figure, page.el).y + figure.offsetHeight / 2, a: (parseFloat(getComputedStyle(figure).rotate) || 0) * Math.PI / 180 } : null;
    }
    /** 大通りの写真の中の点（割合）が、窓のどこに見えるか */
    const photo = (u: number, v: number): [number, number] => { const page = sizes.get(0); if (!street || !page || !frames0) return [0, 0]; const { x, y, w, h, cx, cy, a: turn } = street, [dx, dy, c, s] = [x + u * w - cx, y + v * h - cy, Math.cos(turn), Math.sin(turn)]; return spot(frames0, cx + c * dx - s * dy - page.w / 2, cy + s * dx + c * dy - page.h / 2); };
    let frames0: Frame | null = null;
    /** 記事の絵を、絵はがきに刷る。棚の章が近づいてから、読みこむ */
    function stock() { if (asked) return; asked = true; ARTICLES.forEach((one, i) => { const art = new Image(); art.decoding = 'async'; art.onload = () => { if (!gone()) book.put(i, art); }; art.src = assetUrl(one.cover); }); }
    /** 帽子を、host から離して、次へ飛ばす */
    const leave = () => { if (wearer < 0) return; const one = hosts[wearer]; one.worn = -1; one.bare = 0; wearer = -1; }, land = (i: number) => { const one = hosts[i]; wearer = i; one.worn = 0; one.speed = 2; troop.seatOf(one, a); one.press.from.value.copy(a.at); landed = 0; };
    const pinTo = (one: Seat) => { const [x, y] = inside(ground, W / 2 + one.at.x * unit, H / 2 - one.at.y * unit); one.at.x = x; one.at.y = y; return one; };
    const throwTo = (to: number, span: number, high = 2.0, turns = 2) => { let from: Seat | null = null; if (wearer >= 0) from = pinTo(troop.seatOf(hosts[wearer], seat())); else if (flight || loose) { from = seat(); from.at.copy(hat.all.position); from.turn.copy(hat.all.quaternion); from.size = hat.all.scale.x; pinTo(from); } leave(); loose = false; dots.begin(); flight = { from, to, clock: 0, span, high, turns }; };

    /** 帽子の 1 コマ。hurry は、急ぎぐあい */
    function carry(dt: number) {
      landed += dt; whole.rise.value = printed ? 0.001 : 1; whole.reach.value = printed ? -1 : 99; if (borrowed) return; if (flight) {
        flight.clock += dt; const k = flight.clock / flight.span; troop.seatOf(hosts[flight.to], b); if (!flight.from) { flight.from = seat(); flight.from.at.set(b.at.x - 1.5, b.at.y + 3.4, 5.5); flight.from.turn.copy(REAR); flight.from.size = b.size * 1.1; pinTo(flight.from); }
        const { from } = flight, [fx, fy] = spot(ground, from.at.x, from.at.y); a.at.set((fx - W / 2) / unit, (H / 2 - fy) / unit, from.at.z); a.turn.copy(from.turn); a.size = from.size;
        hat.fly(a, b, k * k * (3 - 2 * k), flight.high, flight.turns); const [x, y] = inside(ground, W / 2 + hat.all.position.x * unit, H / 2 - hat.all.position.y * unit); if (k > 0.06 && k < 0.95) dots.drop(x, y); hat.spring(0.25, dt, 0, 0.6); if (k >= 1) { const { to } = flight; flight = null; land(to); }
      }
      if (!flight && wearer >= 0) { const one = hosts[wearer]; troop.seatOf(one, a); one.press.from.value.copy(a.at); const squash = calm ? 0 : 0.34 * Math.exp(-landed * 7) * Math.cos(landed * 19); hat.sit(a, squash); if (calm) hat.set(one.mute ? 0 : 1); else hat.spring(one.mute ? 0 : landed > 0.06 ? 1 : 0.2, dt, 0.05 * Math.sin(landed * 1.9) + 0.35 * Math.exp(-landed * 2.4) * Math.sin(landed * 13), 0.16 + 0.05 * Math.sin(landed * 1.4) + 0.5 * Math.exp(-landed * 3)); }
      hat.all.visible = !!flight || wearer >= 0;
    }
    /** ページの部品（かばんの札・箱の中の広告）を、物の面に、遠近をつけて、ぴったり貼る */
    const corner = new Vector3(); function glue(host: Host, f: Frame) {
      const card = cards.get(host), page = sizes.get(host.chapter); if (!card || !page || !host.glue) return; const { on } = host.glue; on.updateWorldMatrix(true, false); const holes: [number, number][] = [];
      const pts = host.glue.at().map(at => { on.localToWorld(corner.set(...at)); corner.z *= host.rise; corner.project(eye); holes.push([(corner.x + 1) / 2, (corner.y + 1) / 2]); const [x, y] = inside(f, holes[holes.length - 1][0] * W, (1 - holes[holes.length - 1][1]) * H); return [x + page.w / 2 - card.x, y + page.h / 2 - card.y] as [number, number]; });
      card.el.style.transform = stick(card.w, card.h, pts as [[number, number], [number, number], [number, number], [number, number]]); if (host.place === 'hold') paper.hole(holes);
    }
    const once = () => { paper.size(96, 60, 1, 20); W = 96; H = 60; hosts.forEach((one, i) => { one.rise = i % 2 ? 1 : 0.5; one.worn = 0.5; one.press.rise.value = 1; one.press.reach.value = 99; troop.set(one, { x: 48, y: 30, a: 0, z: 1 }, { x: 0, y: 0, w: 30, h: 30 }, 96, 60, 20, 0, true); one.frame.visible = true; }); hat.all.visible = true; hat.set(1); trick.once(); dots.all.visible = true; dots.all.count = 1; paper.draw(); };
    if (!gone()) await practice(renderer, once); if (!gone()) { once(); await rest(); } hosts.forEach(one => { one.worn = -1; one.bare = 9; one.rise = 0.001; one.press.rise.value = 0.001; one.press.reach.value = -1; }); hat.set(0.3); dots.clear(); trick.hide();
    const flow = (yes: boolean) => { if (canvas.hasAttribute('data-flow') !== yes) { canvas.toggleAttribute('data-flow', yes); canvas.style.transform = ''; top = -1; } }, place = (i: number, f: Frame | null) => { const text = !f || (f.a === 0 && f.z === 1 && f.x === W / 2 && f.y === H / 2) ? '' : `translate(${(f.x - W / 2).toFixed(2)}px, ${(f.y - H / 2).toFixed(2)}px) rotate(${f.a.toFixed(5)}rad) scale(${f.z.toFixed(5)})`; sizes.get(i)?.els.forEach(el => { if (el.style.transform !== text) el.style.transform = text; }); }, lay = (i: number, yes: boolean) => { const one = document.getElementById(IDS[i]); if (one && one.hasAttribute('data-on') !== yes) one.toggleAttribute('data-on', yes); };
    /** 見えない押す所を、紙の上の物に合わせる */
    function pin(base: number, chapter: number) {
      for (const el of root.querySelectorAll<HTMLElement>('[data-spot]')) {
        const egg = el.dataset.spot as Egg, i = hosts.findIndex(one => one.chapter === PLAYS[egg].chapter), box = boxes[i]?.place, ok = !!box && (chapter < 0 || PLAYS[egg].chapter === chapter) && (egg !== 'wall' || !!street); if (el.hasAttribute('data-away') === ok) el.toggleAttribute('data-away', !ok); if (!ok || !box) continue; let [x, y, w, h] = [0, 0, 0, 0]; const area = AREAS[egg], f = lastFrames[PLAYS[egg].chapter];
        if (egg === 'wall') { [x, y] = photo(0.10, 0.25); [w, h] = [street!.w * 0.17, street!.h * 0.30]; } else if (area && f) { [x, y] = spot(f, box.x + area[0] * box.w, box.y + area[1] * box.h); [w, h] = [area[2] * box.w, area[3] * box.h]; } else { troop.seatOf(hosts[i], b); x = W / 2 + b.at.x * unit; y = H / 2 - b.at.y * unit + b.size * unit * 0.10; w = b.size * unit * 1.25; h = b.size * unit * 1.05; }
        w = Math.max(48, w); h = Math.max(48, h); const text = `translate(${(x - w / 2).toFixed(1)}px, ${(y - h / 2 + base).toFixed(1)}px)`; if (el.style.transform !== text) el.style.transform = text; const [ww, hh] = [`${w.toFixed(0)}px`, `${h.toFixed(0)}px`]; if (el.style.width !== ww) el.style.width = ww; if (el.style.height !== hh) el.style.height = hh;
      }
    }
    const mouth = (up: number) => (egg: Egg) => { if (egg === 'wall') { const [x, y] = photo(0.14, 0.09); return { x, y: y + up }; } const one = hosts.find(item => item.chapter === PLAYS[egg].chapter)!; troop.seatOf(one, b); return { x: W / 2 + b.at.x * unit, y: H / 2 - b.at.y * unit - b.size * unit * 0.52 + up }; };
    flow(!pinned());

    return {
      sized(w, h, by) { [W, H] = [w, h]; const V = innerHeight; unit = Math.min(w / 6.5, V / 4.77); if (w < 700) unit = w / 3.4; paper.size(w, h, by, unit); words = ''; },
      draw({ p, dt, time, main }) {
        const now = performance.now(), hood = lid.at(now); if (!hood && eye.near < 0.1) { eye.near = Math.max(0.5, eye.position.z - 6); eye.updateProjectionMatrix(); canvas.style.background = ''; hat.smooth(false); } const sizeName = `${W}x${H}/${document.documentElement.lang}/${wide.matches}/${document.documentElement.dataset.scene}`; const veil = hood ? (hood.back || hood.k > 0.36 ? 'near' : 'far') : null; if (root.getAttribute('data-hooded') !== veil) { if (veil) root.setAttribute('data-hooded', veil); else root.removeAttribute('data-hooded'); }
        if (!main) { flow(false); acts.tick(dt, -9, false, () => ({ x: 0, y: 0 })); [on, next] = [-1, -1]; mark = null; pin(0, 99); hosts.forEach(one => (one.frame.visible = false)); trick.hide(); borrowed = loose = printed = false; if (wearer >= 0) leave(); flight = null; dots.clear(); if (hood) { wear(hood, null); paper.draw(0); blank = ''; } else if (blank !== sizeName) { blank = sizeName; renderer.setRenderTarget(null); renderer.clear(); } return; }
        const end = document.getElementById('ending'); if (!end) return; const held = pinned(); flow(!held); if (canvas.clientHeight !== H) return; if (words !== sizeName || end !== mark) { words = sizeName; if (end !== mark) { on = -1; next = -1; } mark = end; measure(); drawn = 0; } if (++drawn === 40 || drawn === 150) measure();
        const quick = 1 - Math.exp(-dt * 5); gaze[0] += (mouse[0] - gaze[0]) * quick; gaze[1] += (mouse[1] - gaze[1]) * quick; const beat: Beat = { time, dt, calm, at: acts.at, look: acts.look, tale: link.tale, call: link.call, rolled: (now - link.rolled) / 1000, way: link.way, gaze }; if (p > 1.4) stock();
        let [frames, active, up]: [Frame[], number, number] = [[], 0, 0];
        if (held) {
          const goal = clamp(Math.round(p), 0, LAST); if (on < 0) { on = goal; next = -1; } if (next < 0 && goal !== on && Math.abs(p - on) > 0.52) { next = goal; clock = 0; throwTo(next, spanOf(on, next) * 0.93, 2.3, 2 + Math.min(2, Math.abs(next - on) * 0.5)); }
          let cam = home(on, W, H); if (next >= 0) { const speed = goal === next ? 1 : 1.8; clock += dt * speed; if (flight && speed > 1) flight.clock += dt * (speed - 1); const k = clamp((clock - 0.05) / (spanOf(on, next) - 0.05)); if (k >= 1) { on = next; next = -1; cam = home(on, W, H); } else cam = between(on, next, k, W, H); }
          frames = IDS.map((_, i) => (next < 0 && i === on ? { x: W / 2, y: H / 2, a: 0, z: 1 } : seen(cam, home(i, W, H), W, H))); ground = seen(cam, { x: 0, y: 0, a: 0, z: 1 }, W, H); frames.forEach((f, i) => { place(i, f); lay(i, i === (next < 0 ? on : next)); }); active = next < 0 ? on : next;
        } else {
          const V = innerHeight, base = root.getBoundingClientRect().top, y = -base, most = Math.max(0, root.offsetHeight - H); if (top < 0 || y < top + (top > 0 ? 0.05 * V : -1) || y + V > top + H - (top < most ? 0.05 * V : -1)) { const down = top < 0 || y + V > top + H - 0.05 * V; top = Math.round(clamp(y - (down ? 0.07 : ROOM - 1.07) * V, 0, most)); canvas.style.transform = `translate3d(0, ${top}px, 0)`; }
          up = base + top; let best = 1e9; frames = IDS.map((_, i) => { const page = sizes.get(i); if (!page) return { x: 0, y: -9999, a: 0, z: 1 }; const r = page.el.getBoundingClientRect(), f = { x: r.left + r.width / 2, y: r.top + r.height / 2 - up, a: 0, z: 1 }, box = boxes[hosts.findIndex(one => one.chapter === i)], far = box ? Math.abs(r.top + page.h / 2 + box.place.y - V * 0.52) : 1e9; if (far < best) { best = far; active = i; } return f; }); ground = { x: 0, y: -top, a: 0, z: 1 }; IDS.forEach((_, i) => { place(i, null); lay(i, true); }); on = -1;
        }
        const wish = hosts.findIndex(one => one.chapter === active), away = !!document.querySelector('.world-passage') || (hood && !hood.back);
        frames0 = frames[0]; lastFrames = frames; const s: Scene = { dt, time, W, H, unit, slim: !wide.matches, at: acts.at, look: acts.look, frames, boxes: boxes.map(one => one?.place), photo };
        hosts.forEach((one, i) => { const f = frames[one.chapter], box = boxes[i]; if (!f || !box) { one.frame.visible = false; return; } const reach = Math.max(box.place.w, box.place.h) * 1.3 + unit, [x, y] = spot(f, box.place.x, box.place.y); one.frame.visible = x > -reach && x < W + reach && y > -reach && y < H + reach; if (one.frame.visible || i === wearer || i === flight?.to || i === wish) { const move = trick.shift(one, s); if (i === wearer && (move.rise < 0.5) !== printed) { printed = move.rise < 0.5; if (!printed) one.worn = landed = 0; } troop.set(one, f, box.place, W, H, unit, dt, calm, move); one.tick(beat); } });
        trick.tick(s, one => troop.seatOf(one, seat()), yes => { if (yes === borrowed) return; borrowed = yes; loose = !yes; if (yes) { leave(); flight = null; } });
        if (away) { if (!hood && wearer >= 0) leave(); } else if (!borrowed && wish >= 0 && boxes[wish]) { if (calm) { if (wearer !== wish) { leave(); land(wish); } } else if (wearer !== wish && flight?.to !== wish) throwTo(wish, wearer < 0 && !flight ? 0.62 : 0.78, held ? 2.2 : 1.6); }
        carry(dt); if (hood) wear(hood, wearer >= 0 && !hood.back ? hosts[wearer] : null); dots.draw(dt, ground, W, H, unit); paper.hole(null); hosts.forEach(one => { const card = cards.get(one)?.el; if (!card) return; if (card.hasAttribute('data-set') !== one.frame.visible) card.toggleAttribute('data-set', one.frame.visible); if (one.frame.visible) glue(one, frames[one.chapter]); });
        paper.draw(); acts.tick(dt, held && next >= 0 ? -9 : active, true, mouth(up)); pin(held ? 0 : top, held ? (next < 0 ? on : 99) : -1);
      },
      drop() { removeEventListener('pointermove', move); acts.stop(); IDS.forEach((_, i) => place(i, null)); trick.drop(); troop.drop(); hat.drop(); dots.free(); scene.traverse(one => { if (one instanceof Mesh) one.geometry.dispose(); }); make.drop(); book.map.dispose(); paper.drop(); },
    };
    /** ページが替わるとき：帽子が、見る人の頭にかぶさる。one は、いままで載っていた物 */
    function wear(hood: { k: number; back: boolean }, one: Host | null) {
      const far = eye.position.z; eye.near = 0.04; eye.updateProjectionMatrix(); const e = hood.back ? hood.k ** 0.7 : hood.k; eyeSeat.at.set(0, 0, far - 0.42); eyeSeat.turn.copy(FACE); eyeSeat.size = 1.25; if (one) troop.seatOf(one, a); else { a.at.set(hood.back ? 0.6 : -1.2, hood.back ? H / unit * 0.9 : -H / unit * 0.75, far * 0.45); a.turn.copy(REAR); a.size = 1; }
      hat.all.visible = true; const t = ramp(0, 1, e); hat.smooth(t > 0.30); hat.all.position.lerpVectors(a.at, eyeSeat.at, t); hat.all.quaternion.copy(a.turn).slerp(FACE, Math.min(1, t * 1.25)); hat.all.scale.setScalar(a.size + (eyeSeat.size - a.size) * t); hat.set(0.02); canvas.style.background = hood.k >= 1 ? '#240907' : ''; if (hood.k < 1 && canvas.style.background) canvas.style.background = '';
    }
  }),
};
