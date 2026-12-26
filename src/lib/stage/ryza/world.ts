import { type Mesh, type PerspectiveCamera, type Scene, Vector3, WebGLRenderer } from 'three';
import { PROJECTS_DATA } from '../../../content/works';
import { link, WIDE } from '../../ryza/link';
import { whirl } from '../../ryza/whirl';
import type { Staged } from '../../scene/runner';
import { journey, rest } from '../journey';
import { clamp, mix } from '../maths';
import { ink, strokes } from '../pen';
import { raw } from '../raw';
import { corners, plank } from '../sheet';
import { frame, lay, type Point, seenAt, type View, viewsIn } from '../views';
import { arc, BREWS, deep, mouth, orbLight, orbs, swallow } from './cauldron';
import { desk } from './desk';
import { eggs } from './eggs';
import { field } from './field';
import { gate } from './gate';
import type { Air } from './gouache';
import { closet } from './rabbit';
import { bead, curl, hoop, prickly, table, thread } from './table';

const HERE = '.world-ryza', GOLD = ink('#e6b95a'), PALE = ink('#fff0c4'), NONE: View = { x: 0, y: 0, w: 0, h: 0, on: false };
/** 絵が釜へ沈む長さと、浮かんでくる長さ（秒） */
const [SINK, RISE] = [0.72, 0.92];
/** 渦がふさぎきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!whirl.falling()) last = still(); return last; }; }

/** ライザのアトリエの世界：水粉画の夏。平常のものを、ひとつの釜で混ぜる。絵を描く所は、画面の部品（data-view）の場所にぴったり合わせる */
export const RYZA_WORLD: Staged = {
  run: (canvas, still, ...rests) => journey([canvas, patient(still), ...rests], { pixels: [2_700_000, 1_150_000], chase: Infinity }, async ({ calm, gone }) => {
    const renderer = new WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
    renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.autoClear = false; renderer.setClearColor('#fbf4e2');
    await rest(); const kit = await closet(rest), land = await field(kit, rest); await rest(); const things = table(), fruit = prickly(kit); await rest(); const door = gate(kit); await rest();
    const teal = orbLight(), water = deep(teal), wood = desk(teal), kettle = mouth(teal), balls = orbs(teal), ribbon = swallow(PROJECTS_DATA.map(one => one.image), one => renderer.initTexture(one)), under = strokes(2600), over = strokes(3000), play = eggs(calm), { spot } = play, wind: Point = { x: -999, y: -999 }, broad = matchMedia(WIDE), upright = (w: number, h: number) => !broad.matches && w < h * 1.2, v = new Vector3();
    const scenes: [Scene, PerspectiveCamera][] = [[land.scene, land.camera], ...things.map(one => [one.scene, one.camera] as [Scene, PerspectiveCamera]), [fruit.scene, fruit.camera], [door.scene, door.camera], [kettle.scene, kettle.camera], ...balls.map(one => [one.scene, one.camera] as [Scene, PerspectiveCamera]), [water.scene, water.camera], [wood.scene, wood.camera]];
    await rest(); if (!gone()) await Promise.all(scenes.map(([scene, camera]) => renderer.compileAsync(scene, camera)));
    /** shown：いま出ている絵。k：釜への沈みぐあい。knit・wound：金の線の、描けた割合 */
    let [wide, high, unit, shown, k, knit, wound, fly, first] = [2, 2, 1, link.work, 0, 0, 0, -1, true]; const inside = PROJECTS_DATA.map((_, i) => +(i === shown));
    const blow = ({ clientX, clientY, pointerType }: PointerEvent) => { if (pointerType === 'mouse') { wind.x = clientX; wind.y = clientY; } }, calmAir = () => { wind.x = wind.y = -999; }; addEventListener('pointermove', blow, { passive: true }); document.documentElement.addEventListener('pointerleave', calmAir);
    const whole = () => { renderer.setScissorTest(false); renderer.setViewport(0, 0, wide * unit, high * unit); }, show = (scene: Scene, camera: PerspectiveCamera, sky: Air, view: View) => { frame(renderer, view, camera, sky, high, unit); renderer.render(scene, camera); };

    /** 作品：深い水の中で、材料が釜へ跳びこみ、絵が入れ替わる */
    function brewing(views: Record<string, View>, dt: number, time: number) {
      const back = views.deep, shot = document.querySelector<HTMLElement>(`${HERE} [data-shot]`), pan = views.kettle ?? NONE, picture = views.shot ?? NONE, goal = link.work, lip = kettle.lip(pan), rows = balls.map((_, i) => views[`orb-${i}`] ?? NONE), touchy = !broad.matches;
      if (calm || !pan.w || !ribbon.ready(shown) || !ribbon.ready(goal)) { if (shown !== goal) { shown = goal; k = 0; } } else if (shown !== goal) { if (fly < 0) fly = 0; k = Math.min(1, k + dt / SINK); if (k === 1) { shown = goal; kettle.splash(); fly = -1; } } else k = Math.max(0, k - dt / RISE);
      if (first) PROJECTS_DATA.forEach((_, i) => ribbon.warm(i));
      if (shown !== goal && fly >= 0) fly += dt; else fly = -1; shot?.toggleAttribute('data-sunk', k > 0 || shown !== goal); wound += (+(back.y < high * 0.45) - wound) * (calm ? 1 : 1 - Math.exp(-dt * 1.5));
      whole(); water.m.uniforms.hub.value = [(lip.x - back.x) / back.w, 1 - (lip.y - back.y) / back.h]; (water.m.uniforms.tone.value as ReturnType<typeof raw>).lerp(raw(BREWS[shown][1]), first ? 1 : 1 - Math.exp(-dt * 4)); show(water.scene, water.camera, teal, back); teal.time.value = time;
      over.begin(); const at = (one: View) => ({ x: one.x + one.w / 2, y: one.y + one.h / 2 });
      if (picture.w && rows[0].w) {
        if (touchy) rows.slice(1).forEach((one, i) => { const [a, b] = [at(rows[i]), at(one)]; over.line(a.x, a.y, b.x, b.y, 1.6, GOLD, 0.9 * wound); });
        else { // 絵を囲む、調合の輪。いま入れた材料からは、光が輪を伝って、釜へ流れる
          const mid = at(picture), r = rows.reduce((sum, one) => sum + Math.hypot(at(one).x - mid.x, at(one).y - mid.y), 0) / rows.length, start = Math.PI * 0.5; hoop(over, mid, r, wound, 2, GOLD, 0.92, start); hoop(over, mid, r - 11, wound, 1, GOLD, 0.55, -start); hoop(over, mid, r + 16, wound * 0.94, 1, GOLD, 0.35, start + time * 0.02);
          for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2 + time * 0.02, e = i % 4 ? 5 : 11; if (i / 48 < wound) over.line(mid.x + Math.cos(a) * (r + 16), mid.y + Math.sin(a) * (r + 16), mid.x + Math.cos(a) * (r + 16 + e), mid.y + Math.sin(a) * (r + 16 + e), 1, GOLD, 0.45); }
          for (const [a, way] of [[2.30, 1], [3.98, -1], [1.02, -1], [5.42, 1]] as const) curl(over, { x: mid.x + Math.cos(a) * r, y: mid.y + Math.sin(a) * r }, a + way * 1.2, r * 0.22, way, clamp(wound * 2 - 1), GOLD, 0.8);
          const from = at(rows[shown]), a0 = Math.atan2(from.y - mid.y, from.x - mid.x), a1 = Math.PI * 0.5; for (let i = 0; i < 26; i++) { const t = ((i / 26 + time * 0.22) % 1), a = mix(a0, a1, t); over.line(mid.x + Math.cos(a) * r, mid.y + Math.sin(a) * r, mid.x + Math.cos(a + 0.028) * r, mid.y + Math.sin(a + 0.028) * r, 4.2, PALE, 0.85 * wound * Math.sin(t * Math.PI)); }
          bead(over, { x: mid.x, y: mid.y + r }, 6 * wound, PALE);
        }
      }
      over.end(); whole(); renderer.render(over.scene, over.camera);
      const [low, pale] = BREWS[shown], busy = shown !== goal ? 1 : k; if (pan.w && pan.on) { renderer.clearDepth(); kettle.tick(pan, dt, busy, [low, pale], first); show(kettle.scene, kettle.camera, teal, pan); }
      balls.forEach((one, i) => { inside[i] += (+(i === goal) - inside[i]) * (calm ? 1 : 1 - Math.exp(-dt * (i === goal ? 30 : 6))); if (!rows[i].on) return; renderer.clearDepth(); one.tick(time, dt, i === goal || i === link.orb, inside[i], BREWS[i]); show(one.scene, one.camera, teal, rows[i]); });
      if (k > 0 || shown !== goal) { whole(); renderer.clearDepth(); ribbon.set(shown, picture, lip, k, parseFloat(getComputedStyle(shot!).borderTopWidth) || 0, kettle.soup.tone.pale.value); renderer.render(ribbon.scene, over.camera); }
      if (fly >= 0 && rows[goal].w) { const t = clamp(fly / SINK), size = rows[goal].w * mix(1.0, 0.55, t), to = arc(at(rows[goal]), { x: lip.x + lip.r * 0.55, y: lip.y }, t, high * 0.10); renderer.clearDepth(); balls[goal].tick(time + t * 9, 0, true, 0, BREWS[goal]); show(balls[goal].bare, balls[goal].camera, teal, { x: to.x - size / 2, y: to.y - size / 2, w: size, h: size, on: true }); }
      first = false;
    }

    return {
      sized(w, h, scale) { [wide, high, unit] = [w, h, scale]; renderer.setSize(Math.round(w * scale), Math.round(h * scale), false); under.sized(w, h, scale); over.sized(w, h, scale); },
      draw({ p, dt, time, main }) {
        play.tick(dt, p, main); whole(); renderer.clear(); const pointer = wind.x < -9 ? { x: 0, y: 0 } : { x: clamp(wind.x / wide) * 2 - 1, y: clamp(wind.y / high) * 2 - 1 }, spots: Parameters<typeof lay>[1] = [];
        if (!main) { land.tick(time, dt, false, { x: 0, y: 0 }, -1, -1, 0, upright(wide, high)); show(land.scene, land.camera, land.sky, { x: 0, y: 0, w: wide, h: high, on: true }); return; }
        const views = viewsIn(HERE, high), { cover, dusk, burr, gate: front } = views;

        if (cover?.on) { land.tick(time, dt, false, pointer, play.t.pot, -1, play.near.pot, upright(cover.w, cover.h)); show(land.scene, land.camera, land.sky, cover); spot.pot.at.copy(land.pot); spot.pot.r = 0.62; spots.push({ spots: { pot: spot.pot }, camera: land.camera, view: cover }); }

        // 1 プロフィール：クリーム色の敷き布に並べた、4 つの持ちもの
        const seats = things.map((_, i) => views[`item-${i}`] ?? NONE), seen = seats.some(one => one.on);
        if (seen) {
          PROJECTS_DATA.forEach((_, i) => ribbon.warm(i)); const mid = (one: View) => Math.abs(one.y + one.h / 2 - high * 0.5), touchy = !broad.matches, now = link.item >= 0 ? link.item : touchy ? seats.reduce((a, one, i) => (mid(one) < mid(seats[a]) ? i : a), 0) : -1; if (!touchy) knit += (+(seats[0].y < high * 0.62) - knit) * (calm ? 1 : 1 - Math.exp(-dt * 1.1));
          whole(); under.begin(); thread(under, seats, things.map(one => one.on), touchy ? 0 : knit, time); under.end(); renderer.render(under.scene, under.camera);
          things.forEach((one, i) => { const view = seats[i]; one.tick(time, dt, now === i, pointer); if (!view.on) return; renderer.clearDepth(); show(one.scene, one.camera, one.sky, view); });
        }
        if (burr?.on) { fruit.tick(time, play.t.burr, play.near.burr); renderer.clearDepth(); show(fruit.scene, fruit.camera, fruit.sky, burr); spot.burr.at.copy(fruit.at); spot.burr.r = 0.24; spots.push({ spots: { burr: spot.burr }, camera: fruit.camera, view: burr }); }

        if (views.deep?.on) brewing(views, dt, time);

        if (views.desk?.on) show(wood.scene, wood.camera, teal, views.desk);
        if (front?.on) {
          renderer.clearDepth(); frame(renderer, front, door.camera, door.sky, high, unit); door.tick(time, dt, pointer, play.t.barrel, play.near.barrel, broad.matches); renderer.render(door.scene, door.camera); door.tub.getWorldPosition(spot.barrel.at); spot.barrel.at.y += 0.50; spot.barrel.r = 0.46; spots.push({ spots: { barrel: spot.barrel }, camera: door.camera, view: front });
          const page = document.querySelector<HTMLElement>(`${HERE} [data-sheet="sign"]`); if (page?.offsetWidth && broad.matches) page.style.setProperty('--sheet', plank(page.offsetWidth, page.offsetHeight, corners(door.board).map(at => { const { x, y } = seenAt(v.set(...at), door.camera, front); return [x - front.x, y - front.y]; })));
        }
        if (dusk?.on) { renderer.clearDepth(); frame(renderer, dusk, land.camera, land.sky, high, unit); land.tick(time, dt, true, pointer, -1, play.t.jelly, play.near.jelly, upright(dusk.w, dusk.h)); renderer.render(land.scene, land.camera); land.jelly.getWorldPosition(spot.jelly.at); spot.jelly.at.y += 0.28; spot.jelly.r = 0.34; spots.push({ spots: { jelly: spot.jelly }, camera: land.camera, view: dusk }); }
        lay(HERE, spots, wide, high);
      },
      drop() { play.stop(); ribbon.drop(); removeEventListener('pointermove', blow); document.documentElement.removeEventListener('pointerleave', calmAir); scenes.forEach(([scene]) => scene.traverse(one => { (one as Mesh).geometry?.dispose(); })); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
