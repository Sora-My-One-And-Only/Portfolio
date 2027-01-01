import { Group, MathUtils, Mesh, type SpotLight, type Vector3, type Vector3Tuple } from 'three';
import dealer from '../../../assets/models/rescue/dealer.pack?url';
import { soundFX } from '../../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../egg';
import type { flame } from '../flame';
import type { Stage } from '../room';
import { folk } from './folk';

/** 台のうしろの、立つ所（屋台の向きで）と、耳の先まで台に隠れる深さ（m） */
const STAND: Vector3Tuple = [0.02, -0.02, -0.86], LOW = -1.45;
/** 話しかけられてから、帰るまで（秒） */
const STAYS = 9;
/** 話している間の、カメラの寄り先。右上の記事の札に、顔が隠れない高さにする */
const CLOSE = { at: [5.86, 1.66, -7.84], to: [0.28, 3.34, 0.30] } satisfies Record<string, Vector3Tuple>;
const visit = { near: 0 };

/** 武器商人のそばへ、カメラを寄せる（world.ts の steer） */
export function approach(eye: Vector3, aim: Vector3) {
  if (!visit.near) return;
  const [ex, ey, ez] = CLOSE.at, [ax, ay, az] = CLOSE.to, k = visit.near;
  eye.set(MathUtils.lerp(eye.x, ex, k), MathUtils.lerp(eye.y, ey, k), MathUtils.lerp(eye.z, ez, k));
  aim.set(MathUtils.lerp(aim.x, ax, k), MathUtils.lerp(aim.y, ay, k), MathUtils.lerp(aim.z, az, k));
}

/** 村と一緒に読み込み、屋台と青い火ができてから取り付ける。 */
export async function loadDealer() {
  const gaze = { value: 0 };
  return { gaze, parts: await folk(dealer, 'gaze', { gaze }) };
}

/** 武器商人の兎。青い火に触れると、火が高く上がって、台のうしろから、ぬっと立ち上がる。話しかけるたびに、次のひとことを言う（字幕は RescueAnalysis） */
export function merchant({ each }: Stage, stall: Group, blue: ReturnType<typeof flame>, lamp: SpotLight, pins: Record<string, Vector3Tuple>, { gaze, parts }: Awaited<ReturnType<typeof loadDealer>>) {
  const body = new Group(), power = lamp.intensity;
  for (const { shape, skin } of parts) {
    const part = new Mesh(shape, skin);
    part.receiveShadow = true;
    part.frustumCulled = false;
    body.add(part);
  }
  body.position.set(STAND[0], LOW, STAND[2]);
  stall.add(body);
  stall.updateMatrixWorld(true);
  const at = body.getWorldPosition(body.position.clone());
  const [x, y, z] = blue.fire.position;
  pins.flame = [x, y + 0.16, z];
  pins.dealer = [at.x, 1.42, at.z];
  const [lit, hail] = [poked('flame', 'flare', 'heh'), poked('dealer')];
  let [flare, warm, rise, left, words, laugh, last] = [0, 0, 0, 0, 0, 9, 0];
  let here = false;
  const speak = () => {
    laugh = 0;
    left = STAYS;
    tell('dealer', String(++words));
    soundFX.playEgg('heh', { pan: 0.25, vary: 0.02 });
  };
  each((now, seconds) => {
    // ほかの章へ行ったら、いなくなる
    if (now.clock - last > 0.5) { [here, rise, flare, visit.near] = [false, 0, 0, 0]; tell('dealer', ''); }
    last = now.clock;
    const called = lit() + hail();
    if (called) {
      flare = 1;
      soundFX.playEgg('flare', { pan: 0.2 });
      if (!here) { here = true; left = STAYS; } else if (rise > 0.9) speak();
    }
    flare *= Math.exp(-seconds * 1.9);
    warm += ((isPointed('flame') || here ? 1 : 0) - warm) * (1 - Math.exp(-seconds * 6));
    // そばへ寄ると、火が体をかくし、外套が青白くとぶので、小さく、弱くする
    const hush = visit.near * (1 - flare);
    blue.fire.scale.setScalar((1 + 0.22 * warm + 0.95 * flare) * (1 - 0.40 * hush));
    blue.glow.intensity *= (1 + 0.35 * warm + 0.9 * flare) * (1 - 0.56 * hush);

    const before = rise;
    rise = MathUtils.clamp(rise + (here && flare < 0.72 ? seconds / 0.95 : here ? 0 : -seconds / 0.7), 0, 1);
    if (rise === 1 && before < 1) speak();
    if (rise === 1) left -= seconds;
    if (here && left < 0) { here = false; tell('dealer', ''); }
    body.visible = rise > 0;
    // 懐中電灯は、寄るほど強く当たる。弱めないと、布も木も白くとぶ
    lamp.intensity = power * MathUtils.lerp(1, 0.26, visit.near);
    if (!rise && !flare && !visit.near) return;
    // ぬっと、少し行きすぎてから落ち着く
    const up = here ? 1 - (1 - rise) ** 3 + 0.05 * Math.sin(Math.PI * rise) * rise : MathUtils.smoothstep(rise, 0, 1);
    laugh += seconds;
    const shake = Math.exp(-laugh * 2.2) * Math.abs(Math.sin(laugh * 15)) * 0.022;
    body.position.y = MathUtils.lerp(LOW, STAND[1], up) + shake + 0.006 * Math.sin(now.clock * 1.7);
    body.rotation.x = 0.07 * up + shake * 0.9;
    body.rotation.z = 0.02 * Math.sin(now.clock * 0.8);
    // 顔は、マウスを追う
    gaze.value += (MathUtils.clamp(now.pointer[0] * 0.9 - 0.25, -0.75, 0.6) - gaze.value) * (1 - Math.exp(-seconds * 4));
    const near = here && rise > 0.05 ? 1 : 0;
    visit.near = calm ? near : visit.near + (near - visit.near) * (1 - Math.exp(-seconds * (near ? 2.6 : 2.0)));
    if (!near && visit.near < 0.002) visit.near = 0;
    if (flare < 0.004) flare = 0;
    keepDrawing();
  });
}
