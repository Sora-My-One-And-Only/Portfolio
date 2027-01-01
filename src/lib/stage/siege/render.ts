import type { Marks, Screen } from '../projector';
import { compactGraphics } from '../../graphics';
import { type Mesh, PerspectiveCamera, Scene, Vector3, type Vector3Tuple, WebGLRenderer } from 'three';
import { type Egg, link, WIDE } from '../../siege/link';
import { bandLift } from '../bands';
import { type Rig, type Trip, rest } from '../journey';
import { clamp, ramp } from '../maths';
import { built } from '../send';
import { dress } from '../skins';
import { shadeMap } from '../sunlit';
import { placeTargets, projectTargets, seenAt, type View } from '../views';
import { barricade } from './barricade';
import { cast } from './cast';
import { motes, smoke, type Tone } from './dust';
import { frames } from './frames';
import { den, face, light, wear } from './look';
import { monitors } from './monitors';
import { FEED, FRONT, HALF, HOLE, MANY, SHOT, SIDE, SLAB, WALLS, WATCH, YARD } from './plan';
import { play } from './play';
import { dot, props } from './props';
import { rooms } from './rooms';
import { depth, stand } from './route';
import { halo, sheet } from './shell';
import { shots } from './shots';
import { makings } from './trooper';
import { barriers, shade, type Skins } from './walls';
import { yard } from './yard';

const HERE = '.world-siege', FILES: Record<keyof Skins, [name: string, light: number, keep: number]> = { /* 材質の名前・平均の明るさ・もとの色を残す割合 */ plaster: ['plaster-worn', 0.40, 0.8], brick: ['brick-orange', 0.40, 1], steel: ['steel-painted', 0.10, 0.8], panel: ['wood-timber', 0.25, 0.35], concrete: ['concrete-smooth', 0.42, 0.8], plank: ['wood-pine', 0.27, 0.8], wood: ['wood-floor', 0.13, 0.8], cement: ['cement-floor', 0.28, 0.6] };
/** 奥から射す、だいだい色の日・板のすきまから、斜めに射す日・横の窓の日・夕日・朝の日 */
const DOORWAY = { way: [0.46, 0.36, -0.81], tone: [5.4, 1.95, 0.48] }, DAY = { way: [0.10, 0.30, -0.95], tone: [3.6, 1.30, 0.32] }, SIDEWAY = { way: [-0.86, 0.25, 0.22], tone: [6.0, 2.45, 0.76] }, DUSK = { way: [0.62, 0.34, -0.70], tone: [2.9, 1.05, 0.34] }, /* 外のれんがに当たる夕日。部屋の中と同じ色だと、れんがの赤と重なって、橙一色になる */ EVENING = { way: [0.62, 0.34, -0.70], tone: [2.3, 1.24, 0.56] }, MORNING = { way: [-0.05, 0.22, 0.97], tone: [3.2, 2.2, 1.2] };
/** 破り方ごとの（walls.ts の WAYS の順）、粉の色と、舞い上がる時刻・場所・数 */
const BLASTS: [Tone, [number, number, number, number][]][] = [[0, [[0.02, 0, 1.6, 16], [0.5, 0, 0.3, 6]]], [1, [[0.02, -0.85, 1.95, 6], [0.36, 0.82, 1.32, 6], [0.72, 0, 1.6, 10], [1.2, 0, 0.3, 5]]], [2, [[1.0, 0, 0.6, 5], [1.55, 0, 0.2, 12]]], [3, [[0.10, -0.6, 1.9, 4], [0.32, 0.7, 1.2, 4], [0.55, -0.2, 1.5, 5], [0.95, 0, 0.3, 5]]], [4, [[0.10, 0, 2.2, 6], [0.45, 0, 1.2, 8], [0.95, 0, 0.2, 12]]]];

