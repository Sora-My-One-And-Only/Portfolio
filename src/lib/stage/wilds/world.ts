import { CatmullRomCurve3, type Mesh, PerspectiveCamera, Scene, Vector3, Vector4, WebGLRenderer } from 'three';
import type { Staged } from '../../scene/runner';
import { blow, gale } from '../../wilds/gale';
import { type Egg, link, WIDE } from '../../wilds/link';
import { stampede } from '../../wilds/stampede';
import { bandLift } from '../bands';
import { journey, rest } from '../journey';
import { built } from '../send';
import { dress, undress } from '../skins';
import { weaves } from '../weave';
import { clamp, ramp } from '../maths';
import { hop } from '../reel';
import { shadeMap } from '../sunlit';
import { box, lay, seenAt, type View } from '../views';
import { beast, hides, quiet } from './beast';
import { board, PANEL, postbird } from './board';
import { ribs } from './bones';
import { camp } from './camp';
import { cast } from './cast';
import { clad } from './clad';
import { smoke, straws } from './dust';
import { feast, pond } from './feast';
import { grass } from './grass';
import { heaven } from './heaven';
import { herd } from './herd';
import { makings } from './hunter';
import { height, land, rocks, STOPS } from './land';
import { light, stuff } from './look';
import { play } from './play';
import { portrait } from './portrait';
import { props } from './props';
import { stand } from './route';
import { now, season } from './season';
import { shelter } from './shelter';
import { bolts } from './storm';

