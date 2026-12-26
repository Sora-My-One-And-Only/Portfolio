import { type Mesh, type PerspectiveCamera, type Scene, WebGLRenderer } from 'three';
import { link } from '../../scarlet/link';
import { WIDE } from '../../scarlet/wide';
import { slit } from '../../scarlet/slit';
import type { Staged } from '../../scene/runner';
import { journey, rest } from '../journey';
import { clamp, mix, ramp } from '../maths';
import { closet } from './agent';
import { cables, type Plan } from './cables';
import type { Air } from './cel';
import { cover } from './cover';
import { eggs } from './eggs';
import { mind } from './mind';
import { path } from './path';
import { powers } from './powers';
import { roof } from './roof';
import { INKS, splinter, stencil, strokes } from './strokes';
import { talk } from './talk';
import { corners, frame, lay, look, type Point, seenAt, type View } from './views';

/** 幕がふさぎきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!slit.falling()) last = still(); return last; }; }
/** 表紙で、線の束を、だれの背中のどの口につなぐか。over：天井での、横のずれ */
const BACKS = [[0, 0, 0, -0.20], [6, 0, 1, 0.05], [1, 0, 2, 0.13], [3, 1, 0, -0.06], [5, 1, 1, 0.12], [4, 2, 2, 0.03]] as const;

