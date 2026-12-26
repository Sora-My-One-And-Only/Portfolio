import { GAME_ANALYSES } from '../../../content/game-analysis';
import type { OriWord } from '../../../content/world-words/ori';
import { PROJECTS_DATA } from '../../../content/works';
import { assetUrl } from '../../asset-url';
import { branches } from '../../ori/cover';
import { HOLDS, onTouch, say, WIDE, type OriEgg } from '../../ori/link';
import type { Staged } from '../../scene/runner';
import { journey } from '../journey';
import { clamp, mix, ramp } from '../maths';
import { plays } from '../plays';
import { EGGS, fruits, idle, perform, PLAYS, restOf, type Puppet, type Set as Stage } from './acts';
import { AREAS, floorOf, laid, sideX, stopOf, type Spot } from './areas';
import { decor, ease, type Decor } from './decor';
import { hop, travel } from './moves';
import { panes } from './pane';
import { blend, crouch, leap, sit, stand } from './poses';
import { fromPx, IDS, inner, lay, signs, toPx, type View } from './spots';
import { painter, soft, stepLights, steps } from './stage';

/** 縦に長い画面で、帯の中に見せるときに、組む場面の広さ */
const LOOSE = 1.5;
/** 枝が画面を閉じきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!branches.falling()) last = still(); return last; }; }
/** 選んだものへ、ひと跳びで移る */
function jumper() { let [from, id, t] = [[0, 0] as Spot, -1, 1]; return (goal: Spot, key: number, dt: number, calm: boolean) => { if (id < 0 || calm) { [id, t] = [key, 1]; } else if (key !== id) { from = t < 1 ? hop(from, goal, t, 0.22) : from; id = key; t = 0; } t = Math.min(1, t + dt / 0.62); const at = t < 1 ? hop(from, goal, t, 0.22) : goal, way = Math.sign(goal[0] - from[0]) || 1; if (t >= 1) from = goal; return { at, t, way }; }; }

