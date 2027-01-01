import { Matrix4, type PerspectiveCamera, Vector3 } from 'three';
import { gulp } from '../../kirby/cover';
import { type Egg, HOLDS, link, onTouch, say, WIDE } from '../../kirby/link';
import type { Staged } from '../../scene/runner';
import { journey, rest } from '../journey';
import { clamp } from '../maths';
import { plays } from '../plays';
import { practice } from '../practice';
import { box, lay as pin, seenAt, type View as Pane } from '../views';
import { finger } from './finger';
import { life } from './life';
import { STEP } from './hours';
import { hide } from './looks';
import { mochi, type Mood } from './mochi';
import { pups } from './pup';
import { BALL, GAPE, mould } from './skin';
import { chapterOf, STATIONS, stationOf } from './stations';
import { street } from './street';
import { between, type Spot, theatre, viewOf } from './theatre';
import { PLAYS, SPOTS, tricks } from './tricks';
import { type Leg, type Walker, walker } from './walk';
import { frontArticles } from '../../../content/front-page';

const ARTICLES = frontArticles('kirby');

const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'], LAST = 5, /** 地平線の高さ（窓の割合。-1 が下の端） */ LINE = -0.36, /** 飛んでいる途中で、文章を出し始める所（ここまで来ると、景色は、もうほとんど流れない） */ SETTLED = 0.52, EGGS = Object.keys(SPOTS) as Egg[];
/** 口が窓をふさぎきるまでは、前のページの絵のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!gulp.falling()) last = still(); return last; }; }
/** いま見ている章（はじめに、どの置き場から作るか） */
function here() { for (let i = LAST; i > 0; i--) { const top = document.getElementById(IDS[i])?.getBoundingClientRect().top; if (top !== undefined && top <= 1) return i; } return 0; }
const part = (i: number, name: string) => document.querySelector<HTMLElement>(`#${IDS[i]} ${name}`);
/** 章 i の、物を重ねる四角（描く範囲の左上から見た px） */
function seatOf(i: number, base: { left: number; top: number }, w: number, h: number): Spot { const r = part(i, '[data-seat]')?.getBoundingClientRect(); return r && r.width > 4 ? { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height } : { x: w * 0.5, y: h * 0.35, w: w * 0.4, h: h * 0.45 }; }

