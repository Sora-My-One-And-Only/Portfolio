import {
  EquirectangularReflectionMapping, HalfFloatType, MathUtils, NoToneMapping, PCFShadowMap,
  PerspectiveCamera, PMREMGenerator, Raycaster, Vector2, Vector3, WebGLRenderer, type Texture, type Vector3Tuple,
} from 'three';
import { BloomEffect, EffectComposer, EffectPass, RenderPass, type Pass } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { whereAmI, type Moment, type Runner, type Staged } from '../scene/runner';
import { breathe, setAir, type Air } from './air';
import { GradeEffect, type Grade } from './grade';
import { SMALL } from './leaves';
import { surroundings } from './load';
import { beyond, close } from './gate';
import { road, veiled, type Shot } from './road';
import { furnish, warm, type Furnished, type Room } from './room';
import { corners, plank, type Sheet } from './sheet';
import { RaysPass } from './rays';
import { skyArt } from './sky';
import type { Sky } from './skies';

/** ひと続きの天気と光。from の章から、次の mood の手前まで */
export interface Mood {
  from: number;
  /** この章の場所。書かなければ、世界に 1 つだけの場所（Set3D の build） */
  room?: Room;
  shots: Shot[];
  air: Air;
  /** 空。まわりを照らす強さと、目に見える明るさ（0 なら見せない）。絵の中の太陽が air.sun に来るように回す */
  sky: Sky;
  light: number;
  seen: number;
  /** 地平の空が、空気の色に沈む濃さと、太陽のまわりの光の強さ（0〜1） */
  haze?: number;
  disc?: number;
  /** 太陽からさす光の筋の強さ */
  rays?: number;
  sun?: { color: string; power: number };
  grade?: Grade;
  /** マウスでカメラが動く幅（m） */
  sway?: number;
  /** 章の中のスクロールに、ぴったり合わせてカメラを動かす（shots の代わり）。t は 0〜1 */
  ride?: { section: string; go: (t: number, aspect: number, eye: Vector3, aim: Vector3) => number };
  /** 道の上のカメラを、さらに動かす（選んだ物へ飛んでいくなど）。eye と aim を書き換える */
  steer?: (now: Moment, seconds: number, eye: Vector3, aim: Vector3) => void;
  /** この天気に入ったとき（草の色・雪など） */
  enter?: () => void;
}

export interface Set3D extends Partial<Room> {
  moods: Mood[];
  /** 章の変わり目を、真っ暗にはさむか。章の番号と色を書くと、その章へ入るときだけ、その色の幕になる */
  cut?: boolean | Partial<Record<number, string>>;
  /** 横幅の足りない画面でも、両端に置いた物が切れないよう、横の画角を 16:9 のときのまま保つ */
  steady?: boolean;
  /** ドット絵のように、縦をこの数だけの粗い升目で描く */
  dots?: number;
  /** 仕上げの前に、もう 1 枚かける絵の処理（世界ごとのもの） */
  extra?: (camera: PerspectiveCamera) => { pass: Pass; act: (now: Moment) => void };
  shade?: { radius: number; power: number };
  bloom?: { power: number; edge: number };
}

/** 画素数の上限。力の弱い端末では、さらに下げる */
const PIXELS = 2_300_000;
const PIXELS_LIGHT = 1_000_000;
const SLOWER = 0.84;
const LOWEST = 0.42;
const HEAVY_MS = 22;
/** 画面に貼った板が、薄れ始める近さと、消える近さ（m） */
const NEAR = [0.5, 1.5];

/** いまの章。お礼の章の中でも、端まで進むほど 1 まで増える */
function reached() {
  const chapter = whereAmI(), last = document.getElementById('ending')?.getBoundingClientRect();
  if (chapter === null || !last) return chapter;
  return chapter + Math.max(0, Math.min(1, (innerHeight * 0.55 - last.top) / last.height));
}