/** 奥日の世界：深い森の中の 6 か所を、光のうさぎが、走り、跳び、滑り、もぐり、昇って、つないでいく。章を移るたびに、進む向きが違う */
export const ORI_WORLD: Staged = {
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_600_000, 1_000_000], chase: 5.5 }, async ({ calm, small, gone }) => {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw Error('no webgl2');
    const brush = await painter(gl, small, gone), works = panes(gl, PROJECTS_DATA.map(one => one.image)), prints = panes(gl, GAME_ANALYSES.map(one => assetUrl(one.cover))); brush.all.push(...[works, prints] as never[]); await brush.warm();
    const wideScreen = matchMedia(WIDE), acts = plays<OriEgg, OriWord>(PLAYS, onTouch, say, calm), jumps = [jumper(), jumper()], hand = { x: 0, y: 0, see: 0, goal: 0 }, path: Spot[] = [], kept: string[] = [], heads = new Map<number, Spot>(); let [wide, high, key, pace, clock, slow] = [2, 2, '', 0, 0, 0];
    const point = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; hand.x = e.clientX; hand.y = e.clientY; hand.goal = 1; }, away = () => { hand.goal = 0; }; addEventListener('pointermove', point, { passive: true }); document.documentElement.addEventListener('pointerleave', away);
    works.warm(0); prints.warm(0); const early = window.setTimeout(branches.warm, 1200); let next = 1; const idleLoad = window.setInterval(() => { if (next >= GAME_ANALYSES.length) return clearInterval(idleLoad); if (next < PROJECTS_DATA.length) works.warm(next); prints.warm(next++); }, 500);

    /** 章 i の、うさぎの居場所と姿勢。作品と分析の章では、選んだものの所へ跳ぶ */
    function perch(i: number, view: View, home: Spot | null, dt: number): Puppet {
      const { stand: seat } = AREAS[i], stop: Spot = view.alone ? [0, 0] : stopOf(i, view.asp), floor = floorOf(i, view.asp, view.alone, brush.tops), x = stop[0] + sideX(seat.side, seat.x, view.asp), me: Puppet = { at: [x, floor(x)], pose: i === 5 ? sit(clock) : stand(clock), face: seat.face, size: seat.size, trail: 0, see: 1, back: [], front: [], tide: 0, shine: 0, slow: 0 };
      if (i === 2 || i === 3) {
        const list = signs(i, i === 2 ? 'lantern' : 'pad', view, home), n = Math.max(0, list.findIndex(one => one.on)), one = list[n]; if (!one) return me; const beside = view.alone && n < list.length - 1 ? 0.15 : -0.155, goal: Spot = i === 2 ? [one.x + beside, floor(one.x + beside)] : [one.x, one.y + 0.012], { at, t, way } = jumps[i - 2](goal, n, dt, calm);
        me.at = at; me.face = t < 1 ? way : 1; me.trail = t < 1 ? 1 : 0; me.pose = t < 1 ? leap(t) : i === 2 ? blend(crouch(clock), stand(clock, [beside > 0 ? -0.75 : 0.75, 0.55]), ease('land2', 1, dt, 9)) : stand(clock, [0.3, 0.7]); if (t < 1) ease('land2', 0, 1, 99);
      }
      return me;
    }
    const lookAt = (me: Puppet, view: View): Spot | null => { if (hand.see < 0.3) return null; const [x, y] = fromPx(view, hand.x, hand.y), dx = (x - me.at[0]) * me.face, dy = y - me.at[1] - me.size * 0.75, far = Math.hypot(dx, dy) || 1, k = Math.min(1, far * 1.6); return [dx / far * k, dy / far * k]; };
    function seat(i: number, view: View, home: Spot | null, dt: number) {
      const me = perch(i, view, home, dt), stop: Spot = view.alone ? [0, 0] : stopOf(i, view.asp), set: Stage = { stop, asp: view.asp, seat: me.at, floor: floorOf(i, view.asp, view.alone, brush.tops), pane: i === 2 || i === 3 ? signs(i, 'pane', view, home)[0] ?? null : null, time: clock, alone: view.alone }, egg = EGGS[i], t = acts.at(egg), look = lookAt(me, view); if (look && me.trail === 0) me.pose = { ...me.pose, look: me.pose.look.map((v, k) => mix(v, look[k], hand.see * 0.9)) as Spot };
      if (egg === 'fruit') me.front.push(...fruits(set, Math.max(0, t), acts.look(egg), me.size)); const prop = t < 0 ? idle(egg, set, acts.look(egg)) : null; if (prop) (egg === 'leaf' || egg === 'plume' ? me.front : me.back).push(prop); return { me: t >= 0 ? perform(egg, t, me, set) : me, set };
    }
    function show(view: View, me: Puppet, extra: Decor, { dt, level, veil, home }: { dt: number; level: number | null; veil: number; home: (i: number) => Spot | null }) {
      const on = view.f < 0.02 ? view.i : -1, list = [[2, works], [3, prints]] as const;
      const seen = brush.draw(view, me, extra, { path: view.alone ? [] : path, pace, hand, time: clock, dt, level, veil, picture: (size, shift) => { for (const [i, set] of list) { if (Math.abs(view.i + view.f - i) > 0.98) continue; const one = signs(i, 'pane', view, home(i))[0], n = signs(i, i === 2 ? 'lantern' : 'pad', view, home(i)).findIndex(s => s.on); if (one) set.draw(Math.max(0, n), brush.boxOf(view, one, shift), size, dt, { on: on === i, calm, tint: i === 2 ? [0.75, 1, 0.9] : [0.7, 0.86, 1], see: 1 }); } } });
      if (seen) heads.set(view.i, toPx(view, seen.top)); return seen;
    }
    return {
      sized(w, h, s) { [wide, high] = [w, h]; brush.sized(w, h, s); key = ''; },
      draw({ p, dt, main, veil }) {
        const thin = !wideScreen.matches, held = main && HOLDS && !thin, flow = main && thin, asp = wide / high; slow += ((Math.max(acts.look('ember'), clamp(acts.at('ember') - 0.35) * (acts.at('ember') < 1.7 ? 1 : 0))) - slow) * (1 - Math.exp(-dt * 7)); const step = calm ? 0 : dt * (1 - 0.86 * slow); clock += step; hand.see += (hand.goal * (main ? 1 : 0) - hand.see) * (1 - Math.exp(-dt * 4));
        const now = `${flow}${asp.toFixed(3)}`; if (now !== key) { key = now; brush.trees.put(laid(flow ? LOOSE : asp, flow)); path.length = 0; }
        const chapter = Math.round(p); acts.tick(dt, p, main, egg => { const [x, y] = heads.get(EGGS.indexOf(egg)) ?? [wide / 2, high / 2]; return egg === 'tide' ? { x: x - 210, y: y + 70 } : { x, y }; }); const places: Record<string, { at: Spot; r: number } | null> = {};
        if (flow) {
          brush.clear(); IDS.forEach((id, i) => {
            const r = document.querySelector(`#${id} [data-band]`)?.getBoundingClientRect(); if (!r || r.bottom < 2 || r.top > high - 2 || r.width < 2) return; const { slim } = AREAS[i], unit = r.height / slim.tall, view: View = { box: [r.left, r.top, r.width, r.height], unit, fit: [r.width / 2 / unit, slim.tall / 2, 0], cam: [slim.x, slim.y], i, f: 0, alone: true, asp: LOOSE }, { me, set } = seat(i, view, null, step);
            const pane = i === 3 ? signs(3, 'pane', view, null)[0] : null; show(view, me, decor(i, view, { stop: [0, 0], held: false, time: clock, dt, tide: me.tide, shine: me.shine }), { dt: step, level: pane ? pane.y - pane.h / 2 - 0.05 + me.tide : null, veil: 0, home: () => null }); const spot = restOf(EGGS[i], set); places[EGGS[i]] = spot && i === chapter ? { at: toPx(view, spot.at), r: spot.r * unit } : null;
          });
        } else {
          const i = Math.min(4, Math.floor(p + 1e-4)), f = clamp(p - i), whole = f < 0.002 ? i : f > 0.998 ? i + 1 : -1, A = stopOf(i, asp), B = stopOf(i + 1, asp), k = soft(f), cam: Spot = whole >= 0 ? stopOf(whole, asp) : [mix(A[0], B[0], k), mix(A[1], B[1], k)], unit = high / 2, view: View = { box: [0, 0, wide, high], unit, fit: [asp, 1, 0], cam, i: whole >= 0 ? whole : i, f: whole >= 0 ? 0 : f, alone: false, asp }, home = (n: number) => (held ? stopOf(n, asp) : null);
          // 章の中身を、森と一緒に動かす。遠くの章は、透けさせておく（森の中では、すぐ上や隣にある）。スクロールの分は、CSS の側で打ち消してある
          IDS.forEach((_, n) => { const stop = stopOf(n, asp), see = 1 - ramp(0.40, 0.82, Math.abs(p - n)), text = held ? `${((stop[0] - cam[0]) * unit).toFixed(1)}px ${((cam[1] - stop[1]) * unit).toFixed(1)}px` : '', all = `${text}/${see.toFixed(2)}`; if (kept[n] === all) return; const box = inner(n); if (!box) return; kept[n] = all; box.style.translate = text; box.style.opacity = held && see < 1 ? see.toFixed(2) : ''; box.style.pointerEvents = held && see < 0.5 ? 'none' : ''; });
          const lake = stopOf(3, asp)[1] + AREAS[3].water!, wet = view.i + view.f > 2.001; let me: Puppet, extra: Decor;
          if (whole >= 0) { const own = seat(whole, view, home(whole), step); me = own.me; extra = main ? decor(whole, view, { stop: stopOf(whole, asp), held, time: clock, dt, tide: me.tide, shine: me.shine }) : { back: [], front: [], float: [], vines: [] }; const spot = main ? restOf(EGGS[whole], own.set) : null; if (spot) places[EGGS[whole]] = { at: toPx(view, spot.at), r: spot.r * unit }; }
          else {
            const a = seat(i, view, home(i), step), b = seat(i + 1, view, home(i + 1), step), lights = i === 1 ? steps(a.me.at, b.me.at) : [], move = travel(i, f, [a.set.seat, b.set.seat], clock, { lights, level: lake, floor: floorOf(i, asp, false, brush.tops) }), more = [decor(i, view, { stop: A, held, time: clock, dt, tide: 0, shine: 0 }), decor(i + 1, view, { stop: B, held, time: clock, dt, tide: 0, shine: 0 })];
            me = { ...a.me, at: move.at, pose: move.pose, face: move.face, trail: move.trail, size: mix(AREAS[i].stand.size, AREAS[i + 1].stand.size, k), see: 1, back: [...a.me.back, ...b.me.back, ...stepLights(lights, f)], front: [...a.me.front, ...b.me.front] }; extra = { back: more.flatMap(one => one.back), front: more.flatMap(one => one.front), float: more.flatMap(one => one.float), vines: more.flatMap(one => one.vines) };
          }
          pace += (me.trail - pace) * (1 - Math.exp(-dt * 8)); const seen = show(view, me, extra, { dt: step, level: wet && whole !== 5 ? lake + me.tide : null, veil, home }); if (seen) { path.push(seen.chest); if (path.length > 24) path.shift(); } else path.length = 0;
        }
        lay(places, wide, high);
      },
      drop() { clearInterval(idleLoad); clearTimeout(early); works.drop(); prints.drop(); acts.stop(); IDS.forEach((_, n) => { const box = inner(n); if (box) box.style.translate = box.style.opacity = box.style.pointerEvents = ''; }); removeEventListener('pointermove', point); document.documentElement.removeEventListener('pointerleave', away); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    };
  }),
};
