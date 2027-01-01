import { SceneTextureLoader } from '../scene-textures';
import { compactGraphics } from '../../graphics';
import { Group, type Mesh, NoColorSpace, Scene, WebGLRenderer } from 'three';
import { deck } from '../../dive/deck';
import { hatch } from '../../dive/hatch';
import { WIDE } from '../../dive/wide';
import type { Staged } from '../../scene/runner';
import { emblem } from '../emblem';
import { journey, rest } from '../journey';
import { marks } from '../marks';
import { clamp, mix, ramp } from '../maths';
import { compiled } from '../practice';
import { onto, type Sheet } from '../sheet';
import { call } from './call';
import { chart } from './chart';
import { dawn } from './dawn';
import { eggs } from './eggs';
import { field, FLOOR, STEP } from './field';
import { load, print } from './ink';
import { orbit } from './orbit';
import { fire, foundry, pod, POD, SCREEN } from './pod';
import { POSTERS } from './posters';
import { puffs } from './scraps';
import { descent } from './sky';
import { barracks, ease, recruit } from './soldier';
import { across, eye, type Frame, shift } from './view';
import { FRONT_WORKS } from '../../../content/front-page';

const MANY = FRONT_WORKS.length;
/** ポッドの大きさ。表紙・落ちる間・地上 */
const SIZE = [1.42, 1.22, 1.06], SLIM = [0.80, 0.86, 0.76];
const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'];