/** Three.js で組んだ世界を、ページのうしろに描き続ける。使い方は scene/runner.ts の runScene と同じ */
function runStage(canvas: HTMLCanvasElement, set: Set3D, still: () => number | null, onFail: (error: unknown) => void, onReady: () => void): Runner {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const light = matchMedia('(pointer: coarse)').matches || innerWidth < 800;
  breathe();

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  } catch (error) {
    queueMicrotask(() => onFail(error));
    return { pulse: () => false, stop() {} };
  }
  renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setPixelRatio(1);

  // 組み立てている間から付けておく（場面に貼る版面を、はじめから使う）。止まったら外して、ふつうに流れる版面へ戻す
  document.documentElement.dataset.room = '';
  const camera = new PerspectiveCamera(40, 1, 0.08, 900);
  camera.layers.enable(SMALL);
  const composer = new EffectComposer(renderer, { frameBufferType: HalfFloatType, multisampling: light || set.dots ? 0 : 4 });
  if (set.dots) canvas.style.imageRendering = 'pixelated';
  const extra = set.extra?.(camera);
  const grade = new GradeEffect();
  const rays = light ? null : new RaysPass(camera);
  const skies = new Map<Sky, { around: Texture; art: Texture }>();
  const moods = set.moods.map(({ room = set as Room, ...mood }) => ({ ...mood, room, follow: road(mood.shots) }));
  const rooms = new Map<Room, Furnished>();
  const past = moods.some(one => one.room.exit) ? beyond(renderer, light ? 0.6 : 0.8, light ? 0 : 4) : null;
  const frame = new Vector2();

  const [eye, aim, side, spot] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  let [raf, last, drawnAt, clock, chapter, scrolled, goal, aside, quality, slow, shut] = [0, 0, 0, 0, -1, -1, 0, -1, 1, 0, 0];
  let [ready, shown, stopped] = [false, false, false];
  let mood: typeof moods[number] | undefined;
  let place: Furnished;
  let size = '';
  let shade: N8AOPostPass | undefined;
  const pointer: [number, number] = [0, 0];
  let aimed = [0, 0];
  const point = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') aimed = [event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2];
  };

  function fit() {
    const [wide, high] = [Math.max(2, canvas.clientWidth), Math.max(2, canvas.clientHeight)];
    const full = Math.min(1.5, devicePixelRatio || 1);
    const scale = set.dots ? set.dots / high : Math.min(full, Math.sqrt((light ? PIXELS_LIGHT : PIXELS) / (wide * high))) * quality;
    const next = `${Math.round(wide * scale)}x${Math.round(high * scale)}`;
    if (next === size) return;
    size = next;
    composer.setSize(Math.round(wide * scale), Math.round(high * scale), false);
    camera.aspect = wide / high;
  }

  /** 天気と光を、丸ごと入れ替える */
  function change(next: typeof moods[number]) {
    mood = next;
    document.documentElement.dataset.room = String(next.from);
    if (place !== rooms.get(next.room)) {
      place = rooms.get(next.room)!;
      composer.setMainScene(place.scene);
      if (shade) (shade as unknown as { scene: object }).scene = place.scene;
      if (import.meta.env.DEV) Object.assign(window, { kit: { scene: place.scene, camera, renderer, composer, drop: (x: number, z: number, y = 40) => new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0)).intersectObjects(place.scene.children).map(hit => +hit.point.y.toFixed(2)) } });
    }
    dress(next);
    setAir(next.air);
    grade.dress(next.grade ?? {});
    if (rays) rays.power = next.rays ?? 0;
    next.enter?.();
  }

  /** 場所の空と太陽を、その天気に合わせる */
  function dress({ air, sky, sun: ray, room, ...next }: typeof moods[number]) {
    const { scene, dome, sun } = rooms.get(room)!;
    const turn = Math.atan2(sky.sun[2], sky.sun[0]) - Math.atan2(air.sun[2], air.sun[0]);
    const { around, art } = skies.get(sky)!;
    scene.environment = around;
    scene.environmentIntensity = next.light;
    scene.environmentRotation.y = turn;
    const { uniforms } = dome.material;
    uniforms.art.value = art;
    uniforms.power.value = next.seen;
    uniforms.turn.value = turn;
    uniforms.haze.value = next.haze ?? 0.8;
    uniforms.disc.value = next.disc ?? 1;
    dome.visible = next.seen > 0;
    if (ray) {
      sun.color.set(ray.color);
      sun.position.copy(sun.target.position).addScaledVector(spot.set(...air.sun).normalize(), (room.shadow?.reach ?? 20) * 2);
    }
    sun.intensity = ray?.power ?? 0;
    sun.shadow.needsUpdate = true;
  }

  /** その章へ入るときに、幕をはさむか */
  const cuts = (at: number) => set.cut === true || !!(set.cut && set.cut[at]);

  function look(now: Moment, seconds: number) {
    const { ride, follow, steer, sway = 0.35 } = mood!;
    const portrait = 1 - MathUtils.smoothstep(camera.aspect, 0.8, 1.45);
    let { fov, tall, shift } = follow(now.chapter, eye, aim);
    const box = ride && !light && document.getElementById(ride.section);
    const walk = box ? box.offsetHeight - innerHeight : 0;
    const riding = box && walk > innerHeight * 0.5;
    if (riding) { fov = ride!.go(MathUtils.clamp(-box.getBoundingClientRect().top / walk, 0, 1), camera.aspect, eye, aim); tall = shift = 0; }
    const held = import.meta.env.DEV && (window as unknown as { eye?: { at: number[]; to: number[]; fov?: number } }).eye;
    if (held) { eye.fromArray(held.at); aim.fromArray(held.to); fov = held.fov ?? 40; tall = shift = 0; }
    camera.fov = riding ? fov : MathUtils.lerp(fov, Math.min(74, fov * 1.32), portrait);
    if (set.steady && portrait < 0.2 && camera.aspect < 16 / 9) camera.fov = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(fov / 2)) * 16 / 9 / camera.aspect));
    if (!held) steer?.(now, seconds, eye, aim);
    side.subVectors(aim, eye).cross(camera.up).normalize();
    aim.addScaledVector(side, tall * portrait);
    if (!riding) {
      // マウスの分のずれに、手で持っているような、ゆっくりした揺れを足す
      eye.addScaledVector(side, sway * (now.pointer[0] + 0.12 * Math.sin(now.clock * 0.37)));
      eye.y += sway * 0.45 * (now.pointer[1] + 0.16 * Math.sin(now.clock * 0.29 + 1.3));
    }
    camera.position.copy(eye);
    camera.lookAt(aim);
    camera.setViewOffset(canvas.clientWidth, canvas.clientHeight, -shift * (1 - portrait) * canvas.clientWidth / 2, 0, canvas.clientWidth, canvas.clientHeight);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  const onto = ([x, y, z]: Vector3Tuple) => { spot.set(x, y, z).project(camera); return [(spot.x + 1) / 2 * canvas.clientWidth, (1 - spot.y) / 2 * canvas.clientHeight]; };
  /** 世界の中の場所を、画面の印に渡す（広い画面の CSS だけが、translate に使う） */
  function pin(pins: Record<string, Vector3Tuple>) {
    for (const one of document.querySelectorAll<HTMLElement>('[data-pin]')) {
      const at = pins[one.dataset.pin!];
      if (at) one.style.setProperty('--pin', onto(at).map(v => `${v.toFixed(1)}px`).join(' '));
    }
  }
  /** 世界の中の板に、画面の要素をぴったり重ねる変形を渡す（広い画面の CSS だけが、transform に使う） */
  function lay(sheets: Record<string, Sheet>) {
    for (const one of document.querySelectorAll<HTMLElement>('[data-sheet]')) {
      const sheet = sheets[one.dataset.sheet!];
      if (!sheet || !one.offsetWidth) continue;
      const at = corners(sheet);
      // 目の前まで来た板と、うしろへ回った板は、薄れて消える（角が目のうしろへ回ると、形を計算できないため）
      const near = Math.min(...at.map(([x, y, z]) => -spot.set(x, y, z).applyMatrix4(camera.matrixWorldInverse).z));
      one.style.setProperty('--near', MathUtils.smoothstep(near, NEAR[0], NEAR[1]).toFixed(3));
      if (near > NEAR[0]) one.style.setProperty('--sheet', plank(one.offsetWidth, one.offsetHeight, at.map(onto)));
    }
  }

  const dressed = new Set<Room>();
  /** 壁の穴の向こうに、次の部屋を描く */
  function through(now: Moment, seconds: number) {
    const { hole: here } = place;
    if (!here || !past) return;
    const next = moods[moods.indexOf(mood!) + 1];
    const there = next && rooms.get(next.room);
    const { open, grow } = here.uniforms;
    // 向こうの部屋ができたら、穴が開く
    grow.value = calm ? 1 : grow.value + (1 - grow.value) * (1 - Math.exp(-seconds * (there ? 5 : 1.2)));
    here.lamp.intensity = 3.2 * grow.value;
    if (!there || !next.room.entry) { close(here); return; }
    open.value = calm ? 1 : open.value + (1 - open.value) * (1 - Math.exp(-seconds * 4));
    if (!past.framed(here, camera)) return;
    if (!dressed.has(next.room)) { dress(next); dressed.add(next.room); }
    for (const act of there.acts) act(now, seconds);
    if (there.hole) { close(there.hole); there.hole.uniforms.grow.value = 1; }
    composer.inputBuffer && frame.set(composer.inputBuffer.width, composer.inputBuffer.height);
    setAir(next.air);
    past.draw(here, there.scene, next.room.entry, camera, frame);
    setAir(mood!.air);
  }

  function loop(time: number) {
    raf = 0;
    if (stopped || document.hidden) return;
    raf = requestAnimationFrame(loop);
    if (!ready) return;
    try {
      const turned = scrollY !== scrolled;
      if (turned) {
        scrolled = scrollY;
        goal = still() ?? reached() ?? goal;
        if (chapter < 0 || calm) chapter = goal;
      } else goal = still() ?? goal;
      if (shown && calm && !turned && Math.abs(goal - chapter) < 0.0005) return;
      // 専用ページを読んでいる間は、うしろの景色を間引く
      if (still() !== null && aside > 0.98 && time - drawnAt < 60) return;
      const delta = last ? Math.min(100, time - last) : 16;
      last = drawnAt = time;
      if (!calm) clock += delta / 1000;
      const ease = 1 - Math.exp(-delta / 190);
      // 幕をはさむ世界では、章が変わったら、幕の裏で一気に移る（前の章の景色を引きずらない）
      const [low, high] = [Math.floor(goal), Math.floor(chapter)].sort((a, b) => a - b);
      const jumps = Array.from({ length: high - low }, (_, i) => low + i + 1).some(cuts);
      chapter = jumps || Math.abs(goal - chapter) < 0.0004 ? goal : chapter + (goal - chapter) * ease;
      pointer.forEach((at, i) => { pointer[i] = at + (aimed[i] - at) * (calm ? 1 : 1 - Math.exp(-delta / 420)); });
      const away = still() === null ? 0 : 1;
      aside = aside < 0 || calm ? away : aside + (away - aside) * ease;
      fit();
      const next = moods.filter(one => chapter >= one.from).pop() ?? moods[0];
      // まだ組み立てている場所には、入れない。できるまで、幕を閉じて待つ
      const waits = !rooms.has(next.room);
      if (waits) furnishNext(next.room).catch(error => { stop(); onFail(error); }); else if (next !== mood) change(next);
      shut = Math.max(waits ? 1 : 0, shut - delta / 500);
      const now: Moment = { clock, chapter, aspect: camera.aspect, pixel: 0, pulse: 0, aside, pointer };
      // 画面に留めた版面を、章の進み具合（4 分の 1 きざみ）で出し入れするための札
      const leg = String(Math.floor(chapter * 4) / 4);
      if (document.documentElement.dataset.leg !== leg) document.documentElement.dataset.leg = leg;
      look(now, delta / 1000);
      for (const act of place.acts) act(now, delta / 1000);
      extra?.act(now);
      through(now, delta / 1000);
      const { pins, sheets } = mood!.room;
      if (pins && !away) pin(pins);
      if (sheets && !away) lay(sheets);
      grade.aside = aside;
      const veil = set.cut && still() === null ? veiled(cuts) : { power: 0, at: 0 };
      grade.veil = Math.max(shut, veil.power);
      if (typeof set.cut === 'object') grade.mist = set.cut[veil.at] ?? '#000';
      composer.render(delta / 1000);
      if (!shown) { shown = true; onReady(); }
      slow = delta > HEAVY_MS && delta < 99 ? slow + 1 : Math.max(0, slow - 0.6);
      if (slow > 26 && quality > LOWEST) { quality *= SLOWER; slow = -30; }
    } catch (error) {
      stop();
      onFail(error);
    }
  }
  const wake = () => { last = 0; if (!raf && !stopped) raf = requestAnimationFrame(loop); };
  const again = () => { scrolled = -1; shown &&= !calm; wake(); };
  const watch = new ResizeObserver(again);
  watch.observe(canvas);
  watch.observe(document.body);
  const lost = (event: Event) => { event.preventDefault(); stop(); onFail(event); };
  canvas.addEventListener('webglcontextlost', lost);
  document.addEventListener('visibilitychange', wake);
  addEventListener('pointermove', point, { passive: true });

  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    watch.disconnect();
    canvas.removeEventListener('webglcontextlost', lost);
    document.removeEventListener('visibilitychange', wake);
    removeEventListener('pointermove', point);
    delete document.documentElement.dataset.room;
    delete document.documentElement.dataset.leg;
    maker.dispose();
    past?.dispose();
    composer.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  const maker = new PMREMGenerator(renderer);
  /** 場所を 1 つ組み立てる。空・モデル・質感まで済ませてから、入れるようにする */
  const under = new Map<Room, Promise<void>>();
  function furnishNext(room: Room) {
    if (!under.has(room)) {
      under.set(room, (async () => {
        const uses = moods.filter(one => one.room === room);
        const skyward = Promise.all([...new Set(uses.map(one => one.sky))].filter(sky => !skies.has(sky)).map(async sky => {
          const [around, art] = await Promise.all([surroundings(sky.light), skyArt(sky.seen)]);
          around.mapping = EquirectangularReflectionMapping;
          skies.set(sky, { around: maker.fromEquirectangular(around).texture, art });
          around.dispose();
        }));
        const [made] = await Promise.all([furnish(room, camera, light), skyward]);
        if (stopped) return;
        made.scene.environment = skies.get(uses[0].sky)!.around;
        await warm(renderer, made, camera);
        if (!stopped) rooms.set(room, made);
      })());
    }
    return under.get(room)!;
  }

  async function prepare() {
    chapter = Math.max(0, still() ?? reached() ?? 0);
    const first = moods.filter(one => chapter >= one.from).pop() ?? moods[0];
    await furnishNext(first.room);
    if (stopped) return;
    const { scene } = rooms.get(first.room)!;
    composer.addPass(new RenderPass(scene, camera));
    if (set.shade && !light) {
      shade = new N8AOPostPass(scene, camera, 4, 4);
      Object.assign(shade.configuration, { aoRadius: set.shade.radius, intensity: set.shade.power, distanceFalloff: 1, halfRes: true, aoSamples: 8, denoiseSamples: 4, denoiseRadius: 8, transparencyAware: false });
      shade.autoDetectTransparency = false;
      composer.addPass(shade);
    }
    if (extra) composer.addPass(extra.pass);
    if (rays && set.moods.some(one => one.rays)) composer.addPass(rays);
    composer.addPass(new EffectPass(camera, new BloomEffect({ mipmapBlur: true, intensity: set.bloom?.power ?? 0.5, luminanceThreshold: set.bloom?.edge ?? 1, luminanceSmoothing: 0.4, radius: 0.72 }), grade));
    fit();
    change(first);
    ready = true;
    wake();
    // ほかの場所は、見ている間に、近い章から 1 つずつ
    for (const { room } of [...moods].sort((a, b) => Math.abs(a.from - chapter) - Math.abs(b.from - chapter))) {
      // 裏での用意に失敗しても、いまの場所は止めない。入るときに、もう一度組み立てる
      if (!stopped) await furnishNext(room).catch(error => { under.delete(room); console.warn(error); });
    }
  }
  prepare().catch(error => { if (!stopped) { stop(); onFail(error); } });
  return { pulse: () => false, stop };
}

/** 組んだ世界を、背景（components/worlds/SceneBackdrop）に渡せる形にする */
export const staged = (set: Set3D): Staged => ({ run: (canvas, still, onFail, onReady) => runStage(canvas, set, still, onFail, onReady) });
