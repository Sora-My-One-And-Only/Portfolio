import { compactGraphics } from '../../graphics';
import { DepthTexture, HalfFloatType, PerspectiveCamera, Scene, WebGLRenderer, WebGLRenderTarget } from 'three';
import type { DmcWord } from '../../../content/world-words/dmc';
import { type Cut, cut } from '../../dmc/cuts';
import { type Egg, HOLDS, onTouch, say, WIDE } from '../../dmc/link';
import { IDS, shards } from '../../dmc/shards';
import { aim, type Pane } from '../aim';
import { glow } from '../glow';
import { type Rig, type Trip, rest } from '../journey';
import { nook } from '../nook';
import { plays, type Turn } from '../plays';
import { prepared } from '../send';
import { dress, skinUrl, tiling, undress } from '../skins';
import { box, projectTargets, placeTargets, seenAt, type View } from '../views';
import { easel } from './easel';
import { dawn, gate } from './gate';
import { hilt, LYING, wings } from './hilt';
import { hunter, makings } from './hunter';
import { jukebox } from './jukebox';
import { studio } from './look';
import { office } from './office';
import type { Cloth, Room } from './room';
import { stones } from './stone';
import { LONG, sword, WIDE as THICK } from './sword';
import { turner } from './turn';

import type { Screen } from '../projector';

/** 彩蛋ごとの、長さ・ひとこと・動きを減らす設定のときに見せる形・ある章 */
/** 着せる材質（assets/surfaces/gpt の名前） */
const CLOTH: Record<Exclude<keyof Cloth, 'stones' | 'chips'>, string> = { brick: 'brick-orange', wood: 'wood-mahogany', plaster: 'plaster-worn', boards: 'wood-floor' };
const PLAYS: Record<Egg, Turn<DmcWord>> = {
  pizza: { long: 5.2, lines: [['olive', 1.9, 4.3]], still: [1.35, 3.4], chapter: 0 }, throttle: { long: 5.0, lines: [['rev', 1.9, 4.0]], still: [2.2, 3.4], chapter: 1 }, jukebox: { long: 5.4, lines: [['fix', 1.3, 3.7]], still: [1.6, 3.4], chapter: 2 },
  feather: { long: 5.0, lines: [['yield', 1.0, 3.7]], still: [2.0, 3.4], chapter: 3 }, phone: { long: 5.8, lines: [['closed', 1.7, 3.9]], still: [2.6, 3.4], chapter: 4 }, coin: { long: 4.7, lines: [['heads', 1.5, 3.7]], still: [2.0, 3.4], chapter: 5 },
};
/** 映りこみの強さ（章ごと） */
const SHINE = [0.42, 0.62, 0.50, 0.55, 0.42, 0.55];

