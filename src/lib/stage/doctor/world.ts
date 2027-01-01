import { compactGraphics } from '../../graphics';
import type { DoctorWord } from '../../../content/world-words/doctor';
import { flat } from '../../doctor/cover';
import { call, HOLDS, onTouch, say, setGrain, WIDE, type DoctorEgg } from '../../doctor/link';
import type { Staged } from '../../scene/runner';
import { journey, rest } from '../journey';
import { clamp, ramp } from '../maths';
import { plays } from '../plays';
import { EGGS, PLAYS, touring } from './acts';
import { bar, lounge, reading, restOf, street, ward, type Scene } from './cast';
import { dance, REST, tour, type Step } from './dance';
import { mixer, pens } from './mixer';
import { outside, type Outside } from './outside';
import { tick, type Pens } from './pulse';
import { cafe, films, hall, office, type Room, type Signs } from './rooms';
import { IDS, inner, lay, signs, type Sign, type Spot } from './signs';
import { xrays } from './xray';

/** 広い版面では、画面の高さを、だいたい 232 ドットに。縦に長い画面の帯では、幅を、だいたい 190 ドットにする */
const [ROWS, COLUMNS] = [232, 190];
/** ページが線までつぶれきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!flat.falling()) last = still(); return last; }; }
/** 章ごとに、いま測った画面の部品と、それに合わせて焼いた部屋 */
interface Set { key: string; pens: Pens; out: Outside | null; room: Room | null }
const NAMES: Record<number, (keyof Signs)[]> = { 1: ['chart', 'scope'], 2: ['shot'], 3: ['view', 'rack'] };

