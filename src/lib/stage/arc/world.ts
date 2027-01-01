import { compactGraphics } from '../../graphics';
import { type Mesh, PCFShadowMap, Scene, WebGLRenderer } from 'three';
import { deck } from '../../arc/deck';
import { sweep } from '../../arc/sweep';
import { WIDE } from '../../arc/wide';
import type { Staged } from '../../scene/runner';
import { journey, rest } from '../journey';
import { marks } from '../marks';
import { dress, undress } from '../skins';
import { ramp } from '../maths';
import { built } from '../send';
import { bag } from './bag';
import { eggs } from './eggs';
import { ground, page } from './ground';
import { home } from './home';
import { looks } from './looks';
import { closet } from './raider';
import { ribbon } from './ribbon';
import { ride } from './ride';
import { beyond, route, type Route } from './route';
import { shaft } from './shaft';
import { depth, type Plan, survey } from './survey';
import { troop } from './troop';
import { aim, eye, over } from './view';
import { yard } from './yard';

/** 幕がふさぎきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!sweep.falling()) last = still(); return last; }; }

/** ARC Raiders の世界：1 枚の長い海報。4 本の色帯が、表紙から最後まで途切れずに走り、章ごとに、入口・枠・路線図・レール・家の窓になる */
export const ARC_WORLD: Staged = {
  run: (canvas, still, ...rests) => journey([canvas, patient(still), ...rests], { pixels: [2_700_000, 1_150_000], chase: Infinity }, async ({ calm, small, gone }) => {
    const lite = compactGraphics();
    const renderer = new WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' });
    renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.autoClear = false; renderer.setClearColor('#120a1f'); renderer.shadowMap.enabled = !lite; renderer.shadowMap.type = PCFShadowMap;
    const dom = marks(canvas, '.world-arc'), camera = eye(), floor = ground(), band = ribbon(), tail = ribbon(), lines = new Scene(), behind = new Scene(), play = eggs(calm); lines.add(band.under, band.face); behind.add(tail.under, tail.face);
    await rest(); const [dressing, sand, stone] = await Promise.all([looks(renderer, small), dress('sand-ripple', 0.30), dress('rock-mesa', 0.17)]); await rest(); const kit = await closet(dressing, rest);
    await rest(); const crew = troop(kit); await rest(); const land = yard(dressing, sand, stone); await rest(); const lift = shaft(kit, dressing, small); await rest(); const den = home(kit, dressing); await rest(); const line = ride(kit, dressing);
    await rest(); const pack = await bag(dressing, rest), scenes = [crew.scene, pack.scene, land.scene, lift.scene, den.scene, line.scene, lines, floor.scene];
    let [down, age, pixels, shown] = [0, 9, 2, ''], plan: Plan | null = null, way: Route | null = null;

    /** 版面を量り直す。変わっていたら、帯と物を置き直す */
    function measure() {
      const next = survey(canvas.clientWidth, canvas.clientHeight, matchMedia(WIDE).matches); age = 0; if (!next || next.key === plan?.key) return;
      plan = next; way = route(next); const { tops, at, wide } = next, chapter = (y: number) => { let n = 0; while (n < 5 && y < tops[n + 1]) n++; return n; };
      // 宙に浮いてゆれるのは、表紙の斜めの所と、章と章の間だけ。文字や枠に添う所では、ゆらさない
      band.build(way.lanes, y => (chapter(y) % 2 && chapter(y) < 5 ? 0 : 1), y => ramp(tops[1] + 0.4, tops[1] + 3.4, y)); pack.set(next); shown = '';
      if (at.sun) { crew.all.scale.setScalar(at.sun.w / 6); } if (at.cage) lift.all.scale.setScalar(at.cage.h / 3.5); if (at.ring) den.room.scale.setScalar(at.ring.w / 6); land.scene.scale.setScalar(wide ? 1 : 0.72);
    }
    await rest(); if (!gone()) { measure(); tail.build(beyond(8.9), () => 1, () => 1); await built(renderer, scenes.map(scene => [scene, camera])); }

    return {
      sized(wide, high, scale) { pixels = Math.round(wide * scale); renderer.setSize(pixels, Math.round(high * scale), false); camera.aspect = wide / high; age = 9; tail.build(beyond(5 * wide / high), () => 1, () => 1); },
      draw({ p, dt, time, main }) {
        const at = main ? depth(canvas.clientHeight) : null; if (at !== null) { down = at; age += dt; if (age > 0.25) measure(); }
        play.tick(dt, p, main); page.time.value = time; page.leaf.value.set(10 * camera.aspect, main ? down : 0, pixels); const mode = main && plan ? 'page' : 'alone'; if (mode !== shown) { shown = mode; if (mode === 'page') floor.set(plan!); else floor.alone(); }
        over(camera, main ? down : 0); renderer.clear(); renderer.render(floor.scene, camera); renderer.clearDepth();
        if (mode === 'alone' || !plan || !way) { tail.tick(dt, time, 8, calm); renderer.render(behind, camera); return; }
        const { tops, at: box, wide } = plan, on = (i: number) => -tops[i] < down + 10.9 && (i === 5 || -tops[i + 1] > down - 0.9), draw = (scene: Scene) => { renderer.render(scene, camera); renderer.clearDepth(); };
        const sink = Math.max(0, p - 4) * 5.5;
        if (on(4) && box.cage) { land.tick(time, play.alarm(), play.aim(), !wide, wide ? -8.2 : -5.0); aim(camera, box.cage.x, box.cage.y, down); draw(land.scene); over(camera, down); }
        band.share.glow.value.forEach((k, i, all) => { const goal = deck.row >= 0 && way!.rows[deck.row]?.lane === i ? 1 : 0; all[i] = k + (goal - k) * (1 - Math.exp(-dt * 10)); }); band.share.ripple.value = play.play(); band.tick(dt, time, down, calm); draw(lines);
        if (on(2) && box.pack) { pack.tick(dt, time, deck.at, play.t.duck, play.near.duck, down, calm); draw(pack.scene); }
        if (on(3) && wide) { line.tick(way, band, plan.key, deck.stop, 0.74 * Math.min(1, plan.half / 8.2), dt, time, calm); draw(line.scene); }
        if (on(0) && box.sun) { crew.tick(time, play.hands(), play.near.hands); aim(camera, box.sun.x, box.sun.y, down); draw(crew.scene); }
        if (on(4) && box.cage) { lift.tick(time, dt, sink, play.hide(), play.near.eye, play.alarm(), play.aim()); aim(camera, box.cage.x, box.cage.y, down); draw(lift.scene); }
        if (on(5) && box.ring) { den.tick(time, play.play(), play.near.flute); aim(camera, box.ring.x, box.ring.y, down); draw(den.scene); }
        // 押せる所は、その章の場面の見え方に合わせて置く
        const near = Math.round(p), { spot } = play;
        if (near === 0 && box.sun) { crew.me.head.getWorldPosition(spot.hands.at); spot.hands.at.y -= 0.02 * box.sun.w; spot.hands.r = box.sun.w * 0.25; aim(camera, box.sun.x, box.sun.y, down); }
        else if (near === 4 && box.cage) { land.beast.getWorldPosition(spot.eye.at); spot.eye.r = wide ? 2.7 : 2.4; aim(camera, box.cage.x, box.cage.y, down); }
        else if (near === 5 && box.ring) { den.piper.body.getWorldPosition(spot.flute.at); spot.flute.at.y += box.ring.w * 0.09; spot.flute.r = box.ring.w * 0.15; aim(camera, box.ring.x, box.ring.y, down); }
        else { over(camera, down); if (box.duck) { spot.duck.at.set(box.duck.x, box.duck.y, 0); spot.duck.r = Math.min(box.duck.w, box.duck.h) * 0.46; } }
        dom.sync(camera, p, { spots: play.spots(near) });
      },
      drop() { play.stop(); dressing.drop(); undress({ sand, stone }); band.drop(); tail.drop(); floor.drop(); pack.drop(); scenes.forEach(scene => scene.traverse(one => { (one as Mesh).geometry?.dispose(); })); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
