import bendUrl from '../../assets/surfaces/gpt/poster-board-nor.webp';
import paperUrl from '../../assets/surfaces/gpt/poster-board-base.webp';
import { SPLAT_WORDS } from '../../content/world-words/splat';
import type { Locale } from '../../content/interface-copy';
import { rest } from '../rest';
import { flood } from '../splat/cover';
import { link as told, PAIRS } from '../splat/link';
import { clamp } from '../stage/maths';
import type { Staged } from './runner';
import { art, drawer, gather, type Box, type Shown } from './splat-draw';
import { eggs, type Hand } from './splat-eggs';
import { A, B, field, type Stamp, type Team } from './splat-field';
import { HARE_BOX, type Hare } from './splat-hare';
import { aside, survey, type Panel, type Plan } from './splat-plan';
import { posters, stickers } from './splat-posters';
import { lay, type Road } from './splat-road';
import { swimmer } from './splat-swim';
import { dripped, paint, reach, type Job } from './splat-tools';
import { MOST } from './splat-shader';
import { cast, type Word } from './splat-words';

/** canvas の高さが、窓の何倍か（world-splat.css の .world-scene と同じ）。ページと一緒に流れるので、文章と墨が、ずれて見えることがない */
const ROOM = 1.42;
/** 訪問者や彩蛋が付けた墨。窓の大きさが変わっても、同じ所に塗り直せるように、章の中の場所で覚える */
interface Mark { chapter: number; x: number; y: number; r: number; team: Team; seed: number; shape: 'burst' | 'drop' }
interface Run { panel: Panel; job: Job; t: number; done: Set<number>; dry: Set<number>; last: Map<number, number> }
interface Bead { x: number; y: number; vx: number; vy: number; r: number; team: Team; life: number }
/** 題名の書体が、もう届いているか。届く前に描いた字は代わりの書体なので、届いたら作り直す */
const arrived = (weight: string | number, family: string, text: string) => document.fonts.check(`${weight} 20px ${family}`, text);
const load = async (url: string) => { const image = new Image(); image.src = url; await image.decode(); return image; };