export async function build(canvas: HTMLCanvasElement | OffscreenCanvas, { calm, small, gone }: Trip, remote?: Screen): Promise<Rig> {
  const lite = !!remote || compactGraphics();
  const renderer = new WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.setClearColor(0, 1); renderer.shadowMap.enabled = !lite;
  // 服と通りの質感は、映りこみの準備や粘土の形を待たずに取りにいける。
  const [env, make, slabs, chips, fabrics] = await Promise.all([
    studio(renderer), makings(rest, small), stones(), tiling(skinUrl('paint-worn', 'mask'), false, 4),
    Promise.all(Object.entries(CLOTH).map(async ([key, file]) => [key, await dress(file, 0.15, 4)] as const)),
  ]);
  const skins = Object.fromEntries(fabrics) as Omit<Cloth, 'stones' | 'chips'>;
  const cast = { me: hunter(make), edge: sword(make.wear), cloth: { ...skins, stones: slabs, chips } }, rooms: Room[] = [];
  for (const build of [gate, hilt, jukebox, wings, office, dawn]) {
    if (gone()) break;
    const one = build(cast, small);
    one.scene.environment = env.texture;
    one.scene.environmentIntensity = SHINE[rooms.length];
    rooms.push(one);
    await rest();
  }
  const eyes = IDS.map(() => new PerspectiveCamera()), wideScreen = remote ? { matches: false } : matchMedia(WIDE), slim = () => !wideScreen.matches, sheets = [0, 1].map(() => new WebGLRenderTarget(4, 4)), raw = new WebGLRenderTarget(4, 4, { samples: lite ? 0 : small ? 2 : 4, type: HalfFloatType, ...(small ? {} : { depthTexture: new DepthTexture(4, 4) }) }), finish = glow(), nooks = small ? null : nook({ reach: 0.30 }),
    /** 仕上げ。すき間の陰りは、画面いっぱいに 1 つの場面を描いたときだけ */ seal = (i: number | null, to: WebGLRenderTarget | null) => { if (nooks && i !== null) nooks.draw(renderer, raw.depthTexture!, eyes[i]); finish.draw(renderer, raw.texture, to, { nook: nooks && i !== null ? nooks.texture : null }); }, board = easel(), torn = remote ? null : shards(), turn = turner(), acts = plays(PLAYS, onTouch, say, calm), sway: [number, number] = [0, 0], mouse = [0, 0], cuts = new Map<string, Cut>();
  let [W, H, scale, was] = [4, 4, 1, false]; const move = (event: PointerEvent) => { if (event.pointerType === 'mouse') { mouse[0] = event.clientX / innerWidth * 2 - 1; mouse[1] = event.clientY / innerHeight * 2 - 1; } }; if (!remote) addEventListener('pointermove', move, { passive: true });
  let wasHeld = false;
  const cutOf = (kind: number) => { const key = `${kind}/${W}/${H}`; if (!cuts.has(key)) { if (cuts.size > 12) cuts.clear(); cuts.set(key, cut(kind, W, H)); } return cuts.get(key)!; };
  /** 章の絵を収める枠。data-window のある章（作品・分析）は、その部品の場所にぴったり合わせる */
  function pane(i: number, view: View, main: boolean): Pane { if (remote && main) {
      const r = remote.layout.windows[i];
      return r && r.w > 1 ? { x: r.x - view.x, y: r.y - view.y, w: r.w, h: r.h } : { x: 0, y: 0, w: view.w, h: view.h };
    }
    const [x, y, w, h] = rooms[i].wide.pane, one = main && (i === 2 || i === 3) ? document.querySelector(`#${IDS[i]} [data-window]`) : null; if (one) { const r = one.getBoundingClientRect(); if (r.width > 1) return { x: r.left - view.x, y: r.top - view.y, w: r.width, h: r.height }; } return slim() && main ? { x: 0, y: 0, w: view.w, h: view.h } : { x: x * W, y: y * H, w: w * W, h: h * H }; }
  /** 章の場面を、描き先（raw）の、view の所へ描く */
  function show(i: number, view: View, time: number, dt: number, main: boolean) {
    const room = rooms[i], thin = slim() && main, k = [view.x * scale, (H - view.y - view.h) * scale, view.w * scale, view.h * scale] as [number, number, number, number]; rooms.forEach(one => { if (one !== room) one.leave?.(); }); room.tick({ time, dt, slim: thin, main, calm, at: acts.at, look: acts.look });
    aim(eyes[i], thin ? room.slim : room.wide, pane(i, view, main), view.w, view.h, i === 2 || thin ? [0, 0] : sway, 90); room.scene.updateMatrixWorld(true); room.before?.(renderer, eyes[i], k); raw.viewport.set(...k); raw.scissor.set(...k); raw.scissorTest = true; renderer.setRenderTarget(raw); renderer.clear(); renderer.render(room.scene, eyes[i]);
  }
  /** 描き先を、まるごと黒に戻す。clear だけだと、滑らかにする前の下書きしか消えず、帯の外に、前の絵が残る */
  const nothing = new Scene(), wipe = () => { raw.viewport.set(0, 0, raw.width, raw.height); raw.scissorTest = false; renderer.setRenderTarget(raw); renderer.render(nothing, eyes[0]); };
  /** 刀身の見えている場所を、CSS へ渡す（4 つの入口を、その上に並べる） */
  function tell() {
    const room = rooms[1]; if (!room || slim()) return; const root = document.documentElement.style; const [x, y, w, h] = room.wide.pane, { mid, tall, wide, far, eye } = room.wide, unit = Math.min(h * H / tall, w * W / wide), near = far / (far - 0.42), cx = (x + w / 2) * W + (LYING.x - mid[0]) * unit * near, cy = (y + h / 2) * H - ((eye - mid[1]) + (LYING.y - eye) * near) * unit;
    for (const [name, value] of [['--blade-x', cx], ['--blade-y', cy], ['--blade-l', LONG * LYING.size * unit * near], ['--blade-h', THICK * LYING.size * unit * near]] as const) root.setProperty(name, `${value.toFixed(1)}px`);
  }
  // 使う材料を、入る前に、ぜんぶ組み立てておく
  [W, H] = [96, 60]; [raw, ...sheets].forEach(one => one.setSize(96, 60)); finish.size(96, 60); nooks?.size(96, 60);
  const whole = (i: number) => { wipe(); show(i, { x: 0, y: 0, w: W, h: H, on: true }, 0, 0.016, false); seal(i, sheets[i % 2]); }, slash = () => board.draw(renderer, sheets[0], sheets[1], cutOf(3), 0.5, true, W, H), asked: Promise<void>[] = [];
  // 頼むのは、場面ごとに間を空けて。できあがるのは、まとめて待つ。うさぎと剣は、いま出ていない場面の分も組み立てる
  for (let i = 0; i < rooms.length && !gone(); i++) { asked.push(prepared(renderer, () => { whole(i); rooms[i].scene.add(cast.me.all, cast.edge.all); cast.edge.all.visible = true; renderer.setRenderTarget(raw); renderer.render(rooms[i].scene, eyes[i]); })); await rest(); }
  if (!gone()) asked.push(prepared(renderer, slash)); await Promise.all(asked);
  for (let i = 0; i < rooms.length && !gone(); i++) { whole(i); await rest(); } if (!gone()) slash();
  return {
    sized(wide, high, by) { [W, H, scale] = [wide, high, by]; const [w, h] = [Math.round(wide * by), Math.round(high * by)]; renderer.setSize(w, h, false); [raw, ...sheets].forEach(one => one.setSize(w, h)); finish.size(w, h); nooks?.size(w, h); torn?.clear(); tell(); },
    draw({ p, dt, time, main }) {
      if (remote) [mouse[0], mouse[1]] = remote.layout.mouse;
      const held = main && HOLDS && !slim(); if (main !== was) { was = main; turn.reset(); torn?.drop(); tell(); } const quick = 1 - Math.exp(-dt * 3); sway[0] += (mouse[0] * 0.10 - sway[0]) * quick; sway[1] += (-mouse[1] * 0.035 - sway[1]) * quick; if (calm) sway[0] = sway[1] = 0;
      const full: View = { x: 0, y: 0, w: W, h: H, on: true }, now = held ? turn.held(p, dt) : { a: main ? Math.round(p) : 0, b: null, f: 0, kind: 0 }, at = now.b !== null && now.f > 0.5 ? now.b : now.a, seen: { i: number; view: View }[] = [];
      const views = held || !main ? null : IDS.map((id, i) => { if (remote) return { i, view: remote.layout.bands[i] ?? full }; const one = document.querySelector(slim() ? `#${id} [data-band]` : `#${id} .dm-stage`); return { i, view: one ? box(one, H) : full }; }).filter(one => one.view.on && one.view.w > 1), spot = views?.reduce<{ i: number; view: View } | null>((best, one) => (Math.abs(one.view.y + one.view.h / 2 - H / 2) < Math.abs((best?.view.y ?? 9e9) + (best?.view.h ?? 0) / 2 - H / 2) ? one : best), null);
      acts.tick(dt, spot ? spot.i : at, main, egg => { const i = PLAYS[egg].chapter; return seenAt(rooms[i].mouth, eyes[i], views?.find(one => one.i === i)?.view ?? full); });
      wipe();
      if (views) { views.forEach(({ i, view }, k) => { show(i, view, time, k ? 0 : dt, main); seen.push({ i, view }); }); seal(null, null); if (wasHeld) torn?.drop(); }
      else if (now.b === null) { show(now.a, full, time, dt, main); seal(now.a, null); if (held) torn?.show(now.a, null, null, 0, W, H); if (main) seen.push({ i: now.a, view: full }); }
      else { const one = cutOf(now.kind); show(now.a, full, time, dt, main); seal(now.a, sheets[0]); if (now.b !== now.a) { show(now.b, full, time, 0, main); seal(now.b, sheets[1]); } else { renderer.setRenderTarget(sheets[1]); renderer.clear(); } board.draw(renderer, sheets[0], sheets[1], one, now.f, now.kind === 3, W, H); torn?.show(now.a, now.b, one, now.f, W, H); }
      wasHeld = held;
      const targets = projectTargets(seen.map(({ i, view }) => ({ camera: eyes[i], view, spots: { [rooms[i].egg]: { at: rooms[i].spot, r: rooms[i].r } } })), W, H);
      if (remote) remote.marks.targets = targets; else placeTargets('.world-dmc', targets);
      const turned = acts.at('feather'); const aimed = turned > (calm ? 0 : 0.35) && turned < 3.9;
      if (remote) remote.marks.aimed = aimed; else document.documentElement.toggleAttribute('data-aimed', aimed);
    },
    drop() { removeEventListener('pointermove', move); acts.stop(); torn?.drop(); document.documentElement.removeAttribute('data-aimed'); for (const name of ['--blade-x', '--blade-y', '--blade-l', '--blade-h']) document.documentElement.style.removeProperty(name); rooms.forEach(one => one.drop?.()); cast.me.drop(); cast.edge.drop(); undress(skins); chips.dispose(); Object.values(slabs).forEach(one => Object.values(one).forEach(map => map.dispose())); board.drop(); finish.drop(); nooks?.drop(); raw.depthTexture?.dispose(); env.dispose(); [raw, ...sheets].forEach(one => one.dispose()); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
