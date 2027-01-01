import { compactGraphics } from '../../graphics';
import { NeutralToneMapping, PCFShadowMap, Quaternion, Scene, Vector3, WebGLRenderer } from 'three';
import { rest } from '../../rest';
import type { Staged } from '../../scene/runner';
import { soundFX } from '../../sound';
import { strain } from '../../strain';
import { built } from '../send';
import { bits } from './bits';
import { cable } from './cable';
import { crew, stands } from './crew';
import { deck, onCue, spot } from './deck';
import { feet, garden } from './garden';
import { host, VISOR } from './host';
import { lawn } from './lawn';
import { NOON, plant, planet, R } from './planet';
import { DYES, GAP, pods } from './pods';
import { facing, nearest, rig } from './rig';
import { mix, seatOf, sitting, type Seat } from './seats';
import { lights, reflections, sky } from './studio';
import { LAT, title } from './title';

const [PIXELS, PIXELS_LIGHT] = [2_500_000, 1_100_000], TURN = Math.PI * 2;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** 章（小数）を、星球の角度に。お礼の先は、ひと回りして表紙 */
const angleOf = (c: number) => { const i = Math.floor(clamp(c, 0, 6)), next = NOON[i + 1] ?? TURN; return NOON[i] + (next - NOON[i]) * clamp(c - i); };
/** 触れても、場面が受け取らない所 */
const TAKEN = 'a, button, input, select, textarea, label, [role=dialog], [data-keep]';

/**
 * ASTRO BOT の世界：つやつやの、玩具の星球が 1 つ。章は、星球の面の 1 つずつで、スクロールすると転がってくる。
 * 立っているものは、どれも触れると返事をする。星球の場所と大きさは、画面の丸い枠（data-seat）に合わせる。
 */