/** 白い街の壁と、2 色の墨。塗ったものは、ページを開いている間、ずっと残る */
export const SPLAT_WALL: Staged = {
  run(canvas, still, onFail, onReady) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(pointer: coarse)').matches || innerWidth < 800, root = canvas.parentElement!, html = document.documentElement;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })!; let stopped = false; if (!gl) { queueMicrotask(() => onFail(Error('webgl2'))); return { pulse: () => false, stop() {} }; }
    const ink = field(gl), quick: Stamp[] = []; let raf = 0, pen: ReturnType<typeof drawer> | null = null, plan: Plan | null = null, road: Road | null = null, words: Word[] = [], runs: Run[] = [], beads: Bead[] = [], rings: { x: number; y: number; t: number; amp: number; long: number }[] = [], marks: Mark[] = [], dirty: Box[] = [], track = new Map<string, { sign: string; box: Box }>();
    let [last, time, top, idle, scrolled, quality, slow, painted, swam, laid] = [0, 0, -1, 9, -1, 1, 0, 0, 0, ''], [first, main, stale, lang, posted, size] = [true, still() === null, true, '', '', ''], pointer: [number, number] | null = null, stroke: [number, number] | null = null, pair = 0, tide: { to: number; x: number; y: number; t: number; far: number } | null = null; const seen = new Set<number>(), swim = { it: swimmer(1, calm), unit: 1 };
    const chapterAt = (y: number) => { let i = 0; plan!.tops.forEach((t, k) => { if (y >= t) i = k; }); return i; }, span = (i: number) => Math.max(1, (plan!.tops[i + 1] ?? plan!.high) - plan!.tops[i]);
    const keep = (s: Stamp) => { if (s.shape !== 'burst' && s.shape !== 'drop') return; const i = chapterAt(s.y); marks.push({ chapter: i, x: s.x / plan!.wide, y: (s.y - plan!.tops[i]) / span(i), r: s.w / plan!.unit, team: s.team, seed: s.seed ?? 0, shape: s.shape }); if (marks.length > 260) marks.shift(); };
    const press = (...stamps: Stamp[]) => { ink.add(...stamps); for (const s of stamps) dirty.push(reach(s)); };
    const grows: { stamp: Stamp; t: number }[] = [];
    const hand: Hand = {
      splash(x, y, r, team, seed = Math.random() * 40) { const stamp: Stamp = { shape: 'burst', team, x, y, w: r, seed, front: 1 }; keep(stamp); if (calm) press(stamp); else grows.push({ stamp, t: 0 }); },
      fling(x, y, vx, vy, r, team) { if (!calm && beads.length < MOST.beads) beads.push({ x, y, vx, vy, r, team, life: 0.34 + 0.30 * Math.abs(Math.sin(x * 3.1 + vx)) }); },
      ring(x, y, amp) { if (calm) return; rings.push({ x, y, t: 0, amp, long: amp > 2 ? 1.25 : 0.85 }); if (rings.length > MOST.rings) rings.shift(); },
    };
    const hidden = eggs(calm, hand);

    /** 濃い墨の部品の上には、道を塗らない（白い字が読めなくなるため）。道は、その下をくぐって見える */
    const clear = (s: Stamp) => !plan!.panels.some(({ team, box: b }) => team === B && Math.hypot(Math.max(b[0] - s.x, 0, s.x - b[2]), Math.max(b[1] - s.y, 0, s.y - b[3])) < s.w * 0.9);
    const final = (panel: Panel) => { const job = paint(panel, plan!.unit); return [...job.acts.map(act => act.make(1)), ...job.drips.map(drip => dripped(drip, panel.team, 1))]; };
    /** 塗ってきたものを、ぜんぶ塗り直す（窓の大きさや言葉が変わって、部品が動いたとき） */
    function repaint() {
      ink.clear(); runs = []; grows.length = 0; beads = []; rings = []; const all: Stamp[] = []; if (road) for (let i = 0; i < painted; i++) all.push(...road.stamps(i).filter(clear)); plan!.panels.forEach((panel, i) => { if (!main || seen.has(i)) { all.push(...final(panel)); panel.el.dataset.wet = ''; } });
      if (main) for (const m of marks) all.push({ shape: m.shape, team: m.team, x: m.x * plan!.wide, y: plan!.tops[m.chapter] + m.y * span(m.chapter), w: m.r * plan!.unit, seed: m.seed, front: 1 }); ink.add(...all); dirty.push([0, 0, plan!.wide, plan!.high]);
    }
    function measure() {
      stale = false; const next = main ? survey(root) : aside(), sign = JSON.stringify([next.wide, next.high, next.panels.map(one => one.box.map(Math.round)), next.road.map(one => [Math.round(one.x), Math.round(one.y)]), next.seats.size && [...next.seats].map(([, s]) => [Math.round(s.x), Math.round(s.y)])]); const moved = sign !== laid; laid = sign;
      if (plan && road && moved) painted = Math.round(painted / road.many * 4096); const share = plan && road && moved ? painted / 4096 : -1; plan = next; if (swim.unit !== next.unit || !swim.it.me.born) { swim.it = swimmer(next.unit, calm); swim.unit = next.unit; }
      if (moved) { road = main ? lay(next) : null; painted = road && share >= 0 ? Math.round(share * road.many) : road ? painted : painted; if (road && !next.road.length) road = null; const cleared = ink.size(next.wide, next.high, small ? 1.4e6 : 3.2e6); void cleared; repaint(); track.clear(); }
      // 題名の字：同じ字が同じ大きさなら、作り直さない
      const scale = canvas.width / Math.max(1, canvas.clientWidth), old = words; words = next.titles.map((one, i) => { const mark = `${one.text}/${Math.round(one.box[2] - one.box[0])}/${scale}/${arrived(getComputedStyle(one.el).fontWeight, getComputedStyle(one.el).fontFamily, one.text)}`, same = old.find(word => word.from === one.el && word.w > 0 && word.texture && (word as Word & { mark?: string }).mark === mark), at = { x: one.box[0], y: one.box[1], w: one.box[2] - one.box[0], h: one.box[3] - one.box[1] }; if (same) { same.x = at.x + at.w / 2 - same.w / 2; same.y = at.y + at.h / 2 - same.h / 2; return same; } const made = cast(gl, one.el, one.text, at, scale, i) as Word & { mark?: string }; made.mark = mark; made.up = old[i]?.up ? 1 : 0; return made; }); old.filter(word => !words.includes(word)).forEach(word => gl.deleteTexture(word.texture)); words.forEach(word => { (word.from.closest('[data-cast]') as HTMLElement).dataset.cast = 'on'; });
      lang = html.lang; const w = SPLAT_WORDS[(lang.slice(0, 2) as Locale) in SPLAT_WORDS ? lang.slice(0, 2) as Locale : 'ja'], font = getComputedStyle(root).getPropertyValue('--font-display') || 'sans-serif', weight = lang.startsWith('zh') ? 900 : 400, said = `${lang}/${arrived(weight, font, w.board + w.votes.join(''))}`;
      if (said !== posted) { posted = said; gl.deleteTexture(shelf.stickers); shelf.stickers = art(gl, stickers({ sign: w.board, ears: w.votes[0], tail: w.votes[1], font, weight }), false, true); dirty.push([0, 0, next.wide, next.high]); }
    }
    const shelf = { stickers: gl.createTexture()! } as { stickers: WebGLTexture; paper: WebGLTexture; bend: WebGLTexture; sheet: WebGLTexture };
    function fit() {
      const [wide, high] = [Math.max(2, canvas.clientWidth), Math.max(2, canvas.clientHeight)], k = Math.min(small ? 2 : 1.5, devicePixelRatio || 1, Math.sqrt((small ? 1.25e6 : 3.1e6) / (wide * high))) * quality, next = `${wide}x${high}@${k}`; if (next === size) return false;
      size = next; canvas.width = Math.round(wide * k); canvas.height = Math.round(high * k); pen!.size(canvas.width, canvas.height); stale = true; top = -1; return true;
    }
    /** 変わったものだけを、描き直す所に加える */
    function note(key: string, sign: string, box: Box, live: Set<string>) { live.add(key); const old = track.get(key); if (old?.sign === sign) return; if (old) dirty.push(old.box); dirty.push(box); track.set(key, { sign, box }); }

    function frame(now: number) {
      raf = requestAnimationFrame(frame); const gap = now - last, dt = last ? Math.min(0.05, gap / 1000) : 0.016; last = now; if (document.hidden) return;
      try {
        if (!pen!.ready() || !ink.ready()) return; const here = flood.falling() ? main : still() === null; if (here !== main) { main = here; canvas.toggleAttribute('data-aside', !main); stale = true; laid = ''; track.clear(); size = ''; if (main) swim.it.me.born = false; }
        /* 言葉だけが替わって、ページの高さが変わらないと、ResizeObserver は動かない */ const fresh = fit(); if (first && !pen!.tried()) { size = ''; return; } if (stale || html.lang !== lang) measure(); const now_ = plan!, u = now_.unit, H = innerHeight, base = main ? root.getBoundingClientRect().top : 0, y = main ? -base : 0; if (!calm) time += dt; if (Math.abs(y - scrolled) > 0.5) { scrolled = y; idle = 0; } else idle += dt;
        // canvas を置き直す：窓が、写している範囲の端に近づいたら、進む先を広めに取って、動かす
        const high = canvas.clientHeight, most = Math.max(0, now_.high - high); let whole = fresh || first; if (!main) { if (top !== 0) { top = 0; whole = true; } } else if (top < 0 || y < top + (top > 0 ? 0.05 * H : -1) || y + H > top + high - (top < most ? 0.05 * H : -1)) { const down = top < 0 || y + H > top + high - 0.05 * H; top = Math.round(clamp(y - (down ? 0.07 : ROOM - 1.07) * H, 0, most)); whole = true; } if (whole) { canvas.style.transform = `translate3d(0, ${top}px, 0)`; dirty = [[0, top, now_.wide, top + high]]; }

        const live = new Set<string>(), view: [number, number, number, number] = [0, top, now_.wide, high], hares: Hare[] = []; let decals: Shown['decals'] = [], spot: { x: number; y: number; on: boolean } | null = null;
        if (main) {
          // 部品の墨：窓に入ったら塗る。上に過ぎたものと、はじめの 1 コマで見えているものは、すぐに塗り終える
          now_.panels.forEach((panel, i) => { if (seen.has(i)) return; const [, a, , b] = panel.box; if (a > y + H * 0.80) return; seen.add(i); if (first || calm || b < y || flood.coming()) { press(...final(panel)); panel.el.dataset.wet = ''; } else runs.push({ panel, job: paint(panel, u), t: panel.tool === 'puddle' ? -0.95 : panel.team === A ? -0.12 : 0, done: new Set(), dry: new Set(), last: new Map() }); });
          runs = runs.filter(run => { run.t += dt; const { acts, drips, wet } = run.job; acts.forEach((act, i) => { const k = clamp((run.t - act.at) / act.long); if (k <= 0 || run.done.has(i)) return; press(act.make(k)); if (k >= 1) run.done.add(i); }); if (run.t > wet) run.panel.el.dataset.wet = ''; let left = run.done.size < acts.length;
            drips.forEach((drip, i) => { if (run.dry.has(i)) return; const k = clamp((run.t - drip.at) / (0.9 + drip.far / (90 * u))), slide = 1 - (1 - k) ** 2; left ||= k < 1; if (k <= 0) return; if (k >= 1) { run.dry.add(i); press(dripped(drip, run.panel.team, 1)); return; } if (slide - (run.last.get(i) ?? 0) > 0.05) { run.last.set(i, slide); press(dripped(drip, run.panel.team, slide, 0.42)); } falls.push([drip.x, drip.y + drip.far * slide, drip.r, run.panel.team === A ? 1 : 0]); }); return left; });
          if (road) {
            const swimming = swim.it.tick(dt, time, road, { y, h: H, idle, pointer }, hidden.acts.at('fin') >= 0, (px, py) => now_.panels.some(({ tool, box: b }) => tool !== 'puddle' && px > b[0] - 34 * u && px < b[2] + 34 * u && py > b[1] + 8 * u && py < b[3] + 120 * u)), under = now_.panels.some(({ team, box: b }) => team === B && swimming.at[0] > b[0] && swimming.at[0] < b[2] && swimming.at[1] > b[1] && swimming.at[1] < b[3]);
            const need = Math.min(road.many, Math.ceil(Math.max(swimming.ahead, first || calm ? road.reach(y + H) : 0) / road.pace)); for (; painted < need; painted++) press(...road.stamps(painted).filter(clear)); if (swimming.jumped) hand.ring(swimming.at[0], swimming.at[1], 2.4);
            swam += dt * swimming.speed; if (swam > 62 * u) { swam = 0; hand.ring(swimming.at[0], swimming.at[1], Math.min(1.7, 0.5 + swimming.speed / (900 * u))); }
            const leap = hidden.leap(dt, ...swimming.at, u, swimming.hare); if (!under && (leap || swimming.hare.dip > -2.6)) hares.push(leap ?? swimming.hare); spot = { x: swimming.at[0], y: swimming.at[1] - 46 * u, on: !under && swimming.hare.dip > -1.2 };
          }
          const centre = y + H * 0.5, i = chapterAt(centre), p = i + clamp((centre - now_.tops[i]) / span(i)) - 0.5, made = hidden.tick(dt, time, p, true, now_, spot && { x: spot.x, y: spot.y + 46 * u }); hares.push(...made.hares); decals = made.decals.filter(d => d.y + d.h > top - 60 && d.y - d.h < top + high + 60);
          const want = p < 0.3 ? 0 : told.work; if (want !== (tide?.to ?? pair)) { if (tide) pair = tide.to; const from = told.from; tide = { to: want, x: from ? from[0] : now_.wide / 2, y: from ? from[1] + y : want ? y + H : y + H * 1.1, t: calm ? 9 : 0, far: Math.hypot(now_.wide, high) * 1.15 }; html.style.setProperty('--sp-a', PAIRS[want].a); html.style.setProperty('--sp-b', PAIRS[want].b); hares.forEach((_, k) => track.delete(`hare${k}`)); }
          told.from = null;
          words.forEach((word, k) => { if (word.up >= 1 || (word.y > y + H * 0.86 && !first)) return; word.up = first || calm || flood.coming() ? 1 : Math.min(1, word.up + dt * 1.9); void k; });
        } else hidden.tick(dt, time, -9, false, now_, null);
        grows.splice(0, grows.length, ...grows.filter(one => { one.t += dt; const k = clamp(one.t / 0.26); press({ ...one.stamp, front: k }); return k < 1; }));
        beads = beads.filter(bead => { bead.life -= dt; bead.vy += 1500 * u * dt; bead.x += bead.vx * dt; bead.y += bead.vy * dt; if (bead.life > 0) return true; const stamp: Stamp = { shape: 'drop', team: bead.team, x: bead.x, y: bead.y, w: bead.r * 1.15 }; if (clear(stamp) && !texts(bead.x, bead.y, bead.r)) { press(stamp); keep(stamp); } return false; });
        rings = rings.filter(ring => (ring.t += dt) < ring.long);
        ink.add(...quick.splice(0)); ink.flush();

        const f = (n: number) => n.toFixed(1), beadsNow: Shown['beads'] = [...falls.splice(0), ...beads.map(b => [b.x, b.y, b.r, b.team === A ? 1 : 0] as [number, number, number, number])].slice(0, MOST.beads), ringsNow: Shown['rings'] = rings.map(r => [r.x, r.y, r.t, r.amp * (1 - r.t / r.long) ** 1.4]);
        hares.forEach((h, k) => { const s = h.size, wide = h.body > 0 ? 2.4 : 1.9, low = Math.min(HARE_BOX.down, h.dip + 0.6); note(`hare${k}`, JSON.stringify(h, (_, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)), h.body > 0 ? [h.at[0] - 3.4 * s, h.at[1] - 3.4 * s, h.at[0] + 3.4 * s, h.at[1] + 3.7 * s] : [h.at[0] - wide * s, h.at[1] - 2.9 * s, h.at[0] + wide * s, h.at[1] + low * s], live); });
        beadsNow.forEach((b, k) => note(`bead${k}`, `${f(b[0])},${f(b[1])}`, [b[0] - b[2] - 5, b[1] - b[2] - 5, b[0] + b[2] + 5, b[1] + b[2] + 5], live)); ringsNow.forEach((r, k) => { const far = r[2] * 165 * u + 46 * u; note(`ring${k}`, `${f(r[0])},${r[2].toFixed(3)}`, [r[0] - far, r[1] - far, r[0] + far, r[1] + far], live); }); decals.forEach((d, k) => { const far = Math.hypot(d.w, d.h) + 12; note(`decal${k}`, `${d.art},${f(d.x)},${f(d.y)},${f(d.w)},${d.turn.toFixed(3)},${d.seen ?? 1},${d.front}`, [d.x - far, d.y - far, d.x + far, d.y + far], live); });
        const near = words.map((word, k) => ({ word, k })).filter(({ word }) => word.up > 0 && word.y + word.h > top && word.y < top + high).sort((a, b) => Math.abs(a.word.y - y - H / 2) - Math.abs(b.word.y - y - H / 2)).slice(0, 2).sort((a, b) => a.k - b.k); near.forEach(({ word, k }) => note(`word${k}`, `${word.up},${f(word.x)},${f(word.y)}`, [word.x, word.y, word.x + word.w, word.y + word.h], live));
        track.forEach(({ box }, key) => { if (!live.has(key)) { dirty.push(box); track.delete(key); } });

        if (tide) { tide.t += dt; if (tide.t > 0.95) { pair = tide.to; tide = null; whole = true; dirty = [[0, top, now_.wide, top + high]]; } }
        const boxes = gather(dirty.filter(b => b[3] > top && b[1] < top + high)); dirty = [];
        if (boxes.length || tide) pen!.draw(ink, view, boxes, { unit: u, pair: [PAIRS[pair].light, PAIRS[pair].deep], next: tide && [PAIRS[tide.to].light, PAIRS[tide.to].deep], tide: tide ? [tide.x, tide.y, (tide.t / 0.95) ** 1.3 * tide.far] : [0, 0, 0], hares, rings: ringsNow, beads: beadsNow, words: near.map(one => { const k = one.word.up; return { ...one.word, up: k >= 1 ? 1.2 : 1.2 * clamp(1 - Math.exp(-k * 7) * Math.cos(k * 9)) }; }), decals, maps: main ? now_.maps : [] }, !!tide);
        if (main) place(spot, now_, y, H);
      } catch (error) { stop(); onFail(error); return; }
      if (first) { first = false; onReady(); setTimeout(() => { if (!stopped) flood.warm(); }, 1200); }
      slow = gap > 26 && gap < 140 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 26 && quality > 0.5) { quality *= 0.82; slow = -30; }
    }
    const falls: Shown['beads'] = [];
    /** 文章や絵のある所か（そこには、訪問者の墨を落とさない） */
    const blocks = () => [...plan!.panels.filter(one => one.tool !== 'puddle').map(one => one.box), ...keeps], texts = (x: number, y: number, r: number) => blocks().some(b => x > b[0] - r && x < b[2] + r && y > b[1] - r && y < b[3] + r); let keeps: Box[] = [];
    /** 見えない押す所を、壁の上の物に合わせる */
    const spots = new Map<string, HTMLElement>();
    function place(spot: { x: number; y: number; on: boolean } | null, { seats, unit: u }: Plan, y: number, H: number) {
      if (!spots.size || ![...spots.values()][0].isConnected) { spots.clear(); root.querySelectorAll<HTMLElement>('[data-spot]').forEach(el => spots.set(el.dataset.spot!, el)); }
      spots.forEach((el, egg) => { const seat = egg === 'fin' ? spot && { x: spot.x, y: spot.y, w: 44 * u, h: 44 * u, on: spot.on } : egg === 'beacon' ? seats.get('mark') : seats.get(egg), on = !!seat && (!('on' in seat) || seat.on !== false) && seat.y > y - 80 && seat.y < y + H + 80; if (on !== !('away' in el.dataset)) el.toggleAttribute('data-away', !on); if (!on || !seat) return; const d = Math.max(44, Math.min(seat.w, seat.h) * 1.9), where = `translate3d(${(seat.x - d / 2).toFixed(1)}px, ${(seat.y - d / 2).toFixed(1)}px, 0)`; if (el.style.transform !== where) { el.style.transform = where; el.style.width = el.style.height = `${d}px`; } });
    }

    const wallAt = (event: PointerEvent | MouseEvent): [number, number] => { const base = root.getBoundingClientRect(); return [event.clientX - base.left, event.clientY - base.top]; };
    /** 空いている壁か。文章・絵・ボタンの上では、塗らない */
    function room(x: number, y: number) { keeps = [...root.querySelectorAll('[data-keep]')].map(el => { const r = el.getBoundingClientRect(), base = root.getBoundingClientRect(); return [r.left - base.left, r.top - base.top, r.right - base.left, r.bottom - base.top] as Box; }); return Math.min(...blocks().map(b => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3]))), 400); }
    const free = (event: Event) => main && !!plan && event.target instanceof Element && root.contains(event.target) && !event.target.closest('a, button, input, header, img, [role]');
    const daub = (x: number, y: number) => { const far = room(x, y), u = plan!.unit; if (far <= 0) { hand.ring(x, y, 2.2); return; } const r = Math.min(66 * u * (0.8 + 0.5 * Math.random()), far / 1.95); if (r < 9 * u) hand.fling(x, y, 0, -60 * u, 5 * u, A); else { hand.splash(x, y, r, A); for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28, v = (160 + 260 * Math.random()) * u; hand.fling(x, y, Math.cos(a) * v, Math.sin(a) * v - 120 * u, (3 + 4 * Math.random()) * u, A); } } };
    const down = (event: PointerEvent) => { if (event.pointerType !== 'mouse' || event.button !== 0 || !free(event)) return; const at = wallAt(event); stroke = at; daub(...at); };
    const tap = (event: MouseEvent) => { if ((event as PointerEvent).pointerType === 'mouse' || !free(event)) return; daub(...wallAt(event)); };
    let rippled: [number, number] = [0, 0];
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !main || !plan) return; const at = wallAt(event), u = plan.unit; pointer = at; if (stroke && !(event.buttons & 1)) stroke = null;
      if (stroke) { const far = Math.hypot(at[0] - stroke[0], at[1] - stroke[1]), many = Math.floor(far / (9 * u)); for (let i = 1; i <= many; i++) { const [x, y] = [stroke[0] + (at[0] - stroke[0]) * i / many, stroke[1] + (at[1] - stroke[1]) * i / many], r = Math.min(21 * u, room(x, y) - 5); if (r > 4) { const stamp: Stamp = { shape: 'drop', team: A, x, y, w: r * (0.86 + 0.22 * Math.sin(x * 0.05 + y * 0.07)) }; quick.push(stamp); dirty.push(reach(stamp)); keep(stamp); } } if (many) stroke = at; return; }
      if (Math.hypot(at[0] - rippled[0], at[1] - rippled[1]) > 44 * u) { rippled = at; hand.ring(at[0], at[1], 0.85); }
    };
    const up = () => { stroke = null; }, out = () => { pointer = null; }, lost = (event: Event) => { event.preventDefault(); stop(); onFail(event); }, late = () => { stale = true; }, watch = new ResizeObserver(late);
    function stop() {
      if (stopped) return; stopped = true; cancelAnimationFrame(raf); watch.disconnect(); document.fonts.removeEventListener('loadingdone', late); hidden.stop(); canvas.removeEventListener('webglcontextlost', lost); removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('click', tap); document.removeEventListener('pointerleave', out); html.style.removeProperty('--sp-a'); html.style.removeProperty('--sp-b'); pen?.drop(); ink.drop(); gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    canvas.addEventListener('webglcontextlost', lost); addEventListener('pointerdown', down); addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', up); addEventListener('click', tap); document.addEventListener('pointerleave', out);
    (async () => {
      const [paper, bend] = await Promise.all([load(paperUrl), load(bendUrl), document.fonts.ready]); if (stopped) return; await rest(); shelf.paper = art(gl, paper, true); shelf.bend = art(gl, bend, true); await rest(); shelf.sheet = art(gl, posters(), true); await rest(); if (stopped) return;
      pen = drawer(gl, shelf); watch.observe(root); document.fonts.addEventListener('loadingdone', late); raf = requestAnimationFrame(frame);
    })().catch(error => { if (!stopped) { stop(); onFail(error); } });
    return { pulse: () => false, stop };
  },
};
