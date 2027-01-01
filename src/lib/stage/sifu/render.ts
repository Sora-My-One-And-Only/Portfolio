import { compactGraphics } from '../../graphics';
import { PerspectiveCamera, Scene, WebGLRenderer, WebGLRenderTarget } from 'three';
import type { SifuWord } from '../../../content/world-words/sifu';
import { board, PRINT, PRINTS } from '../../sifu/board';
import { type Egg, HOLDS, onTouch, say, WIDE } from '../../sifu/link';
import { type Rig, type Trip, rest } from '../journey';
import { plays, type Turn } from '../plays';
import { prepared } from '../send';
import { shadeMap } from '../sunlit';
import { box, projectTargets, placeTargets, seenAt, type View } from '../views';
import { aim, type Pane } from './aim';
import { clues } from './clues';
import { dojo } from './dojo';
import { easel } from './easel';
import { fighter, makings } from './fighter';
import { COIN, hall } from './hall';
import { dress, HUES, light } from './look';
import { bow, gate } from './mist';
import { mural, SHOT } from './mural';
import type { Room } from './room';
import { tea } from './tea';
import { cutText, turner } from './turn';

import type { Screen } from '../projector';

/** 彩蛋ごとの、長さ・ひとこと・動きを減らす設定のときに見せる形・ある章 */
const PLAYS: Record<Egg, Turn<SifuWord>> = {
  coins: { long: 5.2, lines: [['older', 1.3, 4.0]], still: [2.6, 3.4], chapter: 0 }, dummy: { long: 5.0, lines: [['lost', 1.7, 4.1]], still: [2.6, 3.4], chapter: 1 },
  bottle: { long: 6.2, lines: [['spill', 2.1, 4.4]], still: [3.4, 3.4], chapter: 2 }, shadow: { long: 4.6, lines: [['ahead', 1.2, 4.0]], still: [2.4, 3.4], chapter: 3 },
  cup: { long: 4.6, lines: [['caught', 1.1, 3.6]], still: [1.6, 3.4], chapter: 4 }, beard: { long: 4.6, lines: [['glue', 1.0, 3.3]], still: [1.6, 3.4], chapter: 5 },
};
const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'], CLUES = 3;

