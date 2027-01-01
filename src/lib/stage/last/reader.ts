import { Group, MathUtils, Vector3, type Object3D, type Vector3Tuple } from 'three';
import perch from '../../../assets/models/last/perch.pack?url';
import type { Voice } from './voice';
import { isMesh } from '../load';
import { built } from '../clad';
import type { Stage } from '../room';
import { plush, type Pose } from './plush';
import { ARRIVAL } from './year';

const [RIGHT, UP, AHEAD, EYE] = [new Vector3(), new Vector3(0, 1, 0), new Vector3(), new Vector3(...ARRIVAL.at)];
AHEAD.fromArray(ARRIVAL.to).sub(EYE).normalize();
RIGHT.crossVectors(AHEAD, UP).normalize();
UP.crossVectors(RIGHT, AHEAD);

/** ページをめくる長さ・問いを読んでから、答えを言うまで・答えのあと、字幕を消すまで（秒） */
const TURN = 0.62, ASKS = 2.7, STAYS = 7;
/** だれも触れなくても、ひとりで次のページをめくる間（秒） */
const READS = 13;
const ease = (k: number, seconds: number) => 1 - Math.exp(-seconds * k);

/**
 * 表紙の右手前。折れた防護柵に腰かけて、拾っただじゃれの本を読んでいる、うさぎの縫いぐるみ。
 * 押すと、ページをめくって、次のひとつを読み上げる：問い → 間 → 答え。言ったそばから、自分で笑う（字幕は LastEggs.tsx の Joke）。
 * soak は、街と同じ苔と雨だれを付ける。絵にした街（baked.ts）では付けず、軽い模型を使う。そのとき毛を生やすかは furry
 */