/** 舱板がふさぎきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!hatch.falling()) last = still(); return last; }; }

/** HELLDIVERS 2 の世界：6 枚の募集海報。降下ポッドだけは、海報をまたいで、右側をずっと落ちていく */
export const DIVE_WORLD: Staged = {
  run: (canvas, still, ...rests) => journey([canvas, patient(still), ...rests], { pixels: [2_900_000, 1_100_000], chase: Infinity }, async ({ calm, gone }) => {
    const lite = compactGraphics();
    const renderer = new WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' });
    renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.autoClear = false; renderer.setClearColor('#0b0d11');
    const dom = marks(canvas, '.world-dive'), camera = eye(), frame: Frame = { aspect: 1.6, slim: false }, badge = emblem(256); badge.colorSpace = NoColorSpace;
    await rest(); const kit = await barracks(badge, rest);
    await rest(); const space = orbit(badge), sky = descent(), land = field(MANY), map = chart(), poster = await call(kit, badge, rest), sunrise = dawn(kit, badge), sheets = [space, sky, land, map, poster, sunrise];
    await rest(); const works = foundry(badge), pods = FRONT_WORKS.map((_, i) => pod(works, !i)), fall = new Scene(), row = new Group(), blaze = fire(works), dust = puffs();
    const pilot = recruit(kit, { hole: pods[0].hole }), host = recruit(kit, { wind: 0.7 }), stance = ease(), peek = ease();
    pilot.all.scale.set(1.42, 1.42, 0.5); pilot.all.position.set(0, -0.93, -0.06); pods[0].port.add(pilot.all); pods[0].body.add(blaze); pods.forEach(one => row.add(one.all)); fall.add(row, host.all, dust.one);
    const loader = new SceneTextureLoader(), textures = FRONT_WORKS.map((work, i) => loader.load(work.image, texture => { texture.colorSpace = NoColorSpace; texture.anisotropy = 8; texture.needsUpdate = true; pods[i].pic.value = texture; pods[i].ready.value = 1; }));
    /** それぞれの着陸地点：落ちてくるまでの残り（1 は空の上、0 は着いた）と、開き具合 */
    const site = pods.map(() => ({ left: 1, open: 0, wait: 0 })), light = { site: 0, k: 0 }, shot: Sheet[] = pods.map(one => onto(one.screen, SCREEN.w, SCREEN.h, [0, 0, 0.01]));
    let [wideNow, highNow, shake, walk, was, hopping] = [2, 2, 9, 0, 0, 0];
    const play = eggs({ calm, space, poster, sunrise, pilot: pods[0].port, thud: () => { shake = 0; } });
    await rest(); if (!gone()) { load(POSTERS[0]); await compiled(renderer, [...sheets.map(one => one.scene), fall].map(scene => [scene, camera])); }

    /** 1 枚を刷る。rise は、画面の高さの何倍だけ上へずれているか */
    function stamp(n: number, rise: number, side: number, podRise: number) {
      load(POSTERS[n]); print.side.value = side; const jolt = shake < 0.6 && n >= 2 ? 0.020 * Math.exp(-shake * 9) * Math.sin(shake * 62) : 0;
      print.view.value.set(wideNow, highNow, 0); shift(camera, rise, jolt); renderer.render(sheets[n].scene, camera);
      if (n > 2) return;
      // ポッドは、着くまでは画面に留まり、着いたあとは、海報と一緒に去る
      shift(camera, podRise, jolt); renderer.render(fall, camera);
    }
    /** ポッドと、案内役のうさぎの、いまの姿 */
    function posture(p: number, dt: number, time: number) {
      const { aspect, slim } = frame, sizes = slim ? SLIM : [SIZE[0], SIZE[1], SIZE[2] * Math.min(1, aspect / 1.55)], x = [across(slim ? 0.5 : 0.755, aspect), across(slim ? 0.5 : 0.815, aspect), across(slim ? 0.5 : 0.72, aspect)], here = Math.min(MANY - 1, Math.max(0, Math.round(deck.at))), down = p > 1.985, soft = (speed: number) => (calm ? 1 : 1 - Math.exp(-dt * speed));
      const [a, b] = [ramp(0.02, 1, p), ramp(1.05, 2, p)], size = mix(mix(sizes[0], sizes[1], a), sizes[2], b), rest = FLOOR - POD.foot * sizes[2] - 0.58 * sizes[2], airX = mix(mix(x[0], x[1], a), x[2], b), airY = mix(mix(slim ? -2.35 : 0.10, slim ? -1.5 : 0.15, a), rest, b * b), rough = calm ? 0 : ramp(0.05, 0.5, p) * (1 - ramp(1.7, 1.97, p));
      if (down && was <= 1.985) { shake = 0; dust.burst(x[2], FLOOR + 0.1, 0.5); } was = p; shake += dt;
      light.k += ((down && site[here].left > 0.99 && here !== 0 ? 1 : site[here].left > 0 && down && here !== 0 ? 0.8 : 0) - light.k) * soft(14); if (site[here].left > 0) light.site = here;
      pods.forEach((one, i) => {
        const at = site[i], mine = i === here, first = i === 0;
        if (first) at.left = 0; else if (!down) at.left = 1;
        else if (mine && at.left > 0) { at.wait += dt; if (calm) at.left = 0; else if (at.wait > 0.34) { at.left = Math.max(0, at.left - dt / 0.30); if (!at.left) { shake = 0; dust.burst(x[2] + (i - deck.at) * STEP, FLOOR + 0.1, 0.5); } } } else if (at.left > 0) at.wait = 0;
        const want = down && mine && !at.left && Math.abs(deck.at - i) < 0.42 ? 1 : 0; at.open = calm ? want : clamp(at.open + (want ? dt / 0.95 : -dt / 0.42) * (want && shake < 0.16 ? 0 : 1));
        const lead = first && !down; one.all.visible = lead || (down && at.left < 1); if (!one.all.visible) return;
        one.all.position.set(lead ? airX : x[2] + (i - deck.at) * STEP, lead ? airY : rest + at.left * 24, 0); one.all.scale.setScalar(lead ? size : sizes[2]); one.pose(lead ? 0 : at.open, !slim);
        one.body.rotation.set(lead ? 0.10 * rough : 0, lead ? mix(-0.36, -0.10, ramp(1.2, 1.95, p)) + rough * 0.42 * Math.sin(time * 0.7) : -0.10, lead ? rough * (0.13 + 0.012 * Math.sin(time * 31)) : 0); one.body.position.set(lead ? rough * 0.03 * Math.sin(time * 43) : 0, lead ? rough * 0.035 * Math.sin(time * 37 + 1) : 0, 0);
        one.all.updateMatrixWorld(true);
      });
      works.heat.value = calm ? rough || ramp(0.3, 1, p) * (1 - ramp(1.7, 1.97, p)) : rough; blaze.visible = works.heat.value > 0.03 && !down; pods[0].hole.value.copy(pods[0].port.matrixWorld).invert();
      play.pilot(peek, time); pilot.pose(peek, time);
      // 着いたら、うさぎが降りてきて、作品のそばに立つ。次のポッドへは、跳ねていく
      const goal = here * STEP, far = goal - walk; hopping = Math.abs(far) > 0.05 ? hopping + dt : 0; walk = calm || !down ? goal : walk + clamp(far * 5, -26, 26) * dt; if (Math.abs(goal - walk) < 0.02) walk = goal;
      const out = ramp(0.2, 0.6, site[0].open + +(here > 0)); host.all.visible = down && out > 0.01; host.all.position.set(x[2] + walk - deck.at * STEP + (slim ? 1.45 : -3.25) * out, FLOOR - 0.02, 2.2); host.all.scale.setScalar((slim ? 1.25 : 1.75) * (0.4 + 0.6 * out)); host.all.rotation.y = clamp(far * 0.6, -1.1, 1.1) + (hopping ? 0 : 0.30);
      stance.hop = hopping ? Math.abs(Math.sin(hopping * 11)) : 1 - out > 0.02 ? Math.sin(out * Math.PI) : 0; stance.salute = hopping ? 0 : ramp(0.55, 0.85, site[here].open) * (1 - ramp(3.2, 3.6, site[here].wait)); if (site[here].open > 0.9) site[here].wait += dt; stance.turn = 0.25 * Math.sin(time * 0.5); host.pose(stance, time);
      dust.tick(dt);
    }

    return {
      sized(wide, high, scale) { wideNow = Math.round(wide * scale); highNow = Math.round(high * scale); renderer.setSize(wideNow, highNow, false); frame.aspect = camera.aspect = wide / high; frame.slim = !matchMedia(WIDE).matches; },
      draw({ p, dt, time, main }) {
        print.time.value = time; const n = Math.min(sheets.length - 1, Math.floor(p + 0.0005)), f = Math.max(0, p - n), next = f > 0.0005 && n < sheets.length - 1;
        // 境目は、通りすぎる間だけ、少し傾く。画面の部品（data-tape）も、同じ角度にする
        const lean = main && next ? 2.4 * Math.sin(f * Math.PI) * (n % 2 ? -1 : 1) : 0, a = lean * Math.PI / 180, [cx, cy] = [wideNow / 2, f * highNow]; print.edge.value.set(-Math.sin(a), Math.cos(a), cy * Math.cos(a) - cx * Math.sin(a));
        const tape = document.querySelector<HTMLElement>(`.world-dive [data-tape="${n + 1}"]`); if (tape) tape.style.rotate = `${(-lean).toFixed(3)}deg`;
        play.tick(dt, frame, p, main);
        // 縦長の画面では、章が画面より長いので、絵は、章の下の端にそろえて刷る（文章の下に空けた所に見える）
        const foot = (i: number) => { const box = main && frame.slim ? document.getElementById(IDS[i])?.getBoundingClientRect() : null; return box ? (innerHeight - box.bottom) / innerHeight : p - i; };
        const rise = foot(n), after = next ? foot(n + 1) : 0, podRise = !frame.slim ? Math.max(0, p - 2) : n < 2 ? mix(rise, foot(n + 1), ramp(0.03, 0.42, f)) : rise;
        if (p < 3) posture(p, dt, time);
        const at = (i: number) => ({ rise: i === n ? rise : after, dt, time, calm }), on = (i: number) => i === n || (next && i === n + 1);
        if (on(0)) space.tick(at(0), frame, play.near('ship'), ramp(0.01, 0.10, p)); if (on(1)) sky.tick(at(1), frame); if (on(2)) land.tick(at(2), frame, deck.at, light); if (on(3)) map.tick(at(3), frame, deck.star); if (on(4)) poster.tick(at(4), frame, play.call); if (on(5)) sunrise.tick(at(5), frame, play.near('flag'), play.flag);
        renderer.clear(); stamp(n, rise, next ? 1 : 0, podRise); if (next) stamp(n + 1, after, -1, podRise);
        if (!main) return;
        const near = Math.round(p); shift(camera, near === 0 && !frame.slim ? 0 : foot(near)); const here = clamp(Math.round(deck.at), 0, MANY - 1);
        dom.sync(camera, p, { sheets: frame.slim ? undefined : { shot: shot[here] }, spots: play.spots(near), places: frame.slim ? {} : Object.fromEntries(map.places.map((one, i) => [`star-${i}`, one])) });
        document.querySelector<HTMLElement>('.world-dive [data-sheet="shot"]')?.toggleAttribute('data-ready', site[here].open > 0.98);
      },
      drop() { play.stop(); textures.forEach(one => one.dispose()); badge.dispose(); fall.traverse(one => { (one as Mesh).geometry?.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