export async function build(canvas: HTMLCanvasElement | OffscreenCanvas, { calm, small, gone }: Trip, remote?: Screen,
  still: () => number | null = () => null, put?: (images: NonNullable<Marks['boards']>) => () => void): Promise<Rig> {
  let lit = 0;
  const lite = !!remote || compactGraphics();
  const renderer = new WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.setClearColor('#05080c');
  const scene = new Scene(), camera = new PerspectiveCamera(41, 1.6, 0.05, 420), shades = shadeMap(scene, light, lite), sharp = Math.min(lite ? 2 : 16, renderer.capabilities.getMaxAnisotropy()), v = new Vector3(), mid = new Vector3(), white = dot(255), black = dot(0);
  const [textures, parts] = await Promise.all([
    Promise.all((Object.keys(FILES) as (keyof Skins)[]).map(async name => {
      const [file, light, keep] = FILES[name];
      return [name, { ...await dress(file, light, sharp), keep }] as const;
    })),
    makings(rest),
  ]);
  const skins = Object.fromEntries(textures) as Skins; await rest();
  const dens = Array.from({ length: YARD + 1 }, () => den(black)), own = den(black), out = dens[YARD], door = barricade(dens[0], skins, sharp); await rest(); const walls = barriers(dens.slice(1, WATCH), skins, sharp), rows = walls.map((_, i) => i + 1); await rest();
  const house = rooms(dens, skins, sharp); await rest(); const album = shots(renderer, small, sharp, gone), works = frames(dens.slice(1, WATCH), album.works), panel = monitors(dens[WATCH], skins, album.feeds, sharp), garden = yard(out, skins, sharp); await rest();
  const eggs = play(calm), actors = cast(scene, parts, own, dens[WATCH], house.about.table), dust = smoke(own, small ? 70 : 140), chaff = motes(own, small ? 120 : 260); await rest();
  walls.forEach((one, i) => one.overlay(shade(() => works[i].down))); panel.start(link.feed);
  // まぶしい明るさの板：戸口・作品の壁の向こう・いちばん奥（朝）
  const glare = [sheet(-1.05, 6.4, 3.05, [1.25, 0.46, 0.10], [0.62, 0.18, 0.03]), ...rows.map(i => sheet(WALLS[i] - 0.9, 5.4, 3.05, [0.78, 0.26, 0.05], [0.34, 0.095, 0.017]))], dawn = sheet(6.6, 8.3, 3.05, [0.92, 0.70, 0.44], [0.80, 0.50, 0.25]), glows = [halo(dens[0], 0.24, [3, 2.9], 1.2), ...rows.map(i => halo(dens[i], WALLS[i] + 0.22, [3.9, 2.8], HOLE.y, 0.10))];
  scene.add(...door.all, ...walls.map(one => one.mesh), ...house.all, ...works.map(one => one.all), panel.all, panel.rest, garden.all, ...glare.map(one => one.mesh), dawn.mesh, ...glows.map(one => one.mesh), dust.mesh, chaff.mesh);
  // 影の地図は、1 度描いてからでないと読めない（読めない地図を持つ材料は、描いても何も出ない）
  shades.draw(renderer, mid, 4); const goods = await props(renderer, skins, parts.wear, rest, lite); if (gone()) throw new Error('gone');
  if (remote) remote.marks.boards = goods;
  const disconnect = put?.(goods);
  let slim = !!remote || !matchMedia(WIDE).matches, [wide, high, unit, blown]: number[] = [2, 2, 1, 0]; const before = walls.map(() => -1), whole = (): View => ({ x: 0, y: 0, w: wide, h: high, on: true });

  /** 部屋ごとの光。夜明け（p が 4.5）で、日の来るほうが、奥から手前へ入れ替わる */
  const sun = (room: (typeof dens)[number], { way, tone }: { way: number[]; tone: number[] }, k: number) => { room.toSun.value.set(...(way as Vector3Tuple)).normalize(); room.sunTone.value.setRGB(tone[0] * k, tone[1] * k, tone[2] * k); };
  function weather(p: number) {
    const morning = p > 4.5, day = morning ? ramp(4.52, 4.8, p) : 1 - ramp(4.18, 4.46, p), fit = <T extends { map: typeof white; size: [number, number]; open: number }>(one: T) => one, blinds = p < 1.5;
    dens.forEach((room, i) => { room.cool.value.setRGB(0.040, 0.074, 0.122); { const f = link.work - Math.floor(link.work); /* 穴をくぐる間は、光の中に立つので、もやを薄くする */ room.mist.value = 0.046 * (1 - 0.80 * ramp(0.18, 0.42, f) * (1 - ramp(0.82, 1, f))); } room.lamps.value.forEach(one => { one.w = 0; }); room.shaded.value = 0; if (i > WATCH) return; if (morning) { sun(room, MORNING, day); const from = i === 0 ? null : i === 1 ? door.gate : walls[i - 2].gate; if (from) face(room, [0, from.centre[1], WALLS[i - 1]], [0, 0, -1], fit(from)); else face(room, [0, 1.55, 7.3], [0, 0, -1], { map: white, size: [6, 3], open: 1 }); return; } sun(room, DAY, day); const from = i === 0 ? door.gate : i < WATCH ? walls[i - 1].gate : panel.light; face(room, [0, from.centre[1], i === 0 ? 0 : WALLS[i]], [0, 0, 1], from); });
    if (blinds) { const k = 1 - ramp(1.18, 1.46, p); house.about.shut(1 - k); face(dens[1], [-HALF, SIDE.y, SIDE.z], [1, 0, 0], house.about.light); sun(dens[1], SIDEWAY, 1); dens[1].mist.value = 0.048; } if (!morning) sun(dens[WATCH], DUSK, day * 1.2 * (1 - ramp(3.5, 3.9, p)));
    out.cool.value.setRGB(...(morning ? [0.085, 0.125, 0.185] : [0.080, 0.118, 0.190]) as Vector3Tuple); out.mist.value = morning ? 0.005 : 0.012; if (p < 0.9) { const opened = ramp(0.26, 0.44, p); sun(dens[0], DOORWAY, 1 - 0.72 * opened); dens[0].mist.value = 0.052 - 0.022 * opened; glows[0].own.strength.value = 0.20 - 0.12 * opened; } if (morning) dens.forEach((room, i) => { if (i > 1 && i < YARD) room.mist.value = 0.10; }); out.box.value.set(99, 99, -300, garden.at); if (morning) { sun(out, { ...MORNING, way: [-0.05, 0.16, 0.98] }, day); face(out, [0, panel.light.centre[1], FRONT], [0, 0, -1], { ...panel.light, open: 0.14 }); } else { sun(out, EVENING, day); face(out, [0.62 / 0.70 * 6, 4.5 + 0.34 / 0.70 * 6, garden.at - 6], [0, 0, 1], garden.dusk); }
    // 部屋の明かり
    dens[1].lamps.value[1].set(1.7, 2.3, -0.9, blinds ? 0.42 : 0); for (const i of rows) if (i > 1 || !blinds) dens[i].lamps.value[1].set(2.75, 2.55, WALLS[i] + 1.9, 0.62); dens[0].lamps.value[1].set(-3.1, 2.7, 3.2, 0.30); dens[0].lamps.value[0].set(1.5, 2.6, 2.7, 1.25); dens[0].lampTones.value[0].set('#ffe9cf');
    const { tone } = panel, most = Math.max(tone.r, tone.g, tone.b, 0.05); dens[WATCH].lampTones.value[0].copy(tone).multiplyScalar(0.85 / most).lerp(v3white, 0.18); dens[WATCH].lamps.value[0].set(0.2, 2.0, FRONT + 1.25, 1.15 * (1 - ramp(3.1, 3.4, p)));
  }
  const v3white = dens[0].cool.value.clone().setRGB(0.6, 0.75, 0.95), mouth = (egg: Egg) => seenAt(egg === 'plank' ? v.set(0.12, 1.42, 0.1) : egg === 'plush' ? v.copy(actors.said.low) : egg === 'camera' ? v.copy(actors.said.hero).setY(actors.said.hero.y - 0.30) : egg === 'rope' ? v.copy(actors.said.hero).add(mid.set(-0.92, 0.08, 0)) : v.copy(actors.said.hero).setY(actors.said.hero.y + 0.62), camera, whole());
  weather(still() ?? 0); stand(camera, still() ?? 0, link.work, slim, [0, 0]); await rest(); if (!gone()) await built(renderer, [[scene, camera]]); void album.load(rest);
  return {
    sized(w, h, scale) {
      slim = !!remote || !matchMedia(WIDE).matches; [wide, high, unit] = [w, h, scale]; renderer.setSize(Math.round(w * scale), Math.round(h * scale), false); camera.aspect = w / h;
      // 作品の絵と、画面の壁が、どこに見えるかを測り、画面の部品（押せる所）を、その上に重ねる。縦に長い画面では、帯の真ん中からの上下のずれ
      const lens = new PerspectiveCamera(36, w / h, 0.05, 420), target = remote ? null : document.querySelector<HTMLElement>(HERE);
      if (!target && !remote) return;
      const vars: Record<string, string> = {};
      if (remote) remote.marks.vars = vars;
      const style = target?.style ?? { setProperty: (key: string, val: string) => { vars[key] = val; } }; const lift = slim ? h / 2 : 0;
      for (const [name, p, x0, y0, x1, y1, z] of [['s', 2, -SHOT.wide / 2, HOLE.y - SHOT.high / 2, SHOT.wide / 2, HOLE.y + SHOT.high / 2, WALLS[1] + 0.02], ['f', 3, -FEED.wide / 2, FEED.foot, FEED.wide / 2, FEED.top, FRONT + 0.083]] as const) { stand(lens, p, 0, slim, [0, 0]); const [a, b] = [seenAt(v.set(x0, y1, z), lens, whole()), seenAt(v.set(x1, y0, z), lens, whole())]; for (const [key, size] of [['x', a.x], ['y', a.y - lift], ['w', b.x - a.x], ['h', b.y - a.y]] as const) style.setProperty(`--${name}${key}`, `${size.toFixed(1)}px`); }
    },
    draw({ p, dt, time, veil, main }) {
      light.time.value = time; light.veil.value = veil; const flow = calm ? 0 : dt, work = link.work, at = depth(p, work), loose = ramp(0.05, 0.3, Math.abs(p - Math.round(p))) + (p < 1.5 || p > 3.5 ? 0.6 : 0), now = calm || veil > 0.5;
      // 壁：前に立つ少し手前で破れる。離れると、逆回しで、もとに戻る
      const talk = eggs.at('plank'); if (now) door.front.want(p > 0.30, true); door.draw(dt, p > 0.30, talk, eggs.look('plank'), actors.walker); const down = (i: number) => (p >= 3 ? 1 : at < 0 ? 0 : ramp(i + 0.03, i + 0.42, at));
      walls.forEach((one, i) => { works[i].set(down(i)); one.want(at > i - 0.5, now); one.tick(dt, works[i].down); const [tone, all] = BLASTS[i % BLASTS.length]; if (flow && one.open && one.burst < 3) for (const [when, x, y, many] of all) if (one.burst >= when && before[i] < when) for (let n = 0; n < many; n++) { const a = blown++ * 2.4, r = 0.3 + 0.9 * ((blown * 0.618) % 1); dust.puff(v.set(x + Math.cos(a) * r, Math.max(0.12, y + Math.sin(a) * r * 0.6), one.z + 0.1 - 0.5 * ((blown * 0.37) % 1)), { go: [Math.cos(a) * 0.9, 0.35 + 0.5 * Math.sin(a), n % 3 ? -0.9 : 0.8], size: 0.22, grow: 0.85, life: 1.7 + 1.3 * ((blown * 0.21) % 1), dense: 0.42, tone }); } before[i] = one.burst; });
      panel.draw(dt, link.feed, link.hover, p >= 3.5 ? 1 : ramp(3.14, 3.42, p), calm); weather(p); garden.draw(p > 4.5 ? 1 : 0, clamp(actorsCall(dt)), Math.max(veil, p > 4.1 && p < 4.9 ? 0.55 * (1 - Math.abs(p - 4.5) / 0.4) : 0));
      stand(camera, p, work, slim, calm ? [0, 0] : [0.022 * Math.sin(time * 0.31) * Math.min(1, loose), 0.016 * Math.sin(time * 0.47) * Math.min(1, loose)], slim && main ? remote?.layout.lift ?? bandLift(HERE, high) : p > 4 ? -0.24 * ramp(4.4, 5, p) : 0);
      // 近づくと、目が慣れて、向こうの部屋が見えてくる
      const near = (z: number) => ramp(2.0, 3.9, camera.position.z - z), late = p > 3.05 ? 0 : 1; glare.forEach((one, i) => one.set((i ? near(WALLS[i]) : 1 - ramp(0.30, 0.46, p)) * late * (i && at < i - 1.6 ? 0 : 1))); dawn.set(p > 4.5 ? ramp(4.52, 4.8, p) : 0); glows.forEach((one, i) => { if (i) one.own.plate.value.set(SHOT.wide * 0.48, SHOT.high * 0.48, 0.9 * (1 - ramp(0, 0.25, works[i - 1].down))); one.mesh.visible = camera.position.z > WALLS[i] + 0.4 && camera.position.z < WALLS[i] + 9 && p < 3.1; });
      eggs.tick(dt, p, main, mouth); const k = p < 0.62 ? 1 : p < 1.6 ? 1 : p < 2.45 ? clamp(Math.round(at), 0, MANY - 1) + 1 : p < 3.4 ? WATCH : YARD, room = dens[k]; wear(own, p < 0.31 ? dens[0] : room); if (p > 4.5) own.mist.value = 0.001;
      const seen = k > 0 && k < WATCH ? walls[k - 1].burst : 1; actors.draw(p, at, flow, time, eggs, dust, { eye: camera.position, calls: link.call ? 1 : 0, bricks: garden.own.burst, calm, seen: calm || seen > 0.25 ? 1 : 0 });
      room.shaded.value = own.shaded.value = 1; light.sunWay.value.copy(room.toSun.value); const foot = actors.feet(), [a, b, c] = room.blobs.value; if (actors.hero.all.visible && p < 3.5) a.set(foot.x, foot.z, 0.30, p > 0.62 && p < 1.6 ? 0.8 : 0); else a.w = 0; b.set(actors.car.all.position.x, actors.car.all.position.z, 0.15, actors.car.all.visible && actors.car.all.position.y < 0.3 ? 0.7 : 0); c.set(house.about.table[0], house.about.table[2], 0.95, k === 1 ? 0.6 : 0);
      dust.tick(flow, camera.position); chaff.set(camera.getWorldDirection(mid).multiplyScalar(3.4).add(camera.position), high * unit, p < 3.1);
      mid.copy(p > 0.62 && p < 1.6 ? v.set(-0.9, 0.7, -4.4) : k === YARD ? foot : camera.position); shades.draw(renderer, mid, k === YARD ? 3.2 : 3.6); renderer.setViewport(0, 0, wide * unit, high * unit); renderer.render(scene, camera);
      if (main) { const close = (n: number, r = 0.34) => Math.abs(p - n) < r, on = Math.abs(work - Math.round(work)) < 0.12; const targets = projectTargets([{ camera, view: whole(), spots: { plank: close(0, 0.25) ? { at: new Vector3(...door.peek), r: 0.34 } : null, drone: close(1) ? { at: actors.car.all.position.clone().add(v.set(0, 0.10, 0)), r: 0.27 } : null, plush: close(2) && on && seen > 0.25 && !slim ? { at: actors.said.low.clone().setY(0.285), r: 0.32 } : null, camera: close(3, 0.12) ? { at: actors.guard.all.position.clone().add(v.set(0, -0.02, 0.14)), r: 0.21 } : null, rope: close(4) ? { at: actors.said.hero.clone().setY(actors.said.hero.y + 0.10), r: 0.62 } : null, knock: close(5) ? { at: new Vector3(SLAB.wide / 2 - 0.18, 1.82, garden.at), r: 0.34 } : null } }], wide, high);
        if (remote) remote.marks.targets = targets; else placeTargets(HERE, targets);
      }
    },
    drop() { disconnect?.(); eggs.stop(); actors.drop(); parts.wear.drop(); album.drop(); shades.drop(); scene.traverse(one => (one as Mesh).geometry?.dispose()); renderer.dispose(); renderer.forceContextLoss(); },
  };
  /** 窓の明かり。ボタンを指すと、少し遅れてつく */
  function actorsCall(dt: number) { lit += ((link.call ? 1.15 : -0.15) - lit) * (1 - Math.exp(-dt * 3.2)); out.lamps.value[0].set(2.35, 4.55, garden.at - 0.55, 0.9 * clamp(lit)); return lit; }
}
