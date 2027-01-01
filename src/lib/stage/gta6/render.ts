import { compactGraphics } from '../../graphics';
import { GTA6_WORDS } from '../../../content/world-words/gta6';
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Mesh, MeshBasicMaterial, type OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { beat, bounds, covers, type Dot, exit, GAP, inside, middle, pocket, type Quad, sheet, swell } from '../../gta6/covers';
import { link, ROLLING, WIDE } from '../../gta6/link';
import type { Screen } from '../projector';
import { rest, type Trip, type Rig } from '../journey';
import { clamp, mix, ramp } from '../maths';
import { framed, stencil, strokes } from '../pen';
import { settled } from '../practice';
import { box, frame, lay, projectTargets, type Point, type View } from '../views';
import { flock, gator } from './beasts';
import { LADY, PAL, wardrobe } from './crew';
import { drive } from './drive';
import { duo } from './duo';
import { eggs } from './eggs';
import { aloft, dusk } from './heights';
import { air, forgetLines, mood, PLUM } from './paint';
import { pool } from './pool';
import { resort } from './resort';
import { airship, convertible, speedboat } from './rides';
import { bay, lagoon } from './shore';
import type { Cue, Panel } from './studio';
import { wall } from './wall';

type Name = 'duo' | 'flamingo' | 'car' | 'blimp' | 'palms' | 'boat' | 'hotel' | 'gator';
const HERE = '.world-gta6';
/** 四角を 1 枚、色で塗る（升のふちと、暗がり） */
function plate() {
  const at = new BufferAttribute(new Float32Array(12), 3).setUsage(DynamicDrawUsage), shape = new BufferGeometry(); shape.setAttribute('position', at); shape.setIndex([0, 1, 2, 0, 2, 3]);
  const m = new MeshBasicMaterial({ color: PLUM, transparent: true, depthTest: false, depthWrite: false, side: DoubleSide }), mesh = new Mesh(shape, m), scene = new Scene(); mesh.frustumCulled = false; scene.add(mesh);
  return (renderer: WebGLRenderer, camera: OrthographicCamera, points: Point[], alpha = 1) => { points.forEach(({ x, y }, i) => at.setXYZ(i, x, y, 0)); at.needsUpdate = true; m.opacity = alpha; renderer.render(scene, camera); };
}
const flat = (q: Quad) => q.flatMap(d => [d[0], d[1]]), grown = (points: Point[], g: number): Point[] => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y], i) => ({ x: points[i].x + x * g, y: points[i].y + y * g }));