export async function reader({ scene, camera, each, light }: Stage, pins: Record<string, Vector3Tuple>, soak: ((root: Object3D) => void) | null, { calm, poked, playEgg, isPointed, keepDrawing, tell }: Voice, furry = true) {
  const [{ root, pose }, seat] = await Promise.all([plush(furry ? (light ? 6 : 10) : 0, !soak), built(perch)]);
  if (soak) soak(seat);
  else seat.traverse(one => { if (isMesh(one)) one.material.color.multiplyScalar(0.36); });
  const place = new Group().add(seat, root);
  place.traverse(one => { one.castShadow = false; });
  scene.add(place);
  const called = poked('reader', 'page', 'chuckle');
  const at = new Vector3(), now_: Pose = { nod: 0.3, turn: 0, tilt: 0, ears: [2.75, 2.75], swing: 0, page: 0, reach: 0, puff: 0, shake: 0 };
  let [shape, page, phase, since, turn, laugh, idle, twitch, wait] = ['', -1, 0, 0, 9, 9, 0, 9, 4];
  const ears = [0, 1].map(() => ({ value: 2.75, speed: 0 })), swing = { value: 0, speed: 0 };

  /** 画面の右下の、草の中。縦長の画面では、目次と、下のボタンの間に入れる */
  function sit() {
    const wide = MathUtils.smoothstep(camera.aspect, 0.6, 1.25), tall = Math.tan(camera.fov * Math.PI / 360);
    const deep = MathUtils.lerp(2.05, 1.62, wide);
    at.copy(EYE).addScaledVector(AHEAD, deep).addScaledVector(RIGHT, MathUtils.lerp(0.55, 0.44, wide) * tall * camera.aspect * deep).addScaledVector(UP, MathUtils.lerp(-0.62, -0.72, wide) * tall * deep);
    place.position.copy(at);
    const face = Math.atan2(EYE.x - at.x, EYE.z - at.z);
    root.rotation.y = face * 0.85;
    seat.rotation.y = face * 0.35 - 0.10;
  }
  const flip = () => { turn = 0; playEgg('page', { pan: 0.4, vary: 0.06 }); };
  const answer = () => { phase = 2; since = laugh = 0; tell('reader', `${page}!`); playEgg('chuckle', { pan: 0.4, vary: 0.05, wait: 0.25 }); };
  const hush = () => { phase = 0; tell('reader', ''); };

  each((now, seconds) => {
    place.visible = now.chapter < 0.8;
    const taps = called();
    if (!place.visible) { if (phase) hush(); return; }
    const size = `${camera.aspect.toFixed(3)} ${camera.fov.toFixed(1)}`;
    if (size !== shape) { shape = size; sit(); }

    [since, turn, laugh, idle, twitch] = [since, turn, laugh, idle, twitch].map(v => v + seconds);
    if (taps) {
      idle = 0;
      // 問いの途中で押されたら、待たずに答える
      if (phase === 1) answer(); else { page++; phase = 1; since = 0; flip(); tell('reader', String(page)); }
    }
    if (phase === 1 && since > ASKS) answer();
    if (phase === 2 && since > STAYS) hush();
    if (phase || laugh < 2 || turn < 1) keepDrawing();
    // 読み進めて、ひとりでめくる。音は立てない
    if (!calm && !phase && idle > READS) { idle = turn = 0; }

    const over = isPointed('reader') && !phase, still = calm ? 0 : 1;
    // 読んでいる間は、行を追って、顔が少しずつ左から右へ動く。答えを言うときは、顔を上げて、こちらを見る
    const line = (now.clock * 0.42) % 1, told = phase === 2 ? 1 : 0;
    const giggle = Math.exp(-laugh * 1.5) * still * (laugh > 0.25 ? 1 : 0);
    const want = {
      nod: told ? -0.04 - 0.16 * giggle : over ? 0.06 : phase ? 0.26 : 0.34,
      turn: told || over ? 0.05 : (0.10 - 0.20 * MathUtils.smoothstep(line, 0.05, 0.9)) * still,
      tilt: told ? 0.10 : over ? -0.09 : 0.02,
    };
    for (const key of ['nod', 'turn', 'tilt'] as const) now_[key] += (want[key] - now_[key]) * (calm ? 1 : ease(over || told ? 7 : 5, seconds));
    // 笑い：肩が小刻みに上下して、耳がはねる
    const beat = Math.sin(laugh * 27);
    now_.puff = -0.030 * giggle * (0.5 + 0.5 * beat) + 0.004 * Math.sin(now.clock * 1.6) * still;
    now_.shake = 0.045 * giggle * beat;
    now_.page = calm ? 0 : MathUtils.smootherstep(turn / TURN, 0.18, 1);
    now_.reach = calm ? 0 : MathUtils.smoothstep(turn, 0, 0.16) * (1 - MathUtils.smoothstep(turn, TURN * 0.62, TURN + 0.25));

    // 耳：ばねで揺れる。指されると、片方だけ持ち上がる。ときどき、ぴくりとする
    if (twitch > wait && still) { twitch = 0; wait = 4 + Math.random() * 6; ears[Math.random() < 0.5 ? 0 : 1].speed -= 9; }
    const nodding = (want.nod - now_.nod) * 5;
    ears.forEach((ear, i) => {
      const goal = over ? (i ? 2.35 : 0.45) : phase === 1 ? 2.45 : 2.75;
      ear.speed += ((goal - ear.value) * 150 - ear.speed * 9 - giggle * 60 * Math.max(0, beat)) * Math.min(0.02, seconds);
      ear.value = calm ? goal : MathUtils.clamp(ear.value + ear.speed * Math.min(0.02, seconds), 0.2, 2.95);
      now_.ears[i] = ear.value;
    });
    swing.speed += (-swing.value * 90 - swing.speed * 6 - nodding * 8) * Math.min(0.02, seconds);
    swing.value += swing.speed * Math.min(0.02, seconds);
    now_.swing = calm ? 0 : MathUtils.clamp(swing.value, -0.6, 0.6);
    pose(now_);
    pins.reader = [at.x, at.y + 0.165, at.z + 0.05];
  });
}
