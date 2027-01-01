import { HalfFloatType, PerspectiveCamera, Vector3, WebGLRenderer } from 'three';
import { EffectComposer, EffectPass, RenderPass } from 'postprocessing';
import type { Moment } from '../../scene/runner';
import { breathe, setAir } from '../air';
import { framing } from '../framing';
import { GradeEffect } from '../grade';
import { SMALL } from '../leaves';
import { road } from '../road';
import { furnish, warm } from '../room';
import { bakedStreet } from './baked';
import type { StreetInput, StreetOutput } from './run';
import type { Voice } from './voice';
import { PINS } from './year';

/** スクロール位置と入力を受け取り、描いた絵に対応する印、音、字幕を返す。 */
async function prepare(canvas: OffscreenCanvas, fine: boolean) {
  let input: StreetInput;
  const sounds: StreetOutput['sounds'] = [], captions: StreetOutput['captions'] = [];
  const voice: Voice = {
    calm: false, keepDrawing() {},
    poked: name => () => name === 'reader' ? input.reader : input.giraffe,
    isPointed: name => input.hover.includes(name),
    mail: () => input.notes, tell: (name, line) => { captions.push([name, line]); },
    playEgg: (...args) => { sounds.push(args); },
  };
  breathe();
  const renderer = new WebGLRenderer({ canvas, alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  const camera = new PerspectiveCamera(40, 1, 0.08, 900);
  camera.layers.enable(SMALL);
  const look = framing(camera, true);
  const composer = new EffectComposer(renderer, { frameBufferType: HalfFloatType, multisampling: 0 });
  const grade = new GradeEffect(true);
  const street = bakedStreet(voice, fine), room = await furnish(street, camera, true, renderer, true);
  const { scene, sun, dome, acts } = room;
  dome.visible = false;
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new EffectPass(camera, grade));
  await warm(renderer, room, camera, () => false, true);
  const moods = street.moods.map(mood => ({ ...mood, follow: road(mood.shots) }));
  let width = 1, height = 1, previous = -1, chapter = -1, aside = -1;
  const pointer: [number, number] = [0, 0], spot = new Vector3();
  return {
    size(w: number, h: number, scale: number) {
      width = w; height = h;
      camera.aspect = w / h;
      composer.setSize(Math.round(scale * w), Math.round(scale * h), false);
    },
    draw(frame: StreetInput) {
      input = frame;
      const { dt, p, time, main } = frame;
      const ease = 1 - Math.exp(-dt / 0.19);
      chapter = Math.floor(p) !== Math.floor(chapter) || Math.abs(p - chapter) < 0.0004 ? p : chapter + (p - chapter) * ease;
      aside = aside < 0 ? +!main : aside + (+!main - aside) * ease;
      for (let i = 0; i < 2; i++) pointer[i] += (frame.pointer[i] - pointer[i]) * (1 - Math.exp(-dt / 0.42));
      let i = moods.length - 1;
      while (i && moods[i].from > chapter) i--;
      const mood = moods[i];
      if (i !== previous) {
        previous = i;
        setAir(mood.air);
        grade.dress(mood.grade ?? {});
        mood.enter?.(scene);
        if (mood.sun) {
          sun.color.set(mood.sun.color);
          sun.position.set(...mood.air.sun).normalize().multiplyScalar(40);
        }
        sun.intensity = mood.sun?.power ?? 0;
      }
      const now: Moment = { clock: time, chapter, aspect: camera.aspect, pixel: 0, pulse: 0, aside, pointer };
      look(mood, now, dt, width, height);
      for (const act of acts) act(now, dt);
      grade.aside = aside;
      grade.veil = frame.shade;
      composer.render(dt);
      const pins: StreetOutput['pins'] = {};
      if (main) for (const [name, at] of Object.entries(PINS)) {
        spot.fromArray(at).project(camera);
        pins[name] = [(1 + spot.x) * 0.5 * width, (1 - spot.y) * 0.5 * height];
      }
      self.postMessage({ presented: performance.now(), chapter, pins, captions, sounds });
      sounds.length = captions.length = 0;
    },
  };
}

type Message = { init: OffscreenCanvas; fine: boolean } | { size: [number, number, number] } | { input: StreetInput };
let stage: Awaited<ReturnType<typeof prepare>>;
const fail = (reason: unknown) => self.postMessage({ error: String(reason) });
self.onmessage = async ({ data }: MessageEvent<Message>) => {
  try {
    if ('init' in data) {
      data.init.addEventListener('webglcontextlost', () => fail('context lost'));
      stage = await prepare(data.init, data.fine);
      self.postMessage({ ready: true });
    } else if ('size' in data) stage.size(...data.size);
    else stage.draw(data.input);
  } catch (error) { fail(error); }
};