/** 星之卡比 探索发现 の世界：草に埋もれた 1 本の通りと、置き去りの旧い物。小さなもちが、章ごとに 1 つずつ、ひと口でほおばっていく */
export const KIRBY_STREET: Staged = {
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_300_000, 900_000], chase: Infinity }, async ({ calm, small, gone }) => {
    const th = await theatre(canvas, small), road = await street(th, small, ARTICLES.length), wide = matchMedia(WIDE), entry = stationOf(clamp(Math.round(still() ?? here()), 0, LAST), link.work); await road.make(entry); await rest(); await road.near(entry, 0);
    const [ball, gape] = [mould(BALL), mould(GAPE)], skin = hide(small, th.env), rabbit = mochi(skin, ball, gape, small); th.scene.add(rabbit.all); await rest(); const little = pups(th.env, ball, gape, 5), eggs = tricks(road.kit, little, th.env), alive = life(th, road, skin, small, calm); th.scene.add(little.all, eggs.caps); await rest();
    const acts = plays(PLAYS, onTouch, say, calm), poke = finger(), lone = walker(road), each = IDS.map(() => walker(road)), eyes = new Map<number, PerspectiveCamera>(), tones = IDS.map(() => '');
    const mood: Mood = { open: 0, at: new Matrix4(), thing: ball, on: new Matrix4(), grip: 0, cover: 1, wave: [0, 0, 0], dent: { at: new Vector3(), deep: 0, wide: 0.3 }, swell: 0, shut: 0, look: [0, 0], rush: new Vector3(), time: 0, dt: 0 };
    let [W, H, on, seen, hurry, was, blank] = [4, 4, -1, null as Element | null, 0, 0, false];
    /** 章の印：data-on は、文章を見せている章（飛んでいる間は、景色が落ち着くまで、どの章も見せない）、data-there は、もちが着いて、物を含んでいる章 */
    const lay = (i: number, yes: boolean, name = 'data-on') => { const el = document.getElementById(IDS[i]); if (el && el.hasAttribute(name) !== yes) el.toggleAttribute(name, yes); };

    /** 1 つの眺めを描く。seat は、章ごとの物の四角。spot（章の帯）がなければ、窓いっぱい。chief は、彩蛋とマウスを受け持つ眺め */
    function shoot(who: Walker, leg: Leg, seat: (chapter: number) => Spot, w: number, h: number, spot: Spot | null, chief: boolean, dt: number, time: number) {
      const moving = leg.from >= 0 && leg.t < 1, view = (i: number) => viewOf(road.stops[i]!.face, seat(chapterOf(i)), w, h, LINE), now = moving ? between(view(leg.from), view(leg.to), leg.k) : view(leg.to), hour = moving ? leg.from + (leg.to - leg.from) * leg.k : leg.to, light = road.day(hour, now.x + (hour * STEP - now.x) * 0.6);
      // 飛んでいる間は、少し下がって撮る（跳び上がったもちが、窓の上へ切れないように）
      if (moving) now.z += 2.6 * Math.sin(Math.PI * leg.k);
      // 帯では、空の上のほうの濃い色を使わない。上の端の色を、そのまま、文章のうしろの地に敷いて、ひと続きに見せる
      if (spot) { const i = chapterOf(leg.to), tone = light.sky[0].copy(light.sky[1]).getStyle(); if (tones[i] !== tone) { tones[i] = tone; document.getElementById(IDS[i])?.style.setProperty('--sky', tone); } }
      const come = leg.from >= 0 || leg.t > 0; let dim = 0; th.look(now, w / h); if (come) who.fill(mood, leg, dt, time, calm);
      if (chief) { if (!small && !calm) poke.touch(mood, th.eye, leg.t >= 1 ? road.stops[leg.to] : null, dt); dim = eggs.tick({ stops: road.stops, mood, time, dt, at: acts.at, look: acts.look, dusk: hour > STATIONS - 1.8 }); } else mood.dent.deep = 0;
      road.view(now, w / h, time); alive.tick(leg, dt, time, dim, acts.at('ring') >= 0); alive.shine(leg, dt, eggs.drift); rabbit.all.visible = come; if (come) rabbit.set(mood); th.shoot(spot);
    }
    /** 押す所：その置き場にある彩蛋だけ */
    const spotsOf = (station: number, camera: PerspectiveCamera, view: Pane) => ({ camera, view, spots: Object.fromEntries(EGGS.filter(egg => PLAYS[egg].chapter === station).map(egg => { const { all, spots } = road.stops[station]!.thing, spot = spots![SPOTS[egg]]; return [egg, { at: new Vector3(...spot.at).applyMatrix4(all.matrixWorld), r: spot.r }]; })) });
    /** 用意：使うものを、ぜんぶ、小さく描く */
    const once = () => { eggs.show(true); lone.stand(entry); th.wipe(); shoot(lone, lone.step(entry, 0), () => ({ x: 48, y: 20, w: 40, h: 32 }), 96, 60, null, false, 0, 1); th.done(true); th.done(false); eggs.show(false); };
    th.sized(96, 60, 1); if (!gone()) await practice(th.renderer, once); if (!gone()) { once(); await rest(); } lone.clear();
    // 残りの物は、見せ始めてから、近い順に、休み休み作る
    void (async () => { const order = Array.from({ length: STATIONS }, (_, i) => i).filter(i => i !== entry).sort((a, b) => Math.abs(a - entry) - Math.abs(b - entry)); await new Promise(done => setTimeout(done, 400)); for (const i of order) { if (gone()) return; await road.make(i); await rest(); await road.near(i, 0); await rest(); } })().catch(() => {});

    /** 章を画面に留めて、もちが、物から物へ渡っていく */
    function pinned(p: number, dt: number, time: number) {
      const goal = clamp(Math.round(p), 0, LAST), target = stationOf(goal, link.work), full: Pane = { x: 0, y: 0, w: W, h: H, on: true };
      // はじめは、左から跳びこんでくる。ほかのページから戻ったときと、入口から来たときは、もう、物を含んで待っている
      if (lone.goal < 0 || (gulp.coming() && goal !== on)) { if (!road.stops[target]) { void road.make(target); return; } if (gulp.coming() || document.querySelector('.world-passage')) lone.stand(target); else lone.enter(target); on = goal; }
      // 一気に遠くへ流れている間は、落ち着くまで、飛び立たない
      const speed = Math.abs(p - was) / Math.max(0.004, dt); was = p; hurry = speed > 2.6 ? hurry + dt : 9; if (lone.idle && lone.goal !== target && (goal === on || (Math.abs(p - on) > 0.52 && hurry > 0.7)) && lone.leave(target)) { on = goal; hurry = 0; }
      const leg = lone.step(target, dt), still = leg.t >= 1, calmed = still || (leg.from >= 0 && chapterOf(leg.from) === on) || leg.t > SETTLED; IDS.forEach((_, i) => { lay(i, i === on && calmed); lay(i, still && i === chapterOf(leg.to), 'data-there'); }); acts.tick(dt, still ? leg.to : -9, true, egg => seenAt(eggs.mouth(egg), th.eye, full));
      th.wipe(); shoot(lone, leg, i => seatOf(i, part(i, '.kb-in')?.getBoundingClientRect() ?? { left: 0, top: 0 }, W, H), W, H, null, true, dt, time); th.done(true); pin('.world-kirby', still ? [spotsOf(leg.to, th.eye, full)] : [], W, H);
    }
    /** 章が縦に流れる版面：見えている章の帯を、1 つずつ描く。もちは、帯が見えてから、跳びこんでくる */
    function flowing(dt: number, time: number) {
      on = -1; lone.clear(); const slim = !wide.matches, middle = (view: Pane) => Math.abs(view.y + view.h / 2 - H / 2), views = IDS.flatMap((_, i) => { lay(i, true); const el = part(i, slim ? '[data-band]' : '.kb-in'), view = el ? box(el, H) : null; return view?.on ? [{ i, view }] : []; }), chief = views.reduce((best, { i, view }) => (best < 0 || middle(view) < middle(views.find(one => one.i === best)!.view) ? i : best), -1), spots: Parameters<typeof pin>[1] = [];
      acts.tick(dt, chief >= 0 && each[chief].idle && each[chief].goal >= 0 ? each[chief].goal : -9, true, egg => { const i = chapterOf(PLAYS[egg].chapter), one = views.find(view => view.i === i); return one ? seenAt(eggs.mouth(egg), eyes.get(i) ?? th.eye, one.view) : { x: W / 2, y: H / 2 }; }); th.wipe();
      for (const { i, view } of views) {
        const who = each[i], target = stationOf(i, link.work); if (!road.stops[target]) { void road.make(target); if (who.goal < 0) continue; }
        else if (calm || (who.goal < 0 && gulp.coming())) who.stand(target); else if (who.goal < 0) { if (view.y + view.h * 0.42 < H && view.y + view.h > H * 0.2) who.enter(target); } else if (who.idle && who.goal !== target) who.leave(target);
        const main = i === chief, step = main ? dt : 0, leg = who.goal < 0 ? { from: -1, to: target, t: 0, k: 1 } : who.step(target, dt); shoot(who, leg, () => seatOf(i, { left: view.x, top: view.y }, view.w, view.h), view.w, view.h, view, main, step, time); lay(i, leg.t >= 1, 'data-there'); const eye = th.eye.clone(); eyes.set(i, eye); if (leg.t >= 1) spots.push(spotsOf(leg.to, eye, view));
      }
      th.done(false); pin('.world-kirby', spots, W, H);
    }
    return {
      sized(w, h, by) { [W, H] = [w, h]; th.sized(w, h, by); blank = false; },
      draw({ p, dt, time, main }) {
        if (!main) { if (!blank) { blank = true; th.renderer.setRenderTarget(null); th.renderer.setClearColor(0x6cc6fb, 1); th.renderer.clear(); } acts.tick(dt, -9, false, () => ({ x: 0, y: 0 })); pin('.world-kirby', [], W, H); return; }
        const end = document.getElementById('ending'); if (!end) return; if (end !== seen || blank) { seen = end; blank = false; on = -1; lone.clear(); each.forEach(who => who.clear()); tones.fill(''); }
        if (HOLDS && !calm && wide.matches) pinned(p, dt, time); else flowing(dt, time);
      },
      drop() { poke.drop(); acts.stop(); alive.drop(); eggs.drop(); little.drop(); rabbit.drop(); skin.drop(); road.drop(); th.drop(); IDS.forEach((_, i) => { lay(i, false); lay(i, false, 'data-there'); }); },
    };
  }),
};
