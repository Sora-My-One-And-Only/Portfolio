import { compactGraphics } from '../../graphics';
import { Group, NeutralToneMapping, type Object3D, PCFShadowMap, Quaternion, Scene, Vector3, WebGLRenderer } from 'three';
import { FRONT_WORKS } from '../../../content/front-page';
import { rest } from '../../rest';
import type { Staged } from '../../scene/runner';
import { soundFX } from '../../sound';
import { strain } from '../../strain';
import { built } from '../send';
import { bits } from './bits';
import { clouds } from './clouds';
import { crew, stands } from './crew';
import { deck, onCue, spot } from './deck';
import { flip } from './flip';
import { gacha } from './gacha';
import { garden } from './garden';
import { sand } from './ground';
import { ARROW, dyeOf, handheld, PANE } from './handheld';
import { around, head, VISOR } from './head';
import { lawn } from './lawn';
import { bowl, plant, R } from './planet';
import { post } from './post';
import { rig } from './rig';
import { stock } from './screen';
import { mix, seatOf, sitting, type Seat } from './seats';
import { ship } from './ship';
import { lights, reflections, sky } from './studio';
import { line, title } from './title';

const [PIXELS, PIXELS_LIGHT] = [2_500_000, 1_100_000];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** 章ごとの、見下ろす角度（度）と、器の色・帯の色（作品の章は、選んだ作品の色になる） */
const PITCH = [13, 20, 10, 14, 19, 14], SHELLS = [['#12c4ff', '#00a2f2'], ['#ffa51a', '#f98404'], ['#ff6a1a', '#ea4f00'], ['#b9a4ff', '#a189ff'], ['#14c8bd', '#06a7a6'], ['#3fd0ff', '#1fb6f7']] as const;
/** 器に、文章を印刷する章 */
const PRINTED = [2, 3, 5];
/** 触れても、場面が受け取らない所 */
const TAKEN = 'a, button, input, select, textarea, label, [role=dialog], [data-keep]';
const [X, STAND, FRONT] = [new Vector3(1, 0, 0), new Vector3(), new Vector3()];