export const ASTRO_WORLD: Staged = {
  run(canvas, still, onFail, onReady) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, light = matchMedia('(pointer: coarse)').matches || innerWidth < 800;
    const lite = compactGraphics();
    let renderer: WebGLRenderer;
    try { renderer = new WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' }); } catch (error) { queueMicrotask(() => onFail(error)); return { pulse: () => false, stop() {} }; }
    renderer.debug.checkShaderErrors = import.meta.env.DEV;
    renderer.toneMapping = NeutralToneMapping;
    renderer.shadowMap.enabled = !lite;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.setPixelRatio(1);

    const scene = new Scene(), eye = rig(), camera = eye.camera, globe = planet(), ball = globe.ball, lamp = lights(light ? 1024 : 2048), back = sky();
    const parts: { green: ReturnType<typeof garden>; grass: ReturnType<typeof lawn>; sign: ReturnType<typeof title>; folk: ReturnType<typeof crew>; pod: ReturnType<typeof pods>; face: ReturnType<typeof host>; dust: ReturnType<typeof bits>; cord: ReturnType<typeof cable> } = {} as never;
    let [raf, last, clock, stopped, quality, size] = [0, 0, 0, false, 1, ''];
    const weary = strain(25, 30, 0.84, 0.5);
    let [angle, fast, belt, whirl, chapter] = [0, 0, 0, 0, 0];
    let [seat, aside, old] = [null as Seat | null, 0, 2];
    let [shaken, warned, before, first] = [0, 0, new Vector3(), true];
    const turn = new Quaternion(), undo = new Quaternion(), roll = new Vector3(), [a, b, c, q] = [new Vector3(), new Vector3(), new Vector3(), new Quaternion()];
    /** マウス。at は、いま指している所（星球の座標）、by は、その動く速さ */
    const mouse = { x: 0, y: 0, live: false, free: true, at: new Vector3(0, 99, 0), by: new Vector3() };

    const point = (event: PointerEvent) => { if (event.pointerType !== 'mouse') return; mouse.x = event.clientX; mouse.y = event.clientY; mouse.live = true; mouse.free = !(event.target as Element | null)?.closest?.(TAKEN); };
    const press = (event: MouseEvent) => {
      const mousey = !('pointerType' in event) || (event as PointerEvent).pointerType === 'mouse';
      // マウスは押した瞬間に、指は離して「押した」と決まってから返事をする（スクロールと区別するため）
      if ((event.type === 'click') === mousey || event.button || !parts.cord || (event.target as Element | null)?.closest?.(TAKEN)) return;
      touch(event.clientX, event.clientY);
    };
    /** 場面の 1 点を押した */
    function touch(x: number, y: number) {
      eye.ground(x, y, a);
      a.applyQuaternion(undo.copy(turn).invert());
      const here = Math.round(chapter), blip = (n: number) => soundFX.playBlip(420 + n * 60);
      if (here === 0) { const i = parts.sign.near(a); if (i >= 0) { blip(i); if (parts.sign.push(i)) spot('letter'); return; } }
      if (here === 3 && parts.face.spot.distanceTo(a) < 6.2) return knock();
      if (here === 5 && TREE.distanceTo(a) < 3.4) shake(0.42);
      if (a.length() > R + 2.6) return;
      parts.green.knock(a); parts.grass.knock(a); parts.folk.startle(a);
      parts.dust.spray(b.copy(a).setLength(R + 0.1), c.copy(a).normalize(), 5, 3.4, 0.7);
      blip(here);
    }
    function knock() { soundFX.playBlip(240 + warned * 40); warned++; parts.folk.startle(parts.face.spot, 8); if (parts.face.knock(clock)) spot('knock'); }
    function shake(by: number) { shaken += by; if (shaken > 1 && !deck.found.has('tree')) { parts.dust.spray(b.copy(TREE).setLength(R + 3), c.copy(TREE).normalize(), 18, 4); parts.folk.startle(TREE, 4); spot('tree'); } }
    const heard = onCue((name, value) => {
      if (!parts.cord) return;
      if (name === 'burst') { const one = parts.pod.list[+value]; parts.pod.burst(+value); plant(2, (+value - 2) * GAP, 0.09, q, a, 2.6); parts.dust.spray(a, b.copy(a).normalize(), 40, 7.5, 1.3); parts.folk.startle(one.spot, 5); }
      else if (name === 'shut') parts.pod.close();
      else if (name === 'whirl') fling(+value);
      else if (name === 'hop') { plant(+value, 0, 0.3, q, a); parts.folk.startle(a, 9); }
      else if (name === 'cheer') parts.folk.cheer(value ? String(value) : undefined);
      else if (name === 'find') { if (value === 'letter') { parts.sign.push(parts.sign.hidden()); spot('letter'); } else if (value === 'knock') { knock(); } else if (value === 'tree') shake(0.4); else if (value === 'spin') fling(); }
    });
    /** 手で強く払うと、星球が勢いよく、ひと回りする。しがみついていた子が、振り落とされて見つかる */
    const fling = (way = 1) => { if (calm || !whirl) { whirl = way; lash = 0; } if (chapter > 1.9 && chapter < 2.1) spot('spin'); };

    function fit() {
      const [wide, high] = [Math.max(2, canvas.clientWidth), Math.max(2, canvas.clientHeight)], scale = Math.min(lite ? 1 : 1.5, devicePixelRatio || 1, Math.sqrt((lite ? 400_000 : light ? PIXELS_LIGHT : PIXELS) / (wide * high))) * quality;
      const next = `${Math.round(wide * scale)}x${Math.round(high * scale)}`;
      if (next !== size) { size = next; renderer.setSize(Math.round(wide * scale), Math.round(high * scale), false); }
      return [wide, high, scale] as const;
    }

    /** 画面の部品を、場面の中の板の上へ重ねる（押す・焦点・ページを開くときの絵のため） */
    function lay(name: 'pane' | 'visor', at: Vector3, wide: number, tilt: number) {
      const box = document.querySelector<HTMLElement>(`[data-${name}]`), home = box?.offsetParent?.getBoundingClientRect();
      if (!box || !home) return;
      const { x, y, k } = eye.pin(at);
      box.style.setProperty('--px', `${(x - home.left).toFixed(1)}px`); box.style.setProperty('--py', `${(y - home.top).toFixed(1)}px`);
      box.style.setProperty('--pw', `${(wide * k).toFixed(1)}px`); box.style.setProperty('--pa', `${tilt.toFixed(4)}rad`);
      box.dataset.pinned = '';
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const gap = now - last, dt = last ? Math.min(0.045, gap / 1000) : 0.016;
      last = now;
      if (document.hidden) return;
      if (!calm) clock += dt;
      try { draw(dt, gap); } catch (error) { stop(); onFail(error); }
    }

    function draw(dt: number, gap: number) {
      const { green, grass, sign, folk, pod, face, dust, cord } = parts, [wide, high, scale] = fit(), page = still(), here = page === null ? sitting() : null;
      // 席と章：トップページの章 → 専用ページの隅、の順に重ねる
      const ease = (value: number, goal: number, speed: number) => calm || first ? goal : value + (goal - value) * Math.min(1, dt * speed);
      if (here) { seat = here.seat; chapter = calm ? Math.round(here.chapter) : here.chapter; } else if (page !== null) chapter = page;
      aside = ease(aside, +(page !== null), 7);
      const corner = seatOf('aside');
      seat ??= corner ?? { x: wide / 2, y: high * 1.5, r: high };
      const place = aside > 0.002 && corner ? mix(seat, corner, aside) : seat;
      eye.set(place, wide, high);
      const goal = nearest(angle, angleOf(chapter)), was = angle;
      if (calm || first) { angle = goal; fast = 0; } else {
        // 重さのある玩具：少し遅れて転がりだし、行きすぎずに止まる
        fast += ((goal - angle) * 190 - fast * 27) * dt;
        fast = clamp(fast, -9, 9);
        angle += fast * dt;
      }
      const now = chapter, close = (k: number) => 1 - soft(0.16, 0.8, Math.abs(now - k)), half = Math.asin(clamp(wide / 2 / place.r, 0, 0.98));
      // 帯の回り：作品では、選んだカプセルへ
      const spins = (deck.at - 2) * GAP * close(2);
      const beltWas = belt;
      // 払われた星球は、ちょうどひと回りして、元の所に止まる
      if (whirl) { lash += dt / WHIRL_SECONDS; if (lash >= 1 || calm) lash = whirl = 0; }
      belt = spins + whirl * TURN * (1 - (1 - lash) ** 3);
      facing(turn, angle, belt);
      globe.seams(close, angle, belt, high > wide * 1.1);
      ball.quaternion.copy(turn);
      const spinning = first ? 0 : nearest(0, belt - beltWas) / Math.max(dt, 0.004), rolling = first ? 0 : (angle - was) / Math.max(dt, 0.004);
      roll.set(-rolling, 0, spinning);
      const speed = Math.hypot(rolling * 0.62, spinning);

      undo.copy(turn).invert();
      if (mouse.live && mouse.free) {
        eye.ground(mouse.x, mouse.y, a);
        a.applyQuaternion(undo);
        mouse.by.copy(a).sub(before).divideScalar(Math.max(dt, 0.008)).clampLength(0, 30);
        if (mouse.at.y > 90) mouse.by.set(0, 0, 0);
        before.copy(a); mouse.at.copy(a);
        if (Math.abs(now - 5) < 0.3 && TREE.distanceTo(a) < 3.2) shake(mouse.by.length() * dt * 0.09);
      } else { mouse.by.set(0, 0, 0); if (!mouse.free) mouse.at.set(0, 99, 0); }
      shaken = Math.max(0, shaken - dt * 0.12);

      const seen = (k: number) => Math.abs(now - k) < 0.62;
      const over = seen(0) && mouse.live && mouse.free && !calm ? sign.near(mouse.at) : -1;
      // 字の大きさは、表紙にいるときの幅だけで決める（ほかの章の席では、作り直さない）
      if (!spread || (here && chapter < 0.02 && aside < 0.01)) {
        // 標志のすぐ下まで、積んでよい高さ。地面と、1 つ上との、画面での差から出す
        const mark = document.querySelector('#top .world-mark')?.getBoundingClientRect().bottom ?? 0, at = (lat: number, h = 0) => eye.pin(STAND.set(0, Math.cos(lat), Math.sin(lat)).multiplyScalar(R + h)).y, [low, up] = [at(LAT), at(LAT, 1)];
        spread = Math.round(half * 40) / 40;
        // 字の立つ所より手前に、地平の線（いちばん高く見える地面）があるので、そこに隠れる分だけ、字を持ち上げる
        lift = Math.round(clamp((low - Math.min(...Array.from({ length: 30 }, (_, i) => at(i * 0.03)))) / (low - up), 0, 0.5) * 50) / 50;
        // 芝の葉の分だけ、さらに持ち上げる
        const foot = at(LAT, lift); lift += grass.fit(half, high > wide * 1.1, lat => (at(lat) - foot) / (low - up));
        room = Math.round(clamp((low - mark - high * 0.006) / (low - up) - lift, 0.8, 6) * 20) / 20;
      }
      sign.tick(dt, deck.title, deck.locale, 1.66 * spread, room, lift, seen(0), over, calm);
      if (sign.den.ready) { folk.move('letter', sign.den.spot, sign.den.base); folk.perch(sign.perches()); }
      folk.move('knock', face.den.spot, face.den.base);
      green.tick(dt, turn, seen, { at: mouse.at, by: mouse.by }, roll, calm);
      grass.tick(dt, now, { at: mouse.at, by: mouse.by }, b.copy(roll).applyQuaternion(undo), calm);
      const finale = deck.found.size >= 5 ? soft(5.8, 6, now) : 0;
      const shown = (id: string) => id === 'letter' ? 1 : id === 'knock' ? +face.open : id === 'tree' ? 0.86 : id === 'cable' ? deck.tug : 0;
      folk.tick(dt, turn, seen, { at: a.copy(mouse.at).addScaledVector(b.set(0, 0, 9).applyQuaternion(undo), 1), live: mouse.live && mouse.free && mouse.at.y < 90 }, speed, b.copy(roll).applyQuaternion(undo), deck.found, shown, finale, calm);
      pod.tick(dt, clock, deck.at, deck.pressed, deck.over, seen(2), turn, calm);
      face.tick(dt, clock, deck.covers[deck.article] ?? '', seen(3), deck.found.has('knock') || face.knocked, turn, mouse.at, calm);
      dust.tick(dt);

      // 選んだ作品の色が、足もとから広がる
      const near = clamp(Math.round(deck.at), 0, 4), dyes = globe.shared;
      if (near !== old && seen(2)) { dyes.old.value.set(DYES[old][0]); dyes.dye.value.set(DYES[near][0]); old = near; dyes.dyed.value = calm ? 9 : 0.1; dyes.hub.value.copy(pod.list[near].spot).normalize(); }
      dyes.tide.value = clock * 0.9;
      if (dyes.dyed.value < 4) dyes.dyed.value += dt * 3.2; else dyes.old.value.copy(dyes.dye.value);

      // ケーブル：プロフィールと連絡先の章で、画面の部品までつながる
      const wire = Math.abs(now - 1) < 0.45 ? 1 : Math.abs(now - 5) < 0.45 ? 5 : 0, pin = wire && page === null ? document.querySelector(`[data-plug='${wire}']`)?.getBoundingClientRect() : null;
      plant(wire || 1, wire === 5 ? 0.62 : 0.5, wire === 5 ? 0.86 : 0.92, q, a); a.applyQuaternion(turn); b.copy(a).normalize();
      const plugged = deck.calling ? 0.7 : 0;
      cord.tick(dt, a, b, pin?.width ? eye.plane(pin.left + pin.width / 2, pin.top + pin.height / 2, 10.8, c).addScaledVector(AHEAD, plugged) : null, AHEAD, calm);

      const { x, y, r } = place, view = clamp(wide / 2 / r * R * 1.08, 6.6, 13.4), whole = soft(9.5, 13, view);
      lamp.aim(a.set(0, R * 0.9 * (1 - whole) + whole, 2.6 + whole), view);
      back.set(wide * scale, high * scale, x * scale, y * scale, r * scale, clock);
      renderer.render(scene, camera);
      const pane = pod.list[near];
      if (seen(2)) lay('pane', pane.pane.getWorldPosition(a), pod.size[0], (near - deck.at) * GAP);
      if (seen(3)) lay('visor', face.pane.getWorldPosition(a), VISOR[0], 0);

      if (first) { first = false; onReady(); }
      quality = weary(gap);
    }
    let lash = 0, spread = 0, room = 1.3, lift = 0;

    async function build() {
      // 入った瞬間に止まらないように、1 つずつ、休みながら組み立てる
      scene.environment = await reflections(renderer); if (stopped) return;
      scene.environmentIntensity = 0.9;
      scene.add(back.quad, lamp.all, ball);
      await rest(); parts.green = garden(); ball.add(parts.green.all);
      // 物とロボットの足もとをよけて、芝を生やす
      await rest(); parts.grass = lawn(globe.shared.edges, globe.shared.unspin, [...feet(0), ...stands(0).map(({ lon, lat, size }) => ({ at: plant(0, lon, lat, q, new Vector3()), r: 0.12 * size }))], light || lite); ball.add(parts.grass.all);
      await rest(); parts.sign = title(); ball.add(parts.sign.all);
      await rest(); parts.folk = crew(); ball.add(parts.folk.all);
      await rest(); parts.pod = pods(); ball.add(parts.pod.all);
      await rest(); parts.face = host(); ball.add(parts.face.place);
      await rest(); parts.dust = bits(R); ball.add(parts.dust.mesh);
      const cord = cable(); scene.add(cord.all);
      await rest(); if (stopped) return;
      fit(); eye.set({ x: 0, y: 0, r: 500 }, 1000, 1000);
      // 地面の絵が届いてから、プログラムも絵も、1 つずつ先に送っておく
      await globe.ready; if (stopped) return;
      await built(renderer, [[scene, camera]]);
      if (stopped) return;
      parts.cord = cord;
      raf = requestAnimationFrame(frame);
    }
    const TREE = plant(5, 0.42, 0.04, q, new Vector3(), 1.6).clone();
    const lost = (event: Event) => { event.preventDefault(); stop(); onFail(event); };
    canvas.addEventListener('webglcontextlost', lost);
    addEventListener('pointermove', point, { passive: true });
    addEventListener('pointerdown', press);
    addEventListener('click', press);
    function stop() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      heard();
      parts.sign?.stop(); parts.grass?.stop();
      globe.stop();
      canvas.removeEventListener('webglcontextlost', lost);
      removeEventListener('pointermove', point);
      removeEventListener('pointerdown', press);
      removeEventListener('click', press);
      renderer.dispose();
      renderer.forceContextLoss();
    }
    build().catch(error => { if (!stopped) { stop(); onFail(error); } });
    return { pulse: () => false, stop };
  },
};
const AHEAD = new Vector3(1, 0, 0), STAND = new Vector3(), WHIRL_SECONDS = 1.7;