const HERE = '.world-wilds';
/** 獣の群れが画面をふさぎきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!stampede.falling()) last = still(); return last; }; }

/** モンスターハンターワイルズの世界：1 つの草原が、荒廃期の昼から、嵐をくぐって、豊穣期の朝になる。スクロールすると、草の上を風が渡り、土地の時が進む */
export const WILDS_WORLD: Staged = {
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_300_000, 900_000], chase: 5 }, async ({ calm, small, gone }) => {
    const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.setClearColor('#caa06a');
    const scene = new Scene(), camera = new PerspectiveCamera(42, 1.6, 0.12, 5200), shades = shadeMap(scene, light), mid = new Vector3(), ahead = new Vector3(), v = new Vector3();
    const [sky, soil, rock, wood, bark, meat, wear] = await Promise.all([heaven(), dress('sand-ripple', 0.10), dress('rock-mesa', 0.17), dress('wood-timber', 0.14), dress('bark-oak', 0.13), dress('meat-roast', 0.20), weaves(['leather', 'canvas', 'wool', 'steel', 'bone'])]), skins = clad(wood, bark, rock), goods = stuff({ wear, clad: skins, fine: 0.8, dirt: 0.14 }); await rest();
    const earth = await land(soil, rest); await rest(); const plants = grass(earth.ground, small); await rest(); const hide = await hides(rest, small ? 2400 : 6400); await rest();
    const cave = shelter(rock); await rest(); const parts = await makings(rest, wear, skins, small); await rest(); const tents = camp(goods, wear, meat); await rest(); const panel = board(wood, goods, wear); await rest(); const bird = postbird(goods, parts.mane); await rest(); const table = feast(goods, meat), lake = pond(); await rest();
    const beasts = herd(scene, hide.plain, small), alpha = beast(hide.lord, 1.45, { mane: '#20131a', maneTip: '#5c4a66', buff: '#3a2c30', buffTip: '#8d7a80' }), mood = quiet(), dust = smoke(small ? 100 : 240), chaff = straws(small ? 260 : 900), thunder = bolts();
    await rest(); const eggs = play(calm), actors = await cast(scene, parts, goods, { perch: new Vector3(3.3, cave.floorAt(3.3, -3.7) + 0.02, -3.7), camp: tents, feast: table }, rest); await rest();
    // 影の地図は、1 度描いてからでないと読めない（読めない地図を持つ材料は、描いても何も出ない）
    shades.draw(renderer, mid, 16); const card = portrait(parts), trims = await props(renderer, hide.plain, goods, rest); if (gone()) throw new Error('gone');
    const [sx, sz] = STOPS.storm, [gx, gz] = STOPS.signal, lair = new Vector3(sx + 16.5, height(sx + 16.5, sz - 30), sz - 30); alpha.all.position.copy(lair); alpha.all.rotation.y = 0.62; bird.all.position.copy(panel.perch); bird.all.rotation.y = Math.PI - 0.5; bird.all.scale.setScalar(0.92);
    scene.add(sky.dome, ...earth.all, ...rocks(rock), ribs(wear, 34, -58, 0.5, 1), ribs(wear, -24, -262, 1.2, 0.8, 6), ...plants.all, cave.mesh, tents.all, panel.all, bird.all, table.all, lake, alpha.all, thunder.mesh, dust.mesh, chaff.mesh);
    let slim = !matchMedia(WIDE).matches, [wide, high, unit, spin, next, strikes, last, call, flown, doneness, rage]: number[] = [2, 2, 1, 0, 3, link.strikes, -9, 0, 0, 0.6, 0]; const feet = [0, 1, 2].map(() => new Vector4(0, 0, 1, 0)), lamps = light.lamps.value, wind = light.wind.value, perch = panel.perch.clone();
    season(still() ?? 0); stand(camera, still() ?? 0, slim, [0, 0]); await rest(); if (!gone()) await built(renderer, [[scene, camera], [card.scene, card.camera]]);

    /** キャンプ：肉を回し、火を燃やす */
    function cook(p: number, dt: number, time: number) {
      const on = p > 0.35 && p < 1.65; tents.all.visible = on; lamps[0].w = 0; if (!on) return; const t = eggs.at('roast'), burnt = eggs.times('roast') % 2 === 0, held = t > 3.5 && t < 7.3;
      spin += dt * (t >= 0 && t < 3.4 ? 1 + 16 * ramp(0, 1.4, t) * (1 - ramp(2.9, 3.4, t)) : held ? 0 : 0.8 + 1.2 * eggs.look('roast')); doneness += ((t >= 0 ? burnt ? 0.95 + 1.0 * ramp(0.4, 3.2, t) : 0.6 + 0.4 * ramp(0.4, 3.2, t) : 0.6) - doneness) * (1 - Math.exp(-dt * (t >= 0 ? 9 : 0.8))); if (calm && t >= 0) doneness = burnt ? 1.9 : 1;
      tents.meat.own.doneness.value = doneness; tents.meat.all.rotation.x = spin; tents.meat.all.position.set(0, 0, 0); if (held) { const { hero } = actors; v.set(0, -0.31, 0).applyMatrix4(hero.arms[0].matrixWorld); ahead.set(0, -0.31, 0).applyMatrix4(hero.arms[1].matrixWorld); v.add(ahead).multiplyScalar(0.5); tents.meat.all.parent!.worldToLocal(v); tents.meat.all.position.lerpVectors(new Vector3(), v, ramp(3.5, 3.8, t) * (1 - ramp(6.9, 7.3, t))); }
      const flicker = 1 + 0.10 * Math.sin(time * 9.1) + 0.07 * Math.sin(time * 14.3 + 1); tents.blaze.set(v.set(0.55, tents.low(0.55, 0.4) + 0.10, 0.4), 1 + 0.35 * (t >= 0 && t < 3.4 ? 1 : 0)); lamps[0].set(tents.fireAt.x, tents.fireAt.y + 0.55, tents.fireAt.z, 2.4 * flicker);
      if (dt && Math.floor(time * 5) !== Math.floor((time - dt) * 5)) { dust.puff(v.copy(tents.fireAt).setY(tents.fireAt.y + 1.05), { go: [0, 0.8, 0], size: 0.10, grow: 0.42, life: 2.6, dense: 0.16, tone: 2, rise: 0.2 }); if (t > 1 && t < 4.5) dust.puff(tents.food, { go: [0, 0.9, 0], size: 0.12, grow: 0.5, life: 1.8, dense: burnt ? 0.75 : 0.35, tone: burnt ? 3 : 2, rise: 0.3 }); }
    }
    /** 掲示板：止まり木で、手紙を運ぶ鳥が寝ている。起こすと、紙のうしろへ落ちて、左の端から、ひと回りして戻る */
    const [bx, bz, by] = STOPS.board, round = new CatmullRomCurve3(([[3.0, 0.6, 0.55], [-1.6, 0.2, 0.8], [-4.05, 1.5, 0.9], [-4.0, 4.0, 1.1], [-1.7, 4.55, 1.5], [1.7, 4.65, 1.4], [3.05, PANEL.high - 0.55, 0.5]] as const).map(([x, y, z]) => new Vector3(bx + x, by + y, bz + z)));
    function doze(p: number, dt: number, time: number) {
      const on = p > 1.35 && p < 2.65; panel.all.visible = bird.all.visible = on; if (!on) return; const t = eggs.at('post'), awake = t > 0.4 && t < 7.8, fall = ramp(0.7, 1.35, t), loop = clamp((t - 1.35) / 4.2), flying = t > 1.35 && t < 5.55, land = ramp(5.55, 5.8, t);
      bird.wake(awake); bird.all.position.copy(perch); bird.body.rotation.set(0, 0, 0); let sag = 0.10 * Math.sin(time * 1.4), yaw = Math.PI - 0.5;
      if (t >= 0 && t < 5.8) {
        if (t < 1.35) { bird.all.position.y += 0.30 * hop(t, 0.4, 0.75) - 3.6 * fall * fall; bird.body.rotation.x = -2.4 * fall; if (dt && t > 0.95 && t - dt <= 0.95) gale.gust = 1.4; }
        else { round.getPoint(loop, bird.all.position); bird.all.position.y += slim ? 1.0 : 0; round.getTangent(loop, v); yaw = Math.atan2(-v.x, -v.z); yaw += Math.atan2(Math.sin(Math.PI - 0.5 - yaw), Math.cos(Math.PI - 0.5 - yaw)) * ramp(0.86, 1, loop); bird.body.rotation.x = -0.35 * (1 - ramp(0.86, 1, loop)) + v.y * 0.4 * +flying; bird.all.position.lerp(perch, land); }
        sag = awake ? 0 : sag;
      }
      bird.all.rotation.y = yaw; bird.head.rotation.set(awake ? 0 : -0.42 + sag * 0.5, 0, awake ? 0 : 0.22); bird.body.scale.set(1, 1 + (awake ? 0 : 0.035 * Math.sin(time * 1.4)), 1); const flap = t > 0.4 && t < 5.9 ? Math.sin(time * 26) * 0.75 + 1.25 : 0.12 * eggs.look('post'); bird.wings.forEach((one, i) => { one.rotation.z = (i ? 1 : -1) * flap; });
    }
    /** 嵐：遠くに落ちる雷と、その光の中に立つ、群れの主 */
    function rumble(p: number, dt: number, time: number) {
      const near = Math.abs(p - 3), on = near < 0.75; alpha.all.visible = on; const t = eggs.at('roar'), roar = t >= 0 ? ramp(0.7, 0.95, t) * (1 - ramp(2.2, 2.9, t)) : 0; rage = calm && t >= 0 ? 0.6 : roar;
      if (on) { mood.breath = time * 1.2; mood.pitch = 0.12 - 0.60 * ramp(0.1, 0.7, t) * (1 - ramp(2.4, 3.4, t)) - 0.10 * eggs.look('roar'); mood.yaw = 0.16 * Math.sin(time * 0.23); mood.bristle = 0.75 * roar; mood.ears = [0.35 * roar * Math.sin(time * 21) + wind.x * 0.22, 0.12 * Math.sin(time * 1.1)]; alpha.set(mood, lair.y); }
      feet[2].set(lair.x - 5, lair.z + 7, 5 + 26 * ramp(0.7, 2.2, t), roar); const hit = link.strikes !== strikes; strikes = link.strikes; if (near < 0.5 && ((hit && time - last > 1.3) || (!calm && time > next) || (roar > 0 && t - dt <= 0.7))) { last = time; next = time + 6.5 + 4 * Math.abs(Math.sin(time * 3.7)); const n = Math.sin(time * 5.3); v.set(sx + 34 + 26 * n, 0, sz - 120 - 40 * Math.abs(n)); v.y = height(v.x, v.z); thunder.strike(v, camera.position, hit || roar ? 1 : 0.8); }
      const k = thunder.tick(calm ? 0.016 : dt) * (1 - ramp(0.45, 0.7, near)); v.copy(thunder.at).setY(thunder.at.y + 46).sub(camera.position).normalize(); light.bolt.value.set(v.x, v.y, v.z, k * 0.82);
    }
    /** 連絡先：赤い煙が、空へのぼり続ける。メールのボタンを指すと、濃くなる */
    function signal(p: number, dt: number, time: number) {
      call += ((link.call ? 1 : 0) - call) * (1 - Math.exp(-dt * 4)); const k = 1 - ramp(0.42, 0.6, Math.abs(p - 4)); lamps[1].w = 0; if (k <= 0) { flown = 0; return; }
      actors.muzzle(v); const top = 9.5; lamps[1].set(gx + 0.6, 1.0 + top, gz, (10 + 16 * call) * k * (1 + 0.06 * Math.sin(time * 7))); const pour = (at: number) => { const y = at * top; dust.puff(ahead.set(v.x + wind.x * 0.9 * at * at * 2.4 + 0.10 * Math.sin(at * 9), v.y + 0.1 + y, v.z + 0.12 * Math.sin(at * 7)), { go: [0, 1.4 * (1 - at) + 0.3, 0], size: 0.11 + 0.13 * at, grow: 0.07 + 0.20 * at, life: 4.0, dense: 0.92 + 0.08 * call, tone: 1, rise: 0.05 }); };
      if (calm) { if (!flown) { for (let i = 0; i < 90; i++) { pour((i % 45) / 45); dust.tick(0.03, wind.x); } flown = 1; } } else if (dt) { flown += dt * (34 + 16 * call); while (flown > 1) { flown -= 1; pour(Math.random() ** 2); } }
    }
    const whole = (): View => ({ x: 0, y: 0, w: wide, h: high, on: true }), nose = new Vector3(), mouth = (egg: Egg) => { const at = egg === 'post' ? v.copy(perch).setY(perch.y + 0.8) : egg === 'roar' && eggs.at('roar') > 6 ? actors.said.pals : egg === 'flare' || (egg === 'sneeze' && eggs.at('sneeze') > 2.6) ? v.copy(actors.said.hero).setY(actors.said.hero.y + (egg === 'flare' ? 0.5 : 0.7)) : actors.said.hero; return seenAt(at, camera, whole()); };
    return {
      sized(w, h, scale) { slim = !matchMedia(WIDE).matches; perch.copy(panel.perch); if (slim) perch.set(bx + 1.2, by + PANEL.high + 1.0, bz - 0.25); // 縦に長い画面では、止まり木が板のうしろに隠れるので、屋根の上で寝る
        [wide, high, unit] = [w, h, scale]; renderer.setSize(Math.round(w * scale), Math.round(h * scale), false); camera.aspect = w / h;
        // 掲示板の板が、画面のどこに見えるかを測り、画面の部品（依頼書）を、その上に重ねる
        const lens = new PerspectiveCamera(42, w / h, 0.1, 100), root = document.querySelector<HTMLElement>(HERE); stand(lens, 2, slim, [0, 0]); const [a, b] = [[-1, PANEL.high], [1, PANEL.low]].map(([side, y]) => seenAt(v.set(bx + side * PANEL.half, by + y, bz + 0.06), lens, whole())); if (root && !slim) Object.entries({ '--bx': a.x, '--by': a.y, '--bw': b.x - a.x, '--bh': b.y - a.y }).forEach(([name, size]) => root.style.setProperty(name, `${size.toFixed(1)}px`)); },
      draw({ p, dt, time, veil, main }) {
        light.time.value = time; light.veil.value = veil; trims.fill(); season(p); sky.set(); if (!calm) blow(dt); const flow = calm ? 0 : dt, loose = ramp(0.02, 0.3, Math.abs(p - 2)); // 板の前では、紙とずれないよう、カメラを揺らさない
       
        wind.x = now.wind - gale.gust * 0.75 - rage * 0.9; wind.y = 0.10 * Math.abs(wind.x) + rage * 2.2; wind.z += wind.x * flow * 7.5;
        stand(camera, p, slim, calm ? [0, 0] : [(0.05 * Math.sin(time * 0.31) + rage * 0.02 * Math.sin(time * 47)) * loose, (0.03 * Math.sin(time * 0.47) + rage * 0.02 * Math.sin(time * 53)) * loose], slim && main ? bandLift(HERE, high) : 0);
        dust.face(camera.position); eggs.tick(dt, p, main, mouth); const t = eggs.at('sneeze'), sleeper = beasts.all[2]; cave.mesh.visible = p < 0.9;
        actors.draw(p, flow, time, eggs, dust, { alpha, sleeper }); beasts.draw({ p, dt: flow, time, eye: camera.position }, { halt: t >= 0 ? ramp(1.6, 1.9, t) * (1 - ramp(6.4, 7.4, t)) : 0, stare: t >= 0 ? ramp(1.7, 2.3, t) * (1 - ramp(6.2, 7.2, t)) : 0 }, dust);
        cook(p, flow, time); doze(p, flow, time); rumble(p, flow, time); signal(p, flow, time); table.all.visible = lake.visible = p > 3.8;
        camera.getWorldDirection(ahead); const flat = Math.hypot(ahead.x, ahead.z) || 1; ahead.set(ahead.x / flat, 0, ahead.z / flat); const foot = actors.feet(); feet[0].set(foot.x, foot.z, 0.42, p > 0.62 ? 1 : 0);
        plants.follow(camera.position.x, camera.position.z, ahead, feet); chaff.set(clamp(0.10 + Math.abs(wind.x) * 0.42, 0, 1) * ramp(4.6, 3.6, p), camera.position); dust.tick(flow, wind.x);
        mid.copy(camera.position).addScaledVector(ahead, p > 4.4 ? 15 : 10); shades.draw(renderer, mid, p > 4.4 ? 22 : 16); renderer.setViewport(0, 0, wide * unit, high * unit); renderer.render(scene, camera);
        const pane = main && Math.abs(p - 1) < 0.62 ? document.querySelector<HTMLElement>(`${HERE} [data-view='portrait']`) : null; if (pane) { const view = box(pane, high); if (view.on) card.draw(renderer, view, high, unit, { time, dt: flow, wind, hot: !!pane.closest('.mw-card')?.matches(':hover'), seat: { x: tents.seat.x + 40, y: tents.seat.y, z: tents.seat.z } }); }
        if (main) { nose.set(0, 2.6, -4.4).applyMatrix4(sleeper.all.matrixWorld); const near = (n: number, r = 0.34) => Math.abs(p - n) < r; lay(HERE, [{ camera, view: whole(), spots: { sneeze: near(0) ? { at: actors.said.hero.clone().setY(actors.said.hero.y - 0.55), r: 0.62 } : null, roast: near(1) ? { at: tents.food, r: 0.60 } : null, post: near(2) ? { at: perch.clone().setY(perch.y + 0.32), r: 0.42 } : null, roar: near(3) ? { at: lair.clone().add(v.set(-1.5, 5.4, 2)), r: 5.4 } : null, flare: near(4) ? { at: actors.said.hero.clone().setY(actors.said.hero.y - 0.75), r: 0.85 } : null, barrel: near(5) ? { at: nose, r: 2.6 } : null } }], wide, high); }
      },
      drop() { eggs.stop(); actors.drop(); card.drop(); shades.drop(); sky.drop(); earth.drop(); scene.traverse(one => (one as Mesh).geometry?.dispose()); wear.drop(); undress({ soil, rock, wood, bark, meat }); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