export async function build(canvas: HTMLCanvasElement | OffscreenCanvas, { calm, small, gone }: Trip, remote?: Screen): Promise<Rig> {
  const lite = !!remote || compactGraphics();
  const renderer = new WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.setClearColor(0, 1);
  const scene = new Scene(), shades = shadeMap(scene, light, lite), eyes = IDS.map(() => new PerspectiveCamera()), wideScreen = remote ? { matches: false } : matchMedia(WIDE), make = await makings(rest), me = fighter(make), crew: ReturnType<typeof fighter>[] = []; for (let i = 0; i < 5; i++) { crew.push(fighter(make)); await rest(); }
  const cast = { me, crew }, picture = mural(small), corridor = hall(cast, picture), night = clues(cast, small); await rest(); const rooms: Room[] = [gate(cast), dojo(cast), corridor, night, tea(cast), bow(cast)]; await rest();
  rooms.forEach(one => scene.add(one.all)); scene.add(me.all, ...crew.map(one => one.all)); const paint = easel(), sheets = [0, 1].map(() => new WebGLRenderTarget(4, 4, { samples: lite ? 0 : 4 })), acts = plays(PLAYS, onTouch, say, calm), turn = turner(), sway: [number, number] = [0, 0], mouse = [0, 0];
  let [W, H, scale, was] = [4, 4, 1, false]; const move = (event: PointerEvent) => { if (event.pointerType === 'mouse') { mouse[0] = event.clientX / innerWidth * 2 - 1; mouse[1] = event.clientY / innerHeight * 2 - 1; } }; if (!remote) addEventListener('pointermove', move, { passive: true });
  const slim = () => !wideScreen.matches, full = (): Pane => ({ x: 0, y: 0, w: W, h: H });
  /** 章の絵を収める枠：広い画面では、章ごとに決めた所。縦に長い画面では、章の帯（data-band） */
  function pane(i: number, flow: boolean, main: boolean): Pane {
    if (!main) return { ...full(), y: H * 0.04, h: H * 0.92 }; if (remote) return remote.layout.bands[i] ?? full(); if (slim()) { const band = document.querySelector(`#${IDS[i]} [data-band]`); return band ? box(band, H) : full(); }
    const [x, y, w, h] = rooms[i].wide.pane, top = flow ? document.querySelector(`#${IDS[i]} .sf-stage`)?.getBoundingClientRect().top ?? 0 : 0; return { x: x * W, y: y * H + top, w: w * W, h: h * H };
  }
  // この舞台は原点に固定。見えている部屋と役者を一度更新し、影と本画で同じ行列を使う。
  scene.matrixWorldAutoUpdate = false;
  function show(i: number, to: WebGLRenderTarget | null, out: number, time: number, dt: number, flow: boolean, main: boolean) {
    const room = rooms[i], thin = slim(), area = pane(i, flow, main), beat = { time, dt, out, slim: thin, main, calm, at: acts.at, look: acts.look }; rooms.forEach((one, k) => { one.all.visible = k === i; }); dress(i);
    if (i === CLUES) { const tall = thin ? area.h * 1.5 : H * 1.14, unit = tall / 2, x = thin ? W * 0.74 - tall * 0.4 : W * 0.385 - tall * 0.4 - 0.10 * unit, up = thin ? H - (area.y + area.h) - unit * 0.62 : H * 0.45 - 1.15 * unit - (flow ? area.y - room.wide.pane[1] * H : 0); night.look(renderer, beat, [W * scale, H * scale], [x / W, up / H, tall * 0.8 / W, tall / H]); room.r = 0.11 * unit / Math.max(1, board.unit); }
    room.tick(beat); const fixed = i === 2 || i === CLUES, unit = aim(eyes[i], thin ? room.slim : room.wide, area, W, H, fixed || thin ? [0, 0] : sway);
    if (i === CLUES) { board.unit = unit; if (remote) remote.marks.unit = unit; const tall = thin ? area.h * 1.5 : H * 1.14, one = tall / 2, sx = thin ? W * 0.74 - 0.10 * one : W * 0.385 + 0.05 * one, sy = thin ? area.y + area.h - 0.53 * one : H * 0.55, [mx, my] = room.wide.mid, cx = area.x + area.w / 2, cy = area.y + area.h / 2; /* スマホでは、写真の上へはみ出した頭を押す（体の所は、写真のボタンに重なるため） */ const head = thin ? 0.62 * one : 0; room.spot.set(mx + (sx - cx) / unit, my - (sy - head - cy) / unit, 0.1); room.mouth.set(room.spot.x + 0.3 * one / unit, my - (sy - cy) / unit + 0.55 * one / unit, 0.1); pegs(mx, my, unit, cx, cy, thin ? area : { x: 0, y: flow ? area.y - room.wide.pane[1] * H : 0 }); }
    for (const root of scene.children) if (root.visible) root.updateMatrixWorld();
    shades.draw(renderer, ...room.shade); renderer.setRenderTarget(to); renderer.clear(); renderer.render(scene, eyes[i]);
  }
  /** 分析の写真を押せる、見えないボタンを、写真の見えている所へ合わせる */
  function pegs(mx: number, my: number, unit: number, cx: number, cy: number, from: { x: number; y: number }) {
    const places = PRINTS.map(({ x, y }) => `translate(${(cx - from.x + (x - mx) * unit).toFixed(1)}px, ${(cy - from.y - (y - my) * unit).toFixed(1)}px)`);
    if (remote) remote.marks.pegs = places;
    else for (const one of document.querySelectorAll<HTMLElement>('.world-sifu [data-peg]')) one.style.transform = places[Number(one.dataset.peg)];
  }
  /** 作品の絵と銅銭・分析の写真の、見えている大きさと場所を、CSS へ渡す */
  function tell() {
    const vars: Record<string, string> = {};
    if (remote) remote.marks.vars = vars;
    const root = remote ? { setProperty: (name: string, v: string) => { vars[name] = v; } } : document.documentElement.style;
    const work = remote?.layout.bands[2], thin = slim(), w = remote ? work?.w ?? W : thin ? document.querySelector<HTMLElement>('#works [data-band]')?.clientWidth ?? W : W * corridor.wide.pane[2], h = remote ? work?.h ?? H * 0.4 : thin ? document.querySelector<HTMLElement>('#works [data-band]')?.clientHeight ?? H * 0.4 : H * corridor.wide.pane[3], shot = thin ? corridor.slim : corridor.wide, unit = Math.min(h / shot.tall, w / shot.wide), px = (v: number) => `${v.toFixed(1)}px`;
    const cx = thin ? w / 2 : (corridor.wide.pane[0] + corridor.wide.pane[2] / 2) * W, cy = thin ? h / 2 : (corridor.wide.pane[1] + corridor.wide.pane[3] / 2) * H; root.setProperty('--shot-w', px(SHOT.wide * unit)); root.setProperty('--shot-h', px(SHOT.high * unit)); root.setProperty('--shot-x', px(cx - SHOT.wide / 2 * unit)); root.setProperty('--shot-y', px(cy - (SHOT.y - shot.mid[1] + SHOT.high / 2) * unit));
    const near = shot.far / (shot.far - COIN.z), lift = (v: number) => cy - (v - shot.eye) * unit * near - (shot.eye - shot.mid[1]) * unit; root.setProperty('--coin-x', px(cx + COIN.x(0) * unit * near)); root.setProperty('--coin-step', px((COIN.x(1) - COIN.x(0)) * unit * near)); root.setProperty('--coin-y', px(lift(COIN.y))); root.setProperty('--coin-r', px(COIN.r * unit * near));
    const band = remote ? { clientWidth: remote.layout.bands[3]?.w, clientHeight: remote.layout.bands[3]?.h } : document.querySelector<HTMLElement>('#analysis [data-band]'), [, , aw, ah] = night.wide.pane, scaleOf = thin ? Math.min((band?.clientHeight ?? H * 0.4) / night.slim.tall, (band?.clientWidth ?? W) / night.slim.wide) : Math.min(ah * H / night.wide.tall, aw * W / night.wide.wide); root.setProperty('--print-w', px(PRINT.wide * scaleOf)); root.setProperty('--print-h', px(PRINT.high * scaleOf));
  }
  // 使う材料を、入る前に、ぜんぶ組み立てておく
  me.all.visible = true; crew.forEach(one => { one.all.visible = true; }); [W, H] = [64, 40]; sheets.forEach(one => one.setSize(64, 40)); const mix = () => paint.draw(renderer, sheets[0], sheets[1], { wet: Array(6).fill(0.5), dry: Array(6).fill(0.2), hex: '#9c0f12' }, 1.6);
  // 章に着いている間は画面へ直に、塗り替えている間は絵に描く。どちらの分も要る
  if (!gone()) await prepared(renderer, () => { show(0, null, 0, 0, 0.016, false, true); show(CLUES, sheets[0], 0, 0, 0.016, false, true); mix(); });
  for (let i = 0; i < 6; i++) { if (gone()) break; show(i, sheets[i % 2], 0, 0, 0.016, false, true); await rest(); } mix();
  void picture.load(renderer, rest, gone).then(() => night.load(renderer, rest, gone));
  return {
    sized(wide, high, by) { [W, H, scale] = [wide, high, by]; renderer.setSize(Math.round(wide * by), Math.round(high * by), false); sheets.forEach(one => one.setSize(Math.round(wide * by), Math.round(high * by))); tell(); },
    draw({ p, dt, time, main }) {
      if (remote) [mouse[0], mouse[1]] = remote.layout.mouse;
      const held = main && HOLDS && !slim(); if (main !== was) { was = main; turn.reset(); tell(); } corridor.turn(dt, calm); const quick = 1 - Math.exp(-dt * 3); sway[0] += (mouse[0] * 0.10 - sway[0]) * quick; sway[1] += (-mouse[1] * 0.04 - sway[1]) * quick; if (calm) sway[0] = sway[1] = 0;
      const now = !main ? { a: 1, b: null, f: 0, wet: [], dry: [], seam: -1, jump: false } : held ? turn.held(p, dt) : turn.flow(H, remote?.layout.tops), view: View = { x: 0, y: 0, w: W, h: H, on: true }, at = now.b !== null && now.f > 0.5 ? now.b : now.a;
      acts.tick(dt, at, main, egg => { const i = PLAYS[egg].chapter; return seenAt(rooms[i].mouth, eyes[i], view); });
      if (now.b === null) show(now.a, null, 0, time, dt, !held, main);
      else { show(now.a, sheets[0], now.jump ? 1 : now.seam < 0 ? now.f : 0, time, dt, !held, main); if (now.a !== now.b) show(now.b, sheets[1], 0, time, 0, !held, main); paint.draw(renderer, sheets[0], sheets[now.a === now.b ? 0 : 1], { wet: now.wet, dry: now.dry, seam: now.seam, hex: now.jump ? '#a81215' : HUES[now.b].ink }, W / H); }
      if (!remote) cutText(held ? now : null, W, H);
      const seen = !main || (held && now.b !== null) ? [] : now.b === null ? [now.a] : [now.a, now.b]; const targets = projectTargets(seen.map(i => ({ camera: eyes[i], view, spots: { [rooms[i].egg]: slim() && (i === 2) ? null : { at: rooms[i].spot, r: rooms[i].r } } })), W, H);
      if (remote) remote.marks.targets = targets; else placeTargets('.world-sifu', targets);
    },
    drop() { removeEventListener('pointermove', move); acts.stop(); cutText(null, W, H); paint.drop(); shades.drop(); picture.drop(); night.drop(); sheets.forEach(one => one.dispose()); me.drop(); crew.forEach(one => one.drop()); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
