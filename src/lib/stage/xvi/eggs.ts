import { AdditiveBlending, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, type PerspectiveCamera, Vector3 } from 'three';
import { onTouch, say, type Egg } from '../../xvi/deck';
import { emblem } from '../emblem';
import type { Spots } from '../marks';
import { ramp } from '../maths';
import { reel } from '../reel';
import type { Dress } from '../skins';
import type { Wear } from '../weave';
import { cliff, LEDGE } from './cliff';
import { SPIKES } from './crystal';
import { calmHero, hero } from './hero';
import { light } from './light';
import { owl } from './owl';
import { wolf } from './wolf';

interface Tick { p: number; dt: number; time: number; calm: boolean; slim: boolean; camera: PerspectiveCamera }
/** ふくろうがとまる、右はしの柱の先 */
const PERCH = (() => { const { x, z, high, lean } = SPIKES[3]; return new Vector3(x + Math.sin(lean) * (high + 1.5), -1.5 + Math.cos(lean) * (high + 1.5) - 0.42, z); })();

/** 場面に隠れた彩蛋と、崖の上の 1 羽と 1 匹。どれも、指すと少しだけ動き、押すと何かが起きる。wear は服の生地、stone は崖の石 */
export async function eggs(rest: () => Promise<void>, wear: Wear, stone: Dress, small: boolean) {
  const me = await hero(rest, wear, small), dog = await wolf(rest, wear, small), bird = await owl(rest, small), rock = await cliff(rest, stone, small), all = new Group(), ledge = new Group(), spots: Spots = { rabbit: null, star: null, owl: null, dog: null };
  me.all.position.copy(LEDGE); me.all.scale.setScalar(1.04); me.all.rotation.y = -0.20; dog.all.position.set(LEDGE.x + 1.24, LEDGE.y, LEDGE.z + 0.18); dog.all.rotation.y = 0.12;
  bird.all.position.copy(PERCH); bird.all.scale.setScalar(1.7);
  // ふくろうの目から映る、標志のうさぎ
  const ghost = { on: { value: 0 }, map: { value: emblem() }, wave: { value: 0 } };
  const image = new Mesh(new PlaneGeometry(2.3, 2.3), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { ...light, ...ghost }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D map; uniform float on, wave; varying vec2 vUv; void main() { vec2 q = vUv - vec2(0.5, 0.28); float a = wave * smoothstep(0.0, 0.6, q.y); q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q + vec2(0.5, 0.28); float m = texture2D(map, q).a, up = smoothstep(vUv.y - 0.06, vUv.y + 0.02, on * 1.1); gl_FragColor = vec4(vec3(0.34, 0.74, 1.0) * m * up * (0.75 + 0.25 * vUv.y), 1.0); }' }));
  const ray = new Mesh(new PlaneGeometry(1, 1).translate(0, 0.5, 0), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: ghost, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; vec3 p = position; p.x *= mix(0.16, 2.2, uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }', fragmentShader: 'uniform float on; varying vec2 vUv; void main() { float x = abs(vUv.x - 0.5) * 2.0; gl_FragColor = vec4(vec3(0.30, 0.66, 1.0) * on * 0.17 * smoothstep(1.0, 0.75, x) * (1.0 - vUv.y * 0.75), 1.0); }' }));
  // 映像は、ふくろうの左上に、カメラへ向けて出す
  const face = PERCH.clone().add(new Vector3(0.05, 1.05, 0.34)), spot = PERCH.clone().add(new Vector3(-2.5, 2.25, 0.5)); image.position.copy(spot); ray.position.copy(face); ray.scale.y = spot.distanceTo(face); ray.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), spot.clone().sub(face).normalize());
  ledge.add(me.all, dog.all, rock.all); all.add(ledge, bird.all, image, ray);
  // 崖の上は、海に映らない（崖に隠れる）ので、映りこみを描くカメラには見せない
  ledge.traverse(one => { one.layers.disable(0); one.layers.enable(2); });

  const tapes: Record<Egg, ReturnType<typeof reel>> = { rabbit: reel(6.2, 2), star: reel(6.4, 3), owl: reel(6.4, 2.6), dog: reel(5.4, 2.2) }, glance: Record<Egg, number> = { rabbit: 0, star: 0, owl: 0, dog: 0 }, pose = calmHero(), starAt = new Vector3(), chest = new Vector3();
  const stop = onTouch((egg, event) => { if (event === 'look') glance[egg] = 1; else if (Object.values(tapes).every(tape => !tape.on)) tapes[egg].start(); });
  let told: Egg | null = null;
  return {
    /** 崖ごと動かせるように、崖と、その上のものをまとめた組 */
    all, ledge, spots,
    tick({ p, dt, time, calm, slim, camera }: Tick) {
      // 縦長の画面では、結晶をずっと遠くから見るので、崖ごと、カメラの手前へ寄せる
      if (slim) ledge.position.set(-5.3, 0.9, 69); else ledge.position.set(0, 0, 0);
      const near = p < 1.02 || p > 4.1, sky = p > 2.6 && p < 4.9;
      ledge.visible = near; bird.all.visible = sky;
      const t = { rabbit: tapes.rabbit.go(dt, calm), star: tapes.star.go(dt, calm), owl: tapes.owl.go(dt, calm), dog: tapes.dog.go(dt, calm) };
      for (const egg of Object.keys(glance) as Egg[]) glance[egg] = Math.max(0, glance[egg] - dt * 0.9);
      const span = (at: number, a: number, b: number, c: number, d: number) => (at < 0 ? 0 : ramp(a, b, at) * (1 - ramp(c, d, at)));
      // うさぎ：手を上げると、火がつき、耳まで燃え上がる。消えたあと、熱そうに手を振る
      Object.assign(pose, calmHero()); const shake = span(t.rabbit, 4.5, 4.7, 5.6, 5.9);
      pose.raise = span(t.rabbit, 0.1, 0.7, 3.9, 4.4) + shake * (0.42 + 0.10 * Math.sin(time * 34)); pose.prime = span(t.rabbit, 0.8, 1.5, 3.7, 4.3); pose.look = 0.22 * Math.sin(time * 0.21) * Math.sin(time * 0.083) + 1.05 * glance.rabbit;
      // 赤い星：うさぎが頭を垂れると、星から月へ、細い光が渡っていく
      const wish = span(t.star, 0.3, 2.6, 5, 6.3); pose.bow = span(t.star, 0, 0.7, 5, 6); light.wish.value = Math.max(wish, glance.star * 0.22);
      // 犬：振り向いてしっぽを振る。うさぎは、とことこ寄っていって、背中に手を回し、もたれる
      const pat = span(t.dog, 0.9, 1.4, 3.9, 4.5), glad = span(t.dog, 0, 0.35, 4.6, 5.2); pose.bend = pat; pose.look -= pat * 0.45; me.all.position.set(LEDGE.x + 0.50 * pat, LEDGE.y + 0.07 * Math.abs(Math.sin(pat * Math.PI * 2)), LEDGE.z);
      if (near) { me.pose(pose, time); dog.pose({ up: glad, wag: Math.max(glad, glance.dog * 0.6), tilt: 0.5 * pat * Math.sin(time * 2.2) + 0.25 * glance.dog, look: 0.62 + 0.42 * Math.sin(time * 0.17) * Math.sin(time * 0.31) + 0.62 * glad }, time); } else light.torchOn.value = 0;
      // ふくろう：目が光って、遠くの声が、姿ごと届く
      const call = span(t.owl, 0.4, 1.3, 5.2, 6), here = Math.max(call, glance.owl * 0.35); bird.eyes.value = here; bird.head.rotation.set(0, 0.34 * Math.sin(time * 0.23) * (1 - call) - 0.55 * call, 0.42 * glance.owl * (1 - call)); ghost.on.value = call; ghost.wave.value = 0.22 * Math.sin(time * 7) * span(t.owl, 2, 2.4, 3.8, 4.2); image.visible = ray.visible = sky && call > 0.001;
      if (sky) { bird.all.rotation.y = Math.atan2(camera.position.x - PERCH.x, camera.position.z - PERCH.z); image.quaternion.copy(camera.quaternion); image.position.copy(spot); image.position.y += 0.05 * Math.sin(time * 1.7); }
      const now = (Object.keys(t) as Egg[]).find(egg => t[egg] > ({ rabbit: 4.5, star: 1.6, owl: 1.5, dog: 1.5 })[egg]) ?? null;
      if (now !== told) { told = now; say(now && { egg: now, word: p > 4.5 ? 'dawn' : 'night' }); }
      const here_ = p < 0.3 || p > 4.75;
      spots.rabbit = here_ ? { at: chest.copy(LEDGE).add(ledge.position).setY(LEDGE.y + ledge.position.y + 1.05), r: 0.62 } : null; spots.dog = here_ ? { at: dog.all.position.clone().add(ledge.position).setY(LEDGE.y + ledge.position.y + 0.55), r: 0.50 } : null;
      spots.star = p < 0.3 ? { at: starAt.copy(light.starAt.value).multiplyScalar(300).add(camera.position), r: 8 } : null; spots.owl = Math.abs(p - 4) < 0.2 && !slim ? { at: PERCH.clone().setY(PERCH.y + 0.8), r: 0.85 } : null;
    },
    stop() { stop(); say(null); ghost.map.value.dispose(); [me, dog, bird, rock].forEach(one => one.drop()); },
  };
}