/** SCARLET NEXUS の世界：白い霧と、上から垂れた線。線を挿した所にだけ、色と力が通る。絵を描く所は、画面の部品（data-view）の場所にぴったり合わせる */
export const SCARLET_WORLD: Staged = {
  run: (canvas, still, ...rests) => journey([canvas, patient(still), ...rests], { pixels: [2_700_000, 1_150_000], chase: Infinity }, async ({ calm, gone }) => {
    const renderer = new WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
    renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.autoClear = false; renderer.setClearColor('#eef2f7');
    const pen = strokes(4800), inner = strokes(900), knife = stencil(), lines = cables(), head = mind(), play = eggs(calm), wind: Point = { x: -999, y: -999 }, glow = [0, 0, 0, 0], broad = matchMedia(WIDE);
    await rest(); const kit = await closet(rest);
    await rest(); const front = cover(kit), panels = powers(kit); await rest(); const duo = talk(kit), top = roof(kit), road = path(kit), { spot } = play;
    const scenes: [Scene, PerspectiveCamera][] = [[front.far, front.camera], [front.near, front.camera], ...panels.map(one => [one.scene, one.camera] as [Scene, PerspectiveCamera]), [duo.scene, duo.camera], [top.scene, top.camera], [road.scene, road.camera]];
    await rest(); if (!gone()) await Promise.all(scenes.map(([scene, camera]) => renderer.compileAsync(scene, camera)));
    let [wide, high, unit, near] = [2, 2, 1, 0];
    const blow = ({ clientX, clientY, pointerType }: PointerEvent) => { if (pointerType === 'mouse') { wind.x = clientX; wind.y = clientY; } }, calmAir = () => { wind.x = wind.y = -999; }; addEventListener('pointermove', blow, { passive: true }); document.documentElement.addEventListener('pointerleave', calmAir);

    const whole = () => { renderer.setScissorTest(false); renderer.setViewport(0, 0, wide * unit, high * unit); }, show = (scene: Scene, camera: PerspectiveCamera, sky: Air, view: View) => { frame(renderer, view, camera, sky, high, unit); renderer.render(scene, camera); };
    const deco = (plans: (Plan | null)[], dt: number, time: number) => { lines.deco.forEach((one, i) => { one.mesh.visible = !!plans[i]; if (plans[i]) one.tick(dt, time, plans[i]!, wind, high, calm); else one.reset(); }); whole(); lines.render(renderer, pen.camera, 'soft'); };
    /** 端に垂れた、だれにもつながっていない線 */
    const loose = (dt: number, time: number) => deco([0.030, 0.965, 0.012, 0.050, 0.940, 0.985, 0.070].map((x, i) => ({ from: { x: x * wide, y: -20 }, to: null, live: false, slack: 0.3 + 0.35 * (i % 3) })), dt, time);

    return {
      sized(w, h, scale) { [wide, high, unit] = [w, h, scale]; renderer.setSize(Math.round(w * scale), Math.round(h * scale), false); pen.sized(w, h, scale); inner.sized(w, h, scale); lines.unit(scale); lines.size(mix(0.8, 1.15, ramp(700, 1300, h))); },
      draw({ p, dt, time, main }) {
        play.tick(dt, p, main); whole(); renderer.clear();
        if (!main) { const all: View = { x: 0, y: 0, w: wide, h: high, on: true }; front.tick(time, 0, 0, 0, 0, { x: 0, y: 0 }); show(front.far, front.camera, front.sky, all); loose(dt, time); return; }
        const { views, sockets, names } = look(high), touchy = !broad.matches, { work } = lines, plans: Record<string, Plan> = {}, pointer = { x: clamp(wind.x / wide) * 2 - 1, y: clamp(wind.y / high) * 2 - 1 }, spots: Parameters<typeof lay>[0] = [];
        pen.begin();

        // 0 表紙：街 → 線 → うさぎ
        if (views.cover?.on) {
          const view = views.cover; frame(renderer, view, front.camera, front.sky, high, unit); front.tick(time, dt, play.hold(), play.busy(), play.near.cone, wind.x < -9 ? { x: 0, y: 0 } : pointer); renderer.render(front.far, front.camera); front.near.updateMatrixWorld(true);
          const plan: (Plan | null)[] = Array(7).fill(null); for (const [rope, who, port, over] of BACKS) { const to = seenAt(front.crew[who].ports[port].clone().applyMatrix4(front.crew[who].all.matrixWorld), front.camera, view); plan[rope] = { from: { x: to.x + over * view.h, y: view.y - view.h * (touchy ? -0.01 : 0.10) }, to, live: true, slack: 1.05 }; }
          plan[2] = { from: { x: view.x + view.w * (view.w > view.h ? 0.435 : 0.06), y: view.y - 30 }, to: null, live: false, slack: 0.6 }; deco(plan, dt, time); renderer.clearDepth(); show(front.near, front.camera, front.sky, view);
          front.prop.getWorldPosition(spot.cone.at); spot.cone.at.y += 0.16; spot.cone.r = 0.30; spots.push({ spots: { cone: spot.cone }, camera: front.camera, view });
        }

        // 1 プロフィール：4 つの斜めの枠。指していなければ、線が順に回っていく
        const shown = [0, 1, 2, 3].filter(i => views[`power-${i}`]?.on);
        if (shown.length) {
          const mid = (i: number) => Math.abs(views[`power-${i}`].y + views[`power-${i}`].h / 2 - high * 0.46), now = link.power >= 0 ? link.power : calm ? 0 : touchy ? shown.reduce((a, b) => (mid(b) < mid(a) ? b : a)) : Math.floor(time / 5.2) % 4;
          for (const i of shown) {
            const view = views[`power-${i}`], one = panels[i], shape = one.flip ? 'down' : 'up', edge = corners(view, shape); glow[i] += ((work[i].live > 0.5 ? 1 : 0) - glow[i]) * (calm ? 1 : 1 - Math.exp(-dt * 7)); const k = glow[i];
            whole(); knife.cut(renderer, pen.camera, edge, i + 1); renderer.clearDepth(); frame(renderer, view, one.camera, one.sky, high, unit); one.tick(time, dt, k); renderer.render(one.scene, one.camera);
            inner.begin(); one.draw(inner, view, time, k); inner.end(); inner.within(i + 1); whole(); renderer.render(inner.scene, inner.camera);
            edge.forEach((a, n) => { const b = edge[(n + 1) % 4]; pen.line(a.x, a.y, b.x, b.y, 1.5, INKS.black, 0.9); });
            // 力が通ると、斜めの 2 辺に赤い線が走り、端が砕ける
            for (const [a, b, s] of [[edge[0], edge[3], one.flip ? 1 : -1], [edge[1], edge[2], one.flip ? -1 : 1]] as const) if (k > 0.02) { const out = 30 * k, [x1, y1, x2, y2] = [a.x - s * out * 0.5, a.y - out * 0.866, mix(a.x, b.x, k) + s * out * 0.5, mix(a.y, b.y, k) + out * 0.866]; pen.line(x1, y1, x2, y2, 4.4 * k, INKS.red); if (s < 0) { splinter(pen, x1, y1, -1, 5 * k, INKS.red, k); splinter(pen, x2, y2, 1, 5 * k, INKS.red, k); } }
          }
          for (const one of sockets) if (+one.rope >= 0) { const live = +one.rope === now; if (live || !touchy) plans[one.rope] = { from: { x: one.x + (+one.rope % 2 ? 40 : -40), y: touchy ? one.y - 62 : -34 }, to: live ? one : { x: one.x + 8, y: one.y - 13 }, live, slack: live ? 1.10 : 1.14, face: live ? 0 : +one.rope % 2 ? -0.34 : 0.30 }; }
        }

        // 2 作品の絵と、3 脳の網の、てっぺん
        for (const one of sockets) if (one.rope === 'work' || one.rope === 'mind') { const to = one.rope === 'mind' && head.crown.x ? head.crown : one; plans[one.rope] = { from: { x: to.x + high * (one.rope === 'mind' ? -0.03 : 0.09), y: touchy && views.mind ? views.mind.y - 22 : -34 }, to: one.live ? to : { x: to.x + 22, y: to.y - 20 }, live: one.live, slack: 1.10, face: one.live ? 0 : -0.4 }; }
        if (views.mind?.on) { head.tick(pen, views.mind, names, link.node, work.mind.live, time, dt, wind); if (plans.mind) plans.mind.to = head.crown; }
        if (views.path?.on) { const view = views.path; whole(); renderer.clearDepth(); frame(renderer, view, road.camera, road.sky, high, unit); road.tick(time, dt, play.walk(), play.hide(), play.near.pot, spot.pot); renderer.render(road.scene, road.camera); const y = view.y + view.h * 0.945; pen.line(view.x, y, view.x + view.w * 0.9, y, 1.3, INKS.grey, 0.8, { fade: 0 }); spots.push({ spots: { pot: spot.pot }, camera: road.camera, view }); }

        // 4 連絡先：2 羽の手から、線がボタンへ
        if (views.talk?.on) {
          const view = views.talk; near += ((work.left.live + work.right.live) / 2 - near) * Math.min(1, dt * 8); whole(); renderer.clearDepth(); frame(renderer, view, duo.camera, duo.sky, high, unit); duo.tick(time, dt, near, play.ask(), play.answer(), play.wave()); renderer.render(duo.scene, duo.camera); duo.find(view);
          const join = link.near || performance.now() - link.sent < 1600; (['left', 'right'] as const).forEach((name, i) => { const goal = sockets.find(one => one.rope === name); plans[name] = { from: duo.hands[i], to: join && goal ? goal : null, live: join, slack: 1.16, hang: 0.13, face: i ? Math.PI / 2 : -Math.PI / 2 }; });
          const plan: (Plan | null)[] = Array(7).fill(null); [3, 4].forEach((rope, i) => { plan[rope] = { from: { x: i ? view.x + view.w + 40 : view.x - 40, y: view.y + view.h * 0.16 }, to: duo.backs[i], live: true, slack: 1.2 }; }); deco(plan, dt, time);
          spot.talk.at.copy(duo.heads[0]); spot.talk.r = 0.44; spots.push({ spots: { talk: spot.talk }, camera: duo.camera, view });
        } else near = 0;

        // 5 お礼：夕方の屋上
        if (views.roof?.on) { const view = views.roof; whole(); renderer.clearDepth(); frame(renderer, view, top.camera, top.sky, high, unit); top.tick(time, dt, play.open(), play.near.gift); renderer.render(top.scene, top.camera); top.draw(pen, view, time, play.open()); top.gift.getWorldPosition(spot.gift.at); spot.gift.at.y += 0.20; spot.gift.r = 0.30; spots.push({ spots: { gift: spot.gift }, camera: top.camera, view }); }

        for (const [name, one] of Object.entries(work)) { const plan = plans[name]; one.mesh.visible = !!plan; if (plan) one.tick(dt, time, plan, wind, high, calm); else one.reset(); }
        lines.plugs(pen, dt); pen.end(); whole(); lines.render(renderer, pen.camera, 'front'); renderer.render(pen.scene, pen.camera); lay(spots, wide, high);
      },
      drop() { play.stop(); removeEventListener('pointermove', blow); document.documentElement.removeEventListener('pointerleave', calmAir); scenes.forEach(([scene]) => scene.traverse(one => { (one as Mesh).geometry?.dispose(); })); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