export async function build(canvas: HTMLCanvasElement | OffscreenCanvas, { calm, gone }: Trip, remote?: Screen): Promise<Rig> {
    const lite = !!remote || compactGraphics();
    const root = globalThis.document?.documentElement;
    /** 飛行船の電光掲示。迷子の知らせは、ページの言葉で流す */
    const AD = { usual: 'SORA STUDIO  ★  GAME DESIGN  ★', odd: () => { const now = (['ja', 'zh', 'en'] as const).find(id => (remote?.layout.locale ?? root.lang).startsWith(id)) ?? 'ja'; return [`${GTA6_WORDS[now].lost}  ★`, now === 'ja' ? "'RocknRoll One', Bungee" : now === 'zh' ? "'Noto Sans SC', Bungee" : 'Bungee'] as const; } };
    const renderer = new WebGLRenderer({ canvas, antialias: !lite, stencil: true, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.autoClear = false; renderer.setClearColor(PLUM);
    const pen = strokes(1600), knife = stencil(), paint = plate(), play = eggs(calm), letters = remote ? null : Promise.race([document.fonts.load('96px Bungee', 'SORA'), new Promise(done => { setTimeout(done, 1200); })]);
    const lady = await wardrobe(LADY, rest), pal = await wardrobe(PAL, rest); await letters; const [car, bird, beast, boat, ship] = [await convertible(rest), await flock(rest), await gator(rest), await speedboat(rest), await airship(AD.usual)]; await rest();
    const pair = await duo(rest, pal(), lady()), road = await drive(rest, car, pal(), lady()), birds = await lagoon(rest, bird), sea = await bay(rest, boat, pal(), lady()), hotel = await resort(rest, pal({ legs: true })), bath = await pool(rest, beast, lady()), sky = aloft(ship, AD), palms = await dusk(rest), walls = wall();
    const panels: Record<Name, Panel> = { duo: pair, flamingo: birds, car: road, blimp: sky, palms, boat: sea, hotel, gator: bath }, all = Object.values(panels); all.forEach(({ studio }) => framed(studio.scene, 1)); framed(walls.scene, 1); await rest();
    for (const { studio } of all) { if (gone()) break; renderer.compile(studio.scene, studio.camera); await rest(); }
    await settled(renderer);

    const broad = remote ? { matches: false } : matchMedia(WIDE), mouse = { x: -1, y: -1 }, look = { x: 0, y: 0 }, tiles = new Map<string, number[]>(), hot = new Map<string, number>(), spots: Parameters<typeof lay>[1] = [];
    let [wide, high, unit, stop, since, opened, jump, start, quiet, before] = [2, 2, 1, -1, 0, 0, -1, 0, 0, 0], homes: Record<string, Quad>[] = [], page = remote ? { x: 0, y: 0, w: 1, h: 1 } : sheet();
    const move = ({ clientX, clientY, pointerType }: PointerEvent) => { if (pointerType === 'mouse') { mouse.x = clientX; mouse.y = clientY; } }, off = () => { mouse.x = mouse.y = -1; };
    if (!remote) { addEventListener('pointermove', move, { passive: true }); root.addEventListener('pointerleave', off); }
    const whole = () => { renderer.setScissorTest(false); renderer.setViewport(0, 0, wide * unit, high * unit); };

    /** 升 1 つ：ふちを塗り、斜めの枠で切り抜き、その中に場面を描く */
    function show(name: Name, points: Point[], cue: Omit<Cue, 'aspect' | 'hot'>, dim = 0) {
      const [xs, ys] = [points.map(d => d.x), points.map(d => d.y)], x = Math.min(...xs), y = Math.min(...ys), view: View = { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y, on: true }; if (view.w < 3 || view.h < 3 || x > wide || y > high || x + view.w < 0 || y + view.h < 0) return null;
      const { studio, tick } = panels[name], heat = hot.get(name) ?? 0; whole(); paint(renderer, pen.camera, grown(points, -GAP * 2)); renderer.setScissorTest(true); renderer.setScissor(Math.max(0, x * unit), Math.max(0, (high - y - view.h) * unit), view.w * unit, view.h * unit); renderer.clear(false, true, true); knife.cut(renderer, pen.camera, points, 1);
      air.thick.value = unit * clamp(Math.min(view.h, view.w * 1.15) / 300, 1.05, 2.7); studio.lit(); tick({ ...cue, aspect: view.w / view.h, hot: heat }); frame(renderer, view, studio.camera, air, high, unit); renderer.render(studio.scene, studio.camera); if (dim > 0.01) { whole(); paint(renderer, pen.camera, points, dim); }
      return view;
    }
    /** 文章の升の、うしろの壁：椰子の影が落ちている */
    function back(id: string, points: Point[], time: number) {
      whole(); const [xs, ys] = [points.map(d => d.x), points.map(d => d.y)], x = Math.min(...xs), y = Math.min(...ys), view: View = { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y, on: true }; if (view.w < 3 || view.h < 3 || x > wide || y > high || x + view.w < 0 || y + view.h < 0) return;
      renderer.setScissorTest(true); renderer.setScissor(Math.max(0, x * unit), Math.max(0, (high - y - view.h) * unit), view.w * unit, view.h * unit); renderer.clear(false, true, true); knife.cut(renderer, pen.camera, points, 1); walls.tick(id, view.w / view.h, time); frame(renderer, view, walls.camera, air, high, unit); renderer.render(walls.scene, walls.camera);
    }
    /** 免許証の写真を、1 度だけ撮って、画面の部品へ渡す */
    function snap() {
      const one = remote ? null : document.querySelector<HTMLCanvasElement>(`${HERE} canvas[data-photo]`);
      const size = remote ? remote.layout.licence : one && one.dataset.photo !== 'done' && [one.clientWidth, one.clientHeight];
      if (!size || !size[0] || !size[1]) return;
      const [w, h] = [Math.min(wide, size[0]), Math.min(high, size[1])], k = unit;
      const [width, height] = [Math.round(w * k), Math.round(h * k)];
      whole(); renderer.clear(); mood(0, 0, 0); pair.photo(w / h); air.thick.value = k * 1.5; pair.studio.lit(); const view: View = { x: 0, y: high - h, w, h, on: true }; knife.cut(renderer, pen.camera, [{ x: 0, y: high - h }, { x: w, y: high - h }, { x: w, y: high }, { x: 0, y: high }], 1); frame(renderer, view, pair.studio.camera, air, high, unit); renderer.render(pair.studio.scene, pair.studio.camera); renderer.getContext().flush();
      const photo = one ?? new OffscreenCanvas(width, height);
      photo.width = width; photo.height = height;
      const pen2d = photo.getContext('2d')!;
      pen2d.drawImage(canvas, 0, canvas.height - height, width, height, 0, 0, width, height);
      if (remote) remote.marks.photo = pen2d.getImageData(0, 0, width, height);
      if (one) one.dataset.photo = 'done';
      pair.back();
    }
    /** 押せるものの場所。いま見えている章の分だけ */
    const hide = (name: Name, view: View | null, chapter: number) => {
      if (!view) return; const { camera } = panels[name].studio, put = (egg: string, at: { x: number; y: number; z: number }, r: number) => spots.push({ spots: { [egg]: { at: at as never, r } }, camera, view });
      if (name === 'gator') put('gator', bath.nose, 0.46); else if (name === 'hotel' && chapter !== 1) put('neon', hotel.ring, 0.72); else if (name === 'car' && chapter !== 1) put('horn', road.hood, 0.62); else if (name === 'blimp') put('blimp', sky.at, 0.95);
    };
    const roll = (on: boolean) => { if (remote) return; if (root.hasAttribute(ROLLING) === on) return; root.toggleAttribute(ROLLING, on); tiles.clear(); if (!on) document.querySelectorAll<HTMLElement>(`${HERE} [data-tile]`).forEach(one => { one.style.translate = one.style.clipPath = one.style.opacity = ''; }); if (!on) document.querySelectorAll<HTMLElement>(`${HERE} [data-board]`).forEach(one => { one.style.removeProperty('--k'); one.removeAttribute('data-away'); one.removeAttribute('data-far'); }); };

    /** 広い画面：版面は動かず、升だけが滑って、次の表紙に組み替わる */
    function reel({ p, dt, time }: { p: number; dt: number; time: number }, cue: Omit<Cue, 'aspect' | 'hot' | 'stop' | 'since'>) {
      quiet = Math.abs(p - before) < 0.0005 ? quiet + dt : 0; before = p; const i = Math.min(4, Math.floor(p)); let [a, b, k] = [i, i + 1, ramp(0.10, 0.90, p - i)];
      if (link.goal !== null) { if (jump < 0) { jump = 0; start = stop < 0 ? 0 : stop; } jump += dt / 1.15; if (start === link.goal || (jump >= 1 && (Math.abs(p - link.goal) < 0.02 || quiet > 0.25))) { link.goal = null; jump = -1; } else [a, b, k] = [start, link.goal, clamp(jump)]; }
      opened = Math.min(1, opened + dt / 1.7); const here = k < 0.5 ? a : b, still_ = k < 0.02 ? a : k > 0.98 ? b : -1; if (here !== stop) { stop = here; since = 0; } since += dt; mood(a, b, k);
      const at = (d: Dot): Point => ({ x: page.x + d[0] * page.w, y: page.y + d[1] * page.h }), point: Dot = [(mouse.x - page.x) / page.w, (mouse.y - page.y) / page.h];
      // 指した升は、ほかを押しのけて広がる
      const over = still_ < 0 || still_ > 1 && still_ !== 4 ? '' : still_ === 1 && link.door ? link.door : mouse.x < 0 ? '' : Object.keys(homes[still_]).find(id => id in panels && inside(point, homes[still_][id])) ?? ''; for (const id in panels) hot.set(id, mix(hot.get(id) ?? 0, +(id === over || (id === 'duo' && link.call)), 1 - Math.exp(-dt * 7)));
      const swells = still_ < 0 || still_ > 1 ? [] : Object.keys(panels).filter(id => homes[still_][id] && hot.get(id)! > 0.01).map(id => [middle(homes[still_][id]), hot.get(id)!] as const), bend = (d: Dot) => swells.reduce((q, [c, w]) => swell(q, c, w), d);
      const order: { id: string; goal: number[]; z: number }[] = [];
      // 出ていく升と入ってくる升は、ほとんど同時に動く。入るほうが上に重なるので、間に、何もない所が広がらない
      const leave = (r: number) => ramp(0.06 + 0.18 * r, 0.64 + 0.22 * r, k) ** 1.25, enter = (r: number) => 1 - (1 - ramp(0.10 + 0.18 * r, 0.72 + 0.26 * r, k)) ** 1.5, away = (q: Quad, m: number) => { const [x, y] = exit(q); return q.map(d => [d[0] + x * m, d[1] + y * m] as Dot) as unknown as Quad; };
      /** 1 つの升の行き先。どちらの表紙にもあれば形を変え、片方だけなら、近い端から出入りする */
      const goal = (id: string): [Quad, number] => { const r = beat(id), [q, w] = [homes[a][id], homes[b][id]]; if (q && w) { const m = ramp(0.06 + 0.16 * r, 0.76 + 0.20 * r, k); return [q.map((d, c) => { const [x, y] = [bend(d), bend(w[c])]; return [mix(x[0], y[0], m), mix(x[1], y[1], m)] as Dot; }) as unknown as Quad, b === 5 || a === 5 ? 4 : 1]; } return q ? [away(q.map(bend) as unknown as Quad, leave(r)), 0] : [away(w, 1 - enter(r)), 2]; };
      for (const id in panels) if (homes[a][id] || homes[b][id]) {
        const [q, z] = goal(id), shut = 1 - ramp(0.10 + 0.25 * beat(id), 0.62 + 0.38 * beat(id), opened), [x, y] = shut > 0.001 ? exit(q).map(m => m * shut * 0.42) : [0, 0], to = flat(q).map((m, c) => m + (c % 2 ? y : x)), now = tiles.get(id), rate = 1 - Math.exp(-dt * mix(11, 19, beat(id)));
        const next = now && !(z === 2 && enter(beat(id)) === 0) ? now.map((m, c) => m + (to[c] - m) * rate) : to; tiles.set(id, next); order.push({ id, goal: next, z });
      }
      let nest: Point | null = null, nestSize = 0; for (const { id, goal: q } of order.sort((x, y) => x.z - y.z)) {
        const points = grown([0, 1, 2, 3].map(c => at([q[c * 2], q[c * 2 + 1]])), GAP), chapter = !homes[a][id] ? b : !homes[b][id] ? a : here, view = show(id as Name, points, { ...cue, stop: chapter, since }, 0.80 * (1 - ramp(0.15 + 0.3 * beat(id), 0.75 + 0.25 * beat(id), opened)));
        if (view && still_ >= 0) hide(id as Name, view, chapter); if (view && id === 'flamingo') { nest = { x: view.x + view.w / 2, y: view.y + view.h * 0.42 }; nestSize = Math.min(view.w, view.h); }
      }
      // 文章と絵の升：同じ決まりで、出入りさせる。升の下には、ふちの色を敷く
      document.querySelectorAll<HTMLElement>(`${HERE} [data-board]`).forEach(board => {
        const c = +board.dataset.board!, live = c === a || c === b, gone_ = (c === a && k > 0.98 && b !== a) || (c === b && c !== a && k < 0.02); board.toggleAttribute('data-away', !live || gone_); if (live) board.style.setProperty('--k', (c === a ? ramp(0, 0.55, k) : 1 - ramp(0.45, 1, k)).toFixed(3)); board.toggleAttribute('data-far', !live || (c === a ? k > 0.3 : k < 0.7)); if (!live || gone_) { board.querySelectorAll<HTMLElement>('[data-tile]').forEach(one => tiles.delete(`${c}:${one.dataset.tile}`)); return; }
        for (const one of board.querySelectorAll<HTMLElement>('[data-tile]')) {
          const id = one.dataset.tile!, q = homes[c][id]; if (!q) continue;
          // 場面の升に付いた札は、升の左下の角に付いていく
          if (one.matches('.vi-door')) { const t = tiles.get(id), moving = still_ < 0, wide_ = c === still_ && swells.length > 0, [x, y] = t && (moving || wide_) ? [t[6] - q[3][0], t[7] - q[3][1]] : [0, 0]; one.style.translate = x || y ? `${(x * page.w).toFixed(1)}px ${(y * page.h).toFixed(1)}px` : ''; one.style.opacity = moving ? clamp(1.15 - Math.hypot(x, y) * 7).toFixed(3) : ''; one.style.clipPath = moving ? 'none' : wide_ ? `polygon(${shrinkTo(q.map(bend), bounds(q), x, y)})` : ''; continue; }
          const r = beat(id), [ex, ey] = exit(q), m = c === a ? leave(r) : 1 - enter(r), shut = c === 0 ? 1 - ramp(0.2, 0.75, opened) : 0, soft = one.hasAttribute('data-soft') && c === still_ && swells.length > 0, key = `${c}:${id}`, [mx, my] = middle(q), [bx, by] = soft ? bend([mx, my]) : [mx, my];
          const to = [ex * (m + shut * 0.5) + bx - mx, ey * (m + shut * 0.5) + by - my], was = tiles.get(key), rate = 1 - Math.exp(-dt * mix(11, 19, r)), [x, y] = was && !(c === b && m === 1) ? was.map((v, e) => v + (to[e] - v) * rate) : to; tiles.set(key, [x, y]); const idle = Math.abs(x) + Math.abs(y) < 0.0002; one.style.translate = idle ? '' : `${(x * page.w).toFixed(1)}px ${(y * page.h).toFixed(1)}px`;
          if (one.hasAttribute('data-soft')) { const box = bounds(q); one.style.clipPath = soft ? `polygon(${shrinkTo(q.map(bend), box, x, y)})` : ''; }
          const place = q.map(d => { const [u, v] = soft ? bend(d) : [d[0] + x, d[1] + y]; return at([u, v]); }); if (!idle && !(id in panels)) { whole(); paint(renderer, pen.camera, grown(place, -GAP)); } if (walls.has(id)) back(id, grown(place, GAP), time);
        }
      });
      return { nest, nestSize, time };
    }
    /** 広がった升に合わせて、文章の升の切り抜きも動かす（部品の左上を原点にした px） */
    const shrinkTo = (q: Dot[], box: ReturnType<typeof bounds>, x: number, y: number) => q.map((d, i) => `${((d[0] - box.x - x) * page.w + (i === 0 || i === 3 ? GAP : -GAP)).toFixed(1)}px ${((d[1] - box.y - y) * page.h + (i < 2 ? GAP : -GAP)).toFixed(1)}px`).join(', ');

    /** スマホと、動きを減らす設定：版面は、ふつうに並ぶ。絵の升だけを、部品の場所に描く */
    function flow(p: number, dt: number, cue: Omit<Cue, 'aspect' | 'hot' | 'stop' | 'since'>) {
      const i = Math.min(4, Math.floor(p)), here = Math.round(p); mood(i, i + 1, clamp((p - i) * 1.8 - 0.4)); link.goal = null; if (here !== stop) { stop = here; since = 0; } since += dt; let nest: Point | null = null, nestSize = 0;
      for (const id in panels) hot.set(id, mix(hot.get(id) ?? 0, +(id === link.door || (id === 'duo' && link.call)), calm ? 1 : 1 - Math.exp(-dt * 7)));
      const visible = remote ? remote.layout.panels ?? [] :
        Array.from(document.querySelectorAll<HTMLElement>(`${HERE} [data-board]`), board => ({
          c: +board.dataset.board!, ...box(board, high),
        }));
      for (const r of visible) {
        if (r.y + r.h < 0 || r.y > high || r.w < 2) continue;
        const c = r.c, quads = broad.matches ? homes[c] : pocket[c];
        for (const id in quads) if (id in panels) { const view = show(id as Name, grown(quads[id].map(d => ({ x: r.x + d[0] * r.w, y: r.y + d[1] * r.h })), GAP), { ...cue, stop: c, since }); hide(id as Name, view, c); if (view && id === 'flamingo') { nest = { x: view.x + view.w / 2, y: view.y + view.h * 0.42 }; nestSize = Math.min(view.w, view.h); } }
      }
      return { nest, nestSize };
    }

    return {
      sized(w, h, scale) { [wide, high, unit] = [w, h, scale]; renderer.setSize(Math.round(w * scale), Math.round(h * scale), false); pen.sized(w, h, scale); if (remote) return; page = sheet(); homes = covers(page.w, page.h); tiles.clear(); document.querySelectorAll<HTMLElement>(`${HERE} canvas[data-photo]`).forEach(one => { one.dataset.photo = ''; }); },
      draw({ p, dt, time, main }) {
        if (remote?.layout.wind) [mouse.x, mouse.y] = remote.layout.wind;
        const ease = calm ? 1 : 1 - Math.exp(-dt * 4), away = mouse.x < 0; look.x += ((away || calm ? 0 : mouse.x / wide * 2 - 1) - look.x) * ease; look.y += ((away || calm ? 0 : 1 - mouse.y / high * 2) - look.y) * ease; const cue = { time, dt, px: look.x, py: look.y }; spots.length = 0; air.time.value = time;
        play.clock(dt); bath.sly = play.t.gator; bath.near = play.near.gator; hotel.lift = play.t.neon; hotel.near = play.near.neon; sky.turn = play.t.blimp; sky.near = play.near.blimp; road.honk(play.honk); birds.fright = play.t.horn < 0.1 ? -1 : play.t.horn - 0.1;
        if (main) snap(); whole(); renderer.clear(); roll(main && broad.matches && !calm);
        if (!main) { mood(0, 3, 0.35); show('palms', [{ x: 0, y: 0 }, { x: wide, y: 0 }, { x: wide, y: high }, { x: 0, y: high }], { ...cue, stop: -1, since: 0 }); stop = -1; link.goal = null; jump = -1; opened = 1; return; }
        const { nest, nestSize } = !remote && root.hasAttribute(ROLLING) ? reel({ p, dt, time }, cue) : flow(p, dt, cue); pen.begin(); play.plume(pen, nest, nestSize, dt, high); pen.end(); whole(); renderer.render(pen.scene, pen.camera);
        if (remote) remote.marks.targets = projectTargets(spots, wide, high); else lay(HERE, spots, wide, high);
      },
      drop() { play.stop(); roll(false); if (!remote) { removeEventListener('pointermove', move); root.removeEventListener('pointerleave', off); } all.forEach(({ studio }) => studio.scene.traverse(one => { (one as Mesh).geometry?.dispose(); })); forgetLines(); renderer.dispose(); renderer.forceContextLoss(); },
    };
}