/**
 * ASTRO BOT の世界：宇宙に浮かぶ、カプセルの玩具の星球が 1 つ。下半分は 1 色の器で、上に、まるい舞台がはまっている。
 * 章が替わると、舞台がくるりと裏返って、次の星球になる。舞台に立つ主役は、いつも 1 つだけで、その中に、迷子のロボットが 1 体かくれている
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

    const scene = new Scene(), eye = rig(), camera = eye.camera, globe = new Group(), dish = bowl(), lamp = lights(light ? 1024 : 2048), back = sky(), turn = flip(calm);
    /** 章ごとの地面と主役・いま上を向いている章の、ロボットや花 */
    const faces = PITCH.map(() => new Group()), upper = new Group();
    const parts: { green: ReturnType<typeof garden>; grass: ReturnType<typeof lawn>; sign: ReturnType<typeof title>; folk: ReturnType<typeof crew>; toy: ReturnType<typeof gacha>; play: ReturnType<typeof handheld>; face: ReturnType<typeof head>; mail: ReturnType<typeof post>; puffs: ReturnType<typeof clouds>; craft: ReturnType<typeof ship>; dust: ReturnType<typeof bits> } = {} as never;
    let [raf, last, clock, stopped, ready, quality, size] = [0, 0, 0, false, false, 1, ''];
    const weary = strain(25, 30, 0.84, 0.5);
    let [chapter, aside, pitch, first] = [0, 0, PITCH[0], true], seat: Seat | null = null;
    let [bob, bobBy, lookX, lookY] = [0, 0, 0, 0];
    let [spread, room, reading, work, stocked] = [0, 3, 0, -1, 0];
    const [a, b, before, lean, q] = [new Vector3(), new Vector3(), new Vector3(), new Quaternion(), new Quaternion()];
    /** マウス。at は、いま指している所（舞台の座標）、by は、その動く速さ */
    const mouse = { x: 0, y: 0, live: false, free: true, at: new Vector3(0, 99, 0), by: new Vector3() };

    const point = (event: PointerEvent) => { if (event.pointerType !== 'mouse') return; mouse.x = event.clientX; mouse.y = event.clientY; mouse.live = true; mouse.free = !(event.target as Element | null)?.closest?.(TAKEN); };
    const press = (event: MouseEvent) => {
      const mousey = !('pointerType' in event) || (event as PointerEvent).pointerType === 'mouse';
      // マウスは押した瞬間に、指は離して「押した」と決まってから返事をする（スクロールと区別するため）
      if ((event.type === 'click') === mousey || event.button || !ready || turn.busy || (event.target as Element | null)?.closest?.(TAKEN)) return;
      touch(event.clientX, event.clientY);
    };
    const blip = (n: number) => soundFX.playBlip(420 + n * 60);
    /** 場面の 1 点を押した */
    function touch(x: number, y: number) {
      const here = turn.now; eye.aim(x, y, lean);
      if (here === 0) { const i = parts.sign.near(eye.off); if (i >= 0) { blip(i); if (parts.sign.push(i)) spot('letter'); return; } }
      if (here === 1) { if (eye.off(parts.toy.knob) < 1.1) return crank(); if (eye.off(parts.toy.heart) < 3 || eye.off(parts.toy.dome) < 2.9) { blip(4); parts.toy.rattle(); parts.folk.startle(parts.toy.heart, 9); return; } }
      if (here === 2 && eye.off(parts.play.heart) < 6.4) { blip(6); parts.play.shut(); return; }
      if (here === 3 && parts.face.spots.some(one => eye.off(one) < 2.6)) return tap(3);
      if (here === 4 && eye.off(parts.mail.heart) < 3.4) return tap(4);
      if (here === 5 && eye.off(parts.craft.heart) < 3) { blip(5); parts.craft.knock(); parts.folk.cheer(); return; }
      if (!eye.ground(a)) return;
      parts.green.knock(a); parts.grass.knock(a); parts.puffs.knock(a); parts.folk.startle(a); parts.dust.spray(b.copy(a).setY(a.y + 0.1), 5, 3.4, 0.7);
      blip(here);
    }
    /** 自販機のハンドルを回す。3 つめのカプセルから、迷子が出てくる */
    function crank() { const many = parts.toy.crank(); blip(many); parts.folk.startle(parts.toy.heart, 9); if (many >= 3 && !deck.found.has('crank')) window.setTimeout(() => { if (stopped) return; parts.dust.spray(a.set(4.5, 1.4, 5.6), 26, 5, 1); parts.folk.leap('crank', a.setY(0.2), 2.6); spot('crank'); }, calm ? 0 : 820); }
    /** 大きな頭か、ポストをたたく。続けて 3 回で、中の迷子が飛び出す */
    function tap(k: 3 | 4) {
      blip(k + 2);
      if (k === 3) { if (parts.face.knock(clock)) { parts.dust.spray(parts.face.den.spot, 26, 5, 1); spot('knock'); } }
      else if (parts.mail.knock(clock)) { parts.dust.spray(parts.mail.mouth, 26, 6, 1); if (!deck.found.has('mail')) parts.folk.leap('mail', parts.mail.mouth, 2.4); spot('mail'); }
    }
    /** 手で強く払うと、回る台が、余計に回る。しがみついていた子が、振り落とされて見つかる */
    function fling(way: number) { parts.play.whirl(way); if (turn.now === 2 && !deck.found.has('spin')) window.setTimeout(() => { if (stopped) return; parts.dust.spray(parts.play.den.spot, 20, 5, 1); parts.folk.leap('spin', parts.play.den.spot, 2.2); spot('spin'); }, calm ? 0 : 520); }
    const heard = onCue((name, value) => {
      if (!ready) return;
      if (name === 'burst') { parts.play.burst(); parts.dust.spray(a.copy(parts.play.heart).setZ(2.4), 44, 7.5, 1.3); return; }
      if (name === 'shut') return parts.play.shut();
      if (name === 'whirl') return fling(+value);
      if (name === 'hop') { bobBy -= 2; parts.folk.startle(a.set(0, 1, 2), 12); }
      else if (name === 'cheer') parts.folk.cheer(value ? String(value) : undefined);
      else if (name === 'find') { if (value === 'letter') { parts.sign.push(parts.sign.hidden()); spot('letter'); } else if (value === 'crank') crank(); else if (value === 'spin') fling(1); else for (let i = 0; i < 3; i++) tap(value === 'knock' ? 3 : 4); }
    });

    function fit() {
      const [wide, high] = [Math.max(2, canvas.clientWidth), Math.max(2, canvas.clientHeight)], scale = Math.min(lite ? 1 : 1.5, devicePixelRatio || 1, Math.sqrt((lite ? 400_000 : light ? PIXELS_LIGHT : PIXELS) / (wide * high))) * quality;
      const next = `${Math.round(wide * scale)}x${Math.round(high * scale)}`;
      if (next !== size) { size = next; renderer.setSize(Math.round(wide * scale), Math.round(high * scale), false); }
      return [wide, high, scale] as const;
    }

    /** 画面の部品を、場面の中の物の上へ重ねる（押す・焦点・ページを開くときの絵のため）。wide は、物の幅 */
    function lay(name: string, at: Object3D, wide: number) {
      const box = document.querySelector<HTMLElement>(`[data-pin-to='${name}']`), home = box?.offsetParent?.getBoundingClientRect(); if (!box || !home) return;
      const { x, y, k } = eye.pin(at.getWorldPosition(a)), next = `${Math.round(x - home.left)} ${Math.round(y - home.top)} ${Math.round(wide * k)}`; if (box.dataset.laid === next) return;
      box.dataset.laid = next; next.split(' ').forEach((px, i) => box.style.setProperty(['--px', '--py', '--pw'][i], `${px}px`));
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
      const { green, grass, sign, folk, toy, play, face, mail, puffs, craft, dust } = parts, [wide, high, scale] = fit(), page = still(), here = page === null ? sitting() : null;
      // 席と章：トップページの章 → 専用ページの隅、の順に重ねる
      const ease = (value: number, goal: number, speed: number) => calm || first ? goal : value + (goal - value) * Math.min(1, dt * speed);
      if (here) { seat = here.seat; chapter = calm ? Math.round(here.chapter) : here.chapter; } else if (page !== null) chapter = page;
      aside = ease(aside, +(page !== null), 7);
      const corner = seatOf('aside');
      seat ??= corner ?? { x: wide / 2, y: high * 1.5, r: high };
      const place = aside > 0.002 && corner ? mix(seat, corner, aside) : seat;
      eye.set(place, wide, high);

      // 舞台：章が替わったら、裏返す。返り始めると、器の色も流れて替わる
      const coat = (k: number) => (k === 2 ? dyeOf(Math.max(0, Math.min(FRONT_WORKS.length - 1, Math.round(deck.at)))) : SHELLS[k]);
      if (first) { turn.settle(Math.round(chapter)); dish.dye(coat(turn.now), 9); }
      const news = turn.tick(dt, Math.round(chapter));
      const same = Math.round(deck.at); if (news === 'turn' || (turn.now === 2 && work !== same)) dish.dye(coat(turn.now), calm ? 9 : -0.1);
      work = same;
      // 画面に映す絵は、その章の 1 つ手前に着いてから読む（開いた瞬間に、見るか分からない大きな絵まで、まとめて取りに行かない）：プロフィールで作品の絵、作品で記事の絵
      if (page === null && stocked < Math.min(2, turn.now)) void stock(renderer, [FRONT_WORKS.map(one => one.image), deck.covers][stocked++], () => stopped);
      if (news === 'lock') { bobBy -= 3.4; for (let i = 0; i < 8; i++) { const way = i / 8 * Math.PI * 2; dust.spray(a.set(Math.cos(way) * 9.4, 0.5, Math.sin(way) * 9.4), 2, 3.6, 0.8); } }
      const i = Math.floor(chapter), seen = turn.seen;
      pitch = ease(pitch, PITCH[i] + (PITCH[Math.min(5, i + 1)] - PITCH[i]) * (chapter - i), 9);
      // 宙に浮いた玩具：ゆっくり揺れ、マウスのほうへ、少しだけ向く
      const live = mouse.live && !calm; lookX = ease(lookX, live ? mouse.x / wide - 0.5 : 0, 4); lookY = ease(lookY, live ? mouse.y / high - 0.5 : 0, 4);
      bobBy += (-bob * 90 - bobBy * 9) * dt; bob += bobBy * dt;
      globe.rotation.set(pitch * Math.PI / 180 + 0.010 * Math.sin(clock * 0.8) + lookY * 0.05, lookX * 0.1, 0.012 * Math.sin(clock * 0.55));
      globe.position.y = bob * 0.5;
      faces.forEach((one, k) => { one.visible = turn.on(k); if (one.visible) one.rotation.x = turn.lean(k); });
      upper.rotation.x = turn.lean(turn.now);
      lean.copy(globe.quaternion).multiply(q.setFromAxisAngle(X, upper.rotation.x));
      reading = ease(reading, +PRINTED.includes(turn.now), 6); dish.tick(dt, reading);

      if (mouse.live && mouse.free) {
        eye.aim(mouse.x, mouse.y, lean); eye.ground(a);
        mouse.by.copy(a).sub(before).divideScalar(Math.max(dt, 0.008)).clampLength(0, 30);
        if (mouse.at.y > 90 || turn.busy) mouse.by.set(0, 0, 0);
        before.copy(a); mouse.at.copy(a);
      } else { mouse.by.set(0, 0, 0); mouse.at.set(0, 99, 0); }

      // 字の大きさは、表紙にいるときの幅だけで決める（ほかの章の席では、作り直さない）
      if (!spread || (here && chapter < 0.02 && aside < 0.01)) {
        // 標志のすぐ下まで、積んでよい高さ。地面と、1 つ上との、画面での差から出す。3 段に積むときは、いちばん上の字のうしろからのぞく耳が標志に届くので、もう少し空ける
        const mark = document.querySelector('#top .world-mark')?.getBoundingClientRect().bottom ?? 0, at = (up: number) => eye.pin(plant(0, line(0), q, STAND, up).applyAxisAngle(X, PITCH[0] * Math.PI / 180)), { y: low, k } = at(0);
        spread = clamp(Math.round(wide * 0.87 / k * 5) / 5, 6, 16.2); room = Math.round(clamp((low - mark - high * (deck.title.rows.length > 2 ? 0.03 : 0.008)) / (low - at(1).y), 0.8, 8) * 20) / 20;
      }
      const over = seen(0) && mouse.at.y < 90 && !calm ? sign.near(eye.off) : -1;
      sign.tick(dt, deck.title, deck.locale, spread, room, seen(0), over, calm);
      if (sign.den.ready) { folk.move('letter', sign.den.spot, sign.den.base); folk.perch(sign.perches()); grass.mow(sign.wide); }
      const push = { at: mouse.at, by: mouse.by };
      green.tick(dt, seen, push, calm); grass.tick(dt, push, calm);
      if (faces[1].visible) toy.tick(dt, seen(1), deck.card, calm);
      const spun = faces[2].visible ? play.tick(dt, clock, { at: deck.at, pressed: deck.pressed, over: deck.over, seen: seen(2), calm }) : 0, fast = turn.now === 2 && !turn.busy ? spun : 0; folk.move('spin', play.den.spot, play.den.base);
      if (faces[3].visible) face.tick(dt, clock, deck.covers[deck.article] ?? '', seen(3), deck.found.has('knock'), calm); folk.move('knock', face.den.spot, face.den.base);
      if (faces[4].visible) { puffs.tick(dt, clock, push, calm); mail.tick(dt, clock, seen(4), deck.calling, calm); }
      const finale = deck.found.size >= 5 ? soft(4.8, 5, chapter) : 0, shown = (id: string) => +(id === 'letter' || id === 'spin');
      if (faces[5].visible) craft.tick(dt, clock, seen(5), finale, calm);
      folk.tick(dt, seen, { at: b.copy(mouse.at).addScaledVector(FRONT.set(0, 0, 7).applyQuaternion(q.copy(lean).invert()), 1), live: mouse.at.y < 90 }, fast, deck.found, shown, finale, calm);
      dust.tick(dt);

      const { x, y, r } = place, view = clamp(wide / 2 / r * R * 1.08, 7, 13);
      lamp.aim(a.set(0, 1.6, 0.6), view);
      back.set(wide * scale, high * scale, x * scale, y * scale, r * scale, Math.sin(globe.rotation.x) + 0.06, clock);
      renderer.render(scene, camera);
      if (page === null && !turn.busy) { if (turn.now === 2) { lay('pane', play.pins.pane, PANE); lay('prev', play.pins.prev, ARROW); lay('next', play.pins.next, ARROW); } else if (turn.now === 3) lay('visor', face.pane, VISOR); }
      if (first) { first = false; onReady(); }
      quality = weary(gap);
    }

    async function build() {
      // 入った瞬間に止まらないように、1 つずつ、休みながら組み立てる
      scene.environment = await reflections(renderer); if (stopped) return;
      scene.environmentIntensity = 0.9;
      scene.add(back.quad, lamp.all, globe); globe.add(dish.all, upper, ...faces);
      await rest(); parts.green = garden(); upper.add(parts.green.all);
      await rest(); parts.grass = lawn(stands(0), stands(5), light || lite); faces[0].add(parts.grass.cover); faces[5].add(parts.grass.ending);
      await rest(); parts.sign = title(); faces[0].add(parts.sign.all);
      await rest(); parts.folk = crew(); upper.add(parts.folk.all);
      await rest(); parts.toy = gacha(parts.folk.sheet); faces[1].add(sand('#f7b64a', '#ffdb8a', (x, z) => Math.hypot(x, z + 1.6) - 2.7), parts.toy.all);
      await rest(); parts.play = handheld(PITCH[2]); faces[2].add(parts.play.all);
      await rest(); parts.face = head(PITCH[3]); faces[3].add(sand('#ff9db6', '#ffc8d6', around, 0.9), parts.face.all);
      await rest(); parts.puffs = clouds([{ x: 0, z: -1.2, r: 2 }, { x: 5.0, z: 4.4, r: 0.8 }, ...stands(4)]); faces[4].add(parts.puffs.under, parts.puffs.mesh);
      await rest(); parts.mail = post(parts.folk.sheet); faces[4].add(parts.mail.all);
      await rest(); parts.craft = ship(parts.folk.sheet); faces[5].add(parts.craft.all);
      await rest(); parts.dust = bits(); upper.add(parts.dust.mesh);
      await rest(); if (stopped) return;
      fit(); eye.set({ x: 0, y: 0, r: 500 }, 1000, 1000);
      // プログラムも絵も、1 つずつ先に送っておく
      await built(renderer, [[scene, camera]]);
      if (stopped) return;
      ready = true;
      raf = requestAnimationFrame(frame);
    }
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