/** 節奏医生の世界：夜の病院。章は、建物の 1 つ 1 つの部屋で、章のあいだは、部屋が窓ごと縮んで、1 本の心電線の上を、7 拍で跳ねていく */
export const DOCTOR_WORLD: Staged = {
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [4_200_000, 1_500_000], chase: 7 }, async ({ calm, gone }) => {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw Error('no webgl2');
    const mix = mixer(gl); while (!mix.ready() && !gone()) await rest();
    // 低負荷時は画面上のドットの大きさを固定する。縮小の境目で 2 px が 1 px になり、
    // かえって描く量が増え、組んだ部屋もすべて作り直すことがないようにする。
    const lite = compactGraphics();
    const dot = (extent: number, count: number, scale: number) => {
      const ratio = lite ? 1 : scale;
      return Math.max(1, Math.round(extent * ratio / count)) / ratio;
    };
    const wideScreen = matchMedia(WIDE), xray = xrays(), acts = plays<DoctorEgg, DoctorWord>(PLAYS, onTouch, say, calm), sets = new Map<string, Set>(), kept: string[] = [], early = window.setTimeout(flat.warm, 1200); let [wide, high, scale, clock, picked, since, idle] = [2, 2, 1, 0, -1, 9, 0], yard: Pens | null = null, mouth: Spot = [0, 0];

    /** 章 i の部屋。画面の部品の場所が変わったら、焼き直す */
    function bake(i: number, w: number, h: number, alone: boolean, unit: number, band?: DOMRect): Set {
      const found: Signs = {}; for (const name of NAMES[i] ?? []) { const one = signs(i, name, unit, band)[0]; if (one) found[name] = { x: Math.round(one.x), y: Math.round(one.y), w: Math.round(one.w), h: Math.round(one.h) }; }
      const id = `${i}${alone ? 'b' : ''}`, key = `${w}x${h}${JSON.stringify(found)}`, old = sets.get(id); if (old?.key === key) return old; const yards = i === 0 || i === 5;
      const made: Set = { key, pens: old && old.pens.w === w && old.pens.h === h ? old.pens : pens(w, h), out: yards ? outside(w, h, alone) : null, room: yards ? null : i === 1 ? office(w, h, found) : i === 2 ? hall(w, h, found, alone) : i === 3 ? films(w, h, found, alone) : cafe(w, h, alone) }; sets.set(id, made); return made;
    }
    function paint(i: number, set: Set, scene: Scene, unit: number, dt: number, band?: DOMRect): Sign[] {
      const get = (name: string) => signs(i, name, unit, band); if (i === 1) ward(scene, set.room!, get('trace')); if (i === 3) reading(scene, set.room!, get('film'), xray); if (i === 4) bar(scene, set.room!, Boolean(call()));
      if (i !== 2) return []; const seats = get('seat'), n = seats.findIndex(one => one.on); if (n !== picked) { since = picked < 0 ? 9 : 0; picked = n; } else since += dt; lounge(scene, set.room!, get('shot')[0], seats, since); return seats;
    }
    /** 章の文章を、窓と一緒に動かす。スクロールの分は、CSS の側で打ち消してある */
    function dress(n: number, text: { move?: string; turn?: string; size?: string; see: number }) { const all = `${text.move}/${text.turn}/${text.size}/${text.see}`; if (kept[n] === all) return; const box = inner(n); if (!box) return; kept[n] = all; box.style.translate = text.move ?? ''; box.style.rotate = text.turn ?? ''; box.style.scale = text.size ?? ''; box.style.opacity = text.see < 1 ? `${text.see}` : ''; box.style.pointerEvents = text.see < 0.5 ? 'none' : ''; box.toggleAttribute('data-dance', Boolean(text.size)); }

    return {
      sized(w, h, s) { [wide, high, scale] = [w, h, s]; setGrain(wideScreen.matches ? dot(h, ROWS, s) : dot(w, COLUMNS, s)); canvas.width = Math.round(w * s); canvas.height = Math.round(h * s); kept.length = 0; },
      draw({ p, dt, main, veil }) {
        const flow = main && !wideScreen.matches, held = main && HOLDS && !flow, chapter = Math.round(p), places: Record<string, { at: Spot; r: number } | null> = {}; clock += calm ? 0 : dt; const now = tick(clock, calm), scene = (one: Pens, alone: boolean): Scene => ({ pens: one, now, time: clock, alone, at: acts.at, look: acts.look });
        acts.tick(dt, p, main, () => ({ x: mouth[0], y: mouth[1] })); const spot = (i: number, set: Set, unit: number, seats: Sign[], [ox, oy]: Spot = [0, 0]) => { const one = restOf(EGGS[i], set.pens.w, set.pens.h, set.room, { mine: seats.find(s => s.on) ? seats.find(s => s.on)!.x + seats.find(s => s.on)!.w / 2 : undefined }); places[EGGS[i]] = { at: [ox + one.at[0] * unit, oy + one.at[1] * unit], r: one.r * unit }; mouth = [ox + one.mouth[0] * unit, oy + one.mouth[1] * unit]; };
        if (flow) {
          mix.clear(canvas.width, canvas.height); IDS.forEach((id, i) => {
            const r = document.querySelector(`#${id} [data-band]`)?.getBoundingClientRect(); if (!r || r.bottom < 2 || r.top > high - 2 || r.width < 2) return; const unit = dot(r.width, COLUMNS, scale), px = unit * scale, w = Math.ceil(r.width / unit), h = Math.ceil(r.height / unit), set = bake(i, w, h, true, unit, r); let seats: Sign[] = [];
            if (set.out) street(scene(set.pens, true), set.out, i, null, true); else seats = paint(i, set, scene(set.pens, true), unit, dt, r); mix.draw([Math.round(r.left * scale), canvas.height - Math.round(r.top * scale) - Math.round(h * px), Math.round(w * px), Math.round(h * px)], set.out ? { street: set.pens } : { room: set.pens }); if (i === chapter) spot(i, set, unit, seats, [r.left, r.top]);
          }); lay(places, wide, high); return;
        }
        const unit = dot(high, ROWS, scale), px = unit * scale, w = Math.ceil(wide / unit), h = Math.ceil(high / unit), i = Math.min(4, Math.floor(p + 1e-4)), f = clamp(p - i), whole = f < 0.002 ? i : f > 0.998 ? i + 1 : -1, yardSet = bake(0, w, h, false, unit), out = yardSet.out!, line = out.floor + 15; if (!yard || yard.w !== w || yard.h !== h) yard = pens(w, h);
        let step: Step = REST, at = whole > 0 && whole < 5 ? whole : 0; if (whole < 0) { step = dance(i, f, w, h, line, out.rooms); at = i === 0 ? 1 : i === 4 ? 4 : step.next ? i + 1 : i; } const trip = whole === 2 && !calm ? touring(acts.at('bell')) : 0; if (trip > 0 && trip < 1) step = tour(trip, w, h, line);
        const full = at > 0 && step === REST; if (!full) street(scene(yardSet.pens, false), out, p, step === REST ? null : step.land, main);
        let seats: Sign[] = [], set: Set | null = null; if (at) { set = bake(at, w, h, false, unit); seats = paint(at, set, scene(set.pens, false), unit, dt); }
        mix.frame(w, h); mix.draw([0, canvas.height - Math.round(h * px), Math.round(w * px), Math.round(h * px)], { street: full ? null : yardSet.pens, room: set?.pens, step, veil });
        if (held) IDS.forEach((_, n) => { if (whole >= 0 && step === REST) dress(n, { see: n === whole ? 1 : 0 }); else if (n === at) dress(n, { move: `${(step.x * unit).toFixed(1)}px ${(step.y * unit).toFixed(1)}px`, turn: `${step.a.toFixed(4)}rad`, size: `${(step.s * step.sx).toFixed(4)} ${(step.s * step.sy).toFixed(4)}`, see: 1 }); else if (n === 0 && i === 0) dress(n, { move: `${(-f * wide * 0.4).toFixed(0)}px 0px`, see: +(1 - ramp(0.04, 0.32, f)).toFixed(2) }); else if (n === 5 && i === 4) dress(n, { move: `0px ${((1 - ramp(0.7, 1, f)) * 60).toFixed(0)}px`, see: +ramp(0.72, 0.98, f).toFixed(2) }); else dress(n, { see: 0 }); });
        else if (kept.length) { IDS.forEach((_, n) => dress(n, { see: 1 })); kept.length = 0; }
        if (main && whole >= 0 && step === REST) spot(whole, set ?? yardSet, unit, seats); else if (trip > 0) spot(2, set!, unit, seats); if (trip > 0) delete places.bell; lay(places, wide, high);
        // 手の空いたときに、まだ焼いていない部屋を 1 つずつ用意しておく
        idle += dt; if (main && idle > 0.5) { idle = 0; const next = [1, 2, 3, 4].find(n => !sets.has(`${n}`)); if (next) bake(next, w, h, false, unit); }
      },
      drop() { clearTimeout(early); setGrain(0); xray.drop(); acts.stop(); IDS.forEach((_, n) => dress(n, { see: 1 })); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    };
  }),
};
