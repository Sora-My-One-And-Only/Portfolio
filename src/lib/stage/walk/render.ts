import { compactGraphics } from '../../graphics';
import { AmbientLight, DirectionalLight, FogExp2, HemisphereLight, type Mesh, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { WALK_WORDS, type WalkWord } from '../../../content/world-words/walk';
import type { Locale } from '../../../content/interface-copy';
import { bubble } from '../../walk/bubble';
import { said, WIDE } from '../../walk/link';
import { type Trip, type Rig, rest } from '../journey';
import { ramp } from '../maths';
import { built } from '../send';
import { projectTargets, placeTargets, seenAt, type View } from '../views';
import { bay } from './bay';
import { trees } from './bush';
import { cast, type Look } from './cast';
import { eggs } from './eggs';
import type { Seat } from './haul';
import { breeze, grass, pebbles } from './heath';
import { sea, sky } from './heaven';
import { hour, now } from './hours';
import { depths, ground, land } from './land';
import { noodles } from './noodle';
import { lacquer, painted } from './props';
import { lens, pinned, plane, type Plane, stand, STOPS } from './route';
import { sets } from './sets';
import { soils } from './soil';
import { stones } from './stones';
import { woods } from './woods';

import type { Marks, Screen } from '../projector';

const HERE = '.world-walk';
export async function build(canvas: HTMLCanvasElement | OffscreenCanvas, { calm, small, gone }: Trip, remote?: Screen): Promise<Rig> {
  const root = typeof document !== 'undefined' ? document.documentElement : null;
  const lite = !!remote || compactGraphics();
  const renderer = new WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.toneMapping = NeutralToneMapping; renderer.shadowMap.enabled = !lite; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(36, 1, 0.12, 900), probe = new PerspectiveCamera(36, 1, 0.12, 900), fog = new FogExp2('#ffffff', 0.003); scene.fog = fog;
  const light = new DirectionalLight('#fff', 3), hemi = new HemisphereLight('#fff', '#fff', 1), lift = new AmbientLight('#fff', 0); light.castShadow = !lite; light.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(light.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 150 }); light.shadow.bias = -0.0006; light.shadow.normalBias = 0.035; light.shadow.radius = 2.2; scene.add(light, light.target, hemi, lift);
  await rest(); const soil = await soils(), heaven = sky(); scene.add(heaven.mesh, land(soil)); await rest(); const water = sea(depths()); scene.add(water.mesh); await rest();
  scene.add(bay(soil)); await rest(); scene.add(woods(lite ? 0.3 : small ? 0.6 : 1)); await rest();
  const rock = stones(soil); scene.add(rock.mesh); await rest(); scene.add(grass(lite ? 700 : small ? 2200 : 7000), pebbles(lite ? 40 : small ? 120 : 320)); await rest(); const wood = trees(lite ? 0.19 : small ? 0.55 : 1); scene.add(wood.wood, wood.leaves); await rest();
  const paint = lacquer(), limbs = noodles(24, paint), crew = cast(scene, limbs, paint, rock.top), stage = sets(scene, painted()), play = eggs(scene, limbs, paint, rock.top, crew, calm); scene.add(limbs.mesh); await rest();
  if (!gone()) { hour(0); await built(renderer, [[scene, camera]]); }

  const broad = remote ? { matches: false } : matchMedia(WIDE), mouse = { x: -1, y: -1, idle: 99 }, focus = new Vector3(), v = new Vector3(); let [wide, high, planes, aim, chat, lines]: [number, number, Plane[], HTMLElement | null, number, number] = [2, 2, [], null, -1, 0];
  const move = ({ clientX, clientY, pointerType }: PointerEvent) => { if (pointerType === 'mouse') { mouse.x = clientX; mouse.y = clientY; mouse.idle = 0; } }, over = (event: Event) => { const one = (event.target as Element).closest?.<HTMLElement>(`${HERE} :is(a, button, [role='tab'])`); aim = one && !one.dataset.spot ? one : null; }, out = () => { mouse.idle = 99; aim = null; };
  if (root) {   addEventListener('pointermove', move, { passive: true }); addEventListener('pointerover', over, { passive: true }); addEventListener('focusin', over); addEventListener('focusout', out); root.addEventListener('pointerleave', out); }
  /** 場面が付けた、変形や濃さを、ぜんぶ外す */
  const undo = () => document.querySelectorAll<HTMLElement>(`${HERE} :is([data-frame], [data-seat])`).forEach(one => { one.style.transform = one.style.opacity = one.style.visibility = ''; one.removeAttribute('data-away'); });
  /** 版面を、道の上に立てる・ふつうの並びに戻す。章の高さが変わるので、いま見ている章を、同じ所に置き直す */
  function walkable(on: boolean) {
    if (!root || root.hasAttribute('data-strolling') === on) return;
    const chapter = [...document.querySelectorAll<HTMLElement>(`${HERE} .wk-stop`)].reverse().find(one => one.getBoundingClientRect().top < innerHeight * 0.5); root.toggleAttribute('data-strolling', on); if (!on) undo();
    if (chapter && chapter.id !== 'top') scrollTo({ top: chapter.offsetTop, behavior: 'instant' });
  }
  const settle = () => { probe.fov = lens(probe.aspect); probe.updateProjectionMatrix(); planes = STOPS.map((_, i) => { stand(probe, i, ground); return plane(probe, wide, high); }); };

  /** 版面の中の部品の場所。変形に左右されないよう、置かれた場所を足していく */
  function seats(frames: HTMLElement[]) {
    const found = new Map<string, Seat>();
    for (const frame of frames) for (const one of frame.querySelectorAll<HTMLElement>('[data-seat]')) { let [x, y, up]: [number, number, HTMLElement | null] = [0, 0, one]; while (up && up !== frame) { x += up.offsetLeft; y += up.offsetTop; up = up.offsetParent as HTMLElement | null; } found.set(one.dataset.seat!, { stop: +frame.dataset.frame!, x, y, w: one.offsetWidth, h: one.offsetHeight, one }); }
    return found;
  }
  /** 近くの友だちの声。マウスが近いほど、はっきり聞こえる */
  function chatter(look: Look): NonNullable<Marks['chat']> {
    const language = (remote?.layout.locale ?? root?.lang ?? 'ja').slice(0, 2) as Locale;
    const view: View = { x: 0, y: 0, w: wide, h: high, on: true }, line = said(), stop = Math.round(look.p); let [best, near] = [-1, 0];
    if (line) { const { x, y } = seenAt(play.voice, camera, view); chat = -1; return { text: WALK_WORDS[language]?.[line.word as WalkWord] ?? '', x, y: Math.max(110, y), opacity: '1', egg: line.egg }; }
    if (look.main && mouse.idle < 4 && Math.abs(look.p - stop) < 0.1) crew.pals.forEach((pal, i) => { const { x, y } = seenAt(pal.eyes, camera, view), k = 1 - Math.hypot(x - mouse.x, y - mouse.y) / 210; if (k > near && x > 0 && x < wide) { best = i; near = k; } });
    if (best < 0) { chat = -1; return { opacity: '0' }; }
    if (chat !== best) { chat = best; lines++; }
    const words = WALK_WORDS[language]?.chat[stop] ?? [];
    const { x, y } = seenAt(v.copy(crew.pals[best].crown).add(focus.set(0, 0.42, 0)), camera, view), k = ramp(0, 0.62, near); return { text: words[lines % words.length] ?? '', x, y: Math.max(100, y), size: ` scale(${(0.62 + k * 0.38).toFixed(3)})`, opacity: (k * 0.98).toFixed(2) };
  }
  return {
    sized(w, h, scale) { [wide, high] = [w, h]; renderer.setSize(Math.round(w * scale), Math.round(h * scale), false); camera.aspect = probe.aspect = w / h; camera.fov = lens(w / h); camera.updateProjectionMatrix(); settle(); },
    draw({ p, dt, time, veil, main }) {
      if (remote?.layout.wind) {
        const [x, y] = remote.layout.wind;
        if (x !== mouse.x || y !== mouse.y) Object.assign(mouse, { x, y, idle: x < -900 ? 99 : 0 });
      }
      mouse.idle += dt; const strolling = main && broad.matches && !calm; walkable(broad.matches && !calm); stand(camera, p, ground, 0, 0); hour(p); breeze.value = time;
      fog.color.copy(now.fog); fog.density = now.thick; light.color.copy(now.light); light.intensity = now.power; hemi.color.copy(now.sky); hemi.groundColor.copy(now.floor); hemi.intensity = now.fill;
      focus.set(0, 0, -1).applyQuaternion(camera.quaternion).setY(0).normalize().multiplyScalar(11).add(camera.position); focus.y = ground(focus.x, focus.z) + 1; light.target.position.copy(focus); light.position.copy(focus).addScaledVector(now.sun, 70); light.target.updateMatrixWorld(); heaven.tick(now, time); water.tick(now, time);
      const frames = strolling ? [...document.querySelectorAll<HTMLElement>(`${HERE} [data-frame]`)] : [], places = seats(frames), box = aim?.isConnected && mouse.idle < 30 ? aim.getBoundingClientRect() : null;
      const look: Look = { camera, p, dt, time, calm, main, strolling, broad: broad.matches, planes, seats: places, aim: remote ? remote.layout.aim ?? null : box && box.width ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null, mouse: mouse.idle < 5 ? mouse : null, wide, high };
      play.clock(dt, p, main); stage.tick(dt, time, calm, p, strolling ? planes : null, places, play.gust); crew.tick(look, stage, wants => play.change(wants, look)); play.tick(dt, look);
      for (const frame of frames) { const i = +frame.dataset.frame!, far = v.copy(camera.position).sub(planes[i].origin).dot(planes[i].face), k = (p > i ? ramp(1.6, 4.6, far) * (1 - ramp(0.34, 0.46, p - i)) : ramp(0.70, 0.46, i - p)) * (1 - veil); frame.style.transform = Math.abs(p - i) < 0.0004 ? 'none' : pinned(planes[i], camera, wide, high); frame.style.opacity = k.toFixed(3); frame.toggleAttribute('data-away', Math.abs(p - i) > 0.12); }
      const targets = projectTargets([{ spots: main ? Object.fromEntries(Object.entries(play.spot).map(([egg, one]) => [egg, Math.abs(p - { radio: 0, horn: 1, balloon: 3, flare: 5 }[egg]!) < 0.2 ? one : null])) : {}, camera, view: { x: 0, y: 0, w: wide, h: high, on: true } }], wide, high);
      const voice = chatter(look);
      const opacity = veil ? (1 - veil).toFixed(3) : '';
      if (remote) Object.assign(remote.marks, { opacity, chat: voice, targets });
      else {
        (canvas as HTMLCanvasElement).style.opacity = opacity;
        placeTargets(HERE, targets);
        bubble(voice);
      }
      renderer.render(scene, camera);
    },
    drop() {
      if (root) { root.removeAttribute('data-strolling'); undo(); } play.stop(); removeEventListener('pointermove', move); removeEventListener('pointerover', over); removeEventListener('focusin', over); removeEventListener('focusout', out); root?.removeEventListener('pointerleave', out);
      scene.traverse(one => { (one as Mesh).geometry?.dispose(); }); soil.drop(); renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
