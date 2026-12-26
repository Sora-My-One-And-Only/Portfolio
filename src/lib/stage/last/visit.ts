import { MathUtils, Matrix4, Mesh, Quaternion, Vector3, type Vector3Tuple } from 'three';
import { soundFX } from '../../sound';
import { calm, isPointed, keepDrawing, mail, poked, tell } from '../egg';
import type { Stage } from '../room';
import { puppet, type Pose } from './giraffe';
import { curtain, nibbled } from './strands';
import { PARTING } from './year';

const [RIGHT, UP, AHEAD] = [new Vector3(), new Vector3(0, 1, 0), new Vector3()];
const EYE = new Vector3(...PARTING.at);
AHEAD.fromArray(PARTING.to).sub(EYE).normalize();
RIGHT.crossVectors(AHEAD, UP).normalize();
UP.crossVectors(RIGHT, AHEAD);
/** お礼の章のカメラから見た、奥行き・右・上（m）を、世界の中の場所にする */
const spot = (deep: number, right: number, up: number, out: Vector3) => out.copy(EYE).addScaledVector(AHEAD, deep).addScaledVector(RIGHT, right).addScaledVector(UP, up);

/** 顔を出す所の奥行き（m）と、だれも触れないと、帰るまで（秒） */
const DEEP = 2.45, STAYS = 14;
/** 葉をくわえてから、食べ終わるまで（秒）と、くわえている長さ（m） */
const MEAL = 9, STEM = 0.2;
/** 来るたびに食べるつた（strands.ts の HOOKS の番号）と、残る長さ（m） */
const FEAST = [[2, 0.38], [3, 0.34], [1, 0.50]] as const;
const ease = (k: number, seconds: number) => 1 - Math.exp(-seconds * k);
const bump = (t: number, long: number) => t < long ? Math.sin(Math.PI * t / long) : 0;

/**
 * 夕暮れの通りで、右上に垂れたつたを引くと、キリンが葉をかき分けて顔を出し、もぐもぐ食べながら、こちらを見る。
 * なでる（顔の上でマウスを動かす・押す）と、目を細めて寄ってくる。ギターの弦を鳴らしても、聴きにくる
 */
export async function visitor({ scene, camera, each }: Stage, pins: Record<string, Vector3Tuple>) {
  const frame = { tall: 1, wide: 1 };
  const place = (deep: number, inset: number, over: number, out: Vector3) => spot(deep, frame.wide * deep - inset, frame.tall * deep + over, out);
  const [{ root, reach, pose }, vines] = await Promise.all([puppet(), curtain(place)]);
  // 口にくわえた小枝。食べた分だけ、口の中へ入って、見えなくなる
  const bite = { value: 0 };
  const sprig = new Mesh(vines.sprig.shape, nibbled(vines.sprig.base, bite));
  sprig.frustumCulled = false;
  sprig.position.set(0.022, -0.150, 0.345);
  sprig.rotation.set(0.1, 0.75, 0.25);
  sprig.scale.setScalar(1.3);
  root.add(sprig);
  const all = [root, vines.loose, ...vines.all.map(({ one }) => one)];
  scene.add(...all);

  const called = poked('giraffe', 'leaves', 'snuffle');
  const now_: Pose = { jaw: 0, slide: 0, lip: 0, lids: 1, ears: 0, flick: 0, lick: 0, press: 0 };
  const yaw = Math.atan2(-AHEAD.x, -AHEAD.z);
  const [at, base, out, nose, side, top, look, gaze, hand, was] = Array.from({ length: 10 }, () => new Vector3());
  const [turn, grid] = [new Quaternion(), new Matrix4()];
  let [here, speed, tug, idle, love, meal, chew, blink, wait, last, plucks] = [0, 0, 9, 0, 0, MEAL, 0, 9, 3, -9, 0];
  let [flick, lick, snort, toy, lean, nod] = [9, 9, 9, 0, 0, 0];
  let [come, shape, met, visits] = [false, '', 0, 0];

  const invite = () => {
    come = true;
    tug = idle = 0;
    meal = 0;
    soundFX.playEgg('leaves', { pan: 0.55 });
    tell('giraffe', 'here');
  };
  const leave = () => { come = false; tell('giraffe', ''); };

  each((now, seconds) => {
    const shown = now.chapter > 4.98;
    for (const one of all) one.visible = shown;
    const taps = called(), strums = mail('giraffe').length;
    if (!shown) { if (come || here) { leave(); here = speed = 0; for (const { hang } of vines.all) hang.left.value = 9; } return; }
    frame.tall = Math.tan(camera.fov * Math.PI / 360);
    frame.wide = frame.tall * camera.aspect;
    // 画面の形が変わったら、掛け直す
    const size = `${frame.tall.toFixed(3)} ${frame.wide.toFixed(3)}`;
    if (size !== shape) { shape = size; vines.hook(yaw); }
    const [tall, wide] = [frame.tall * DEEP, frame.wide * DEEP];

    // 弦を 6 本鳴らしたら、聴きにくる。鳴っている間は、帰らない
    if (strums) idle = 0;
    plucks = come ? 0 : plucks + strums;
    if (taps || (!come && plucks >= 6)) {
      plucks = 0;
      if (!come) { invite(); if (calm) here = 1; } else {
        idle = 0;
        love = Math.min(1, love + 0.4);
        // 押すたびに、違う返事：耳をはたく・鼻を鳴らす・自分の鼻をなめる
        if (toy === 0) flick = blink = 0; else if (toy === 1) { snort = 0; soundFX.playEgg('snuffle', { pan: 0.4, vary: 0.05 }); } else lick = 0;
        toy = (toy + 1) % 3;
      }
    }
    [tug, flick, lick, snort, blink, idle, meal] = [tug, flick, lick, snort, blink, idle, meal].map(v => v + seconds);
    if (come && idle > STAYS) leave();
    const active = come || here > 0.002 || Math.abs(speed) > 0.002 || tug < 3;
    if (active) keepDrawing();

    // 葉を 2 度引っぱってから、顔を出す
    const goal = come && tug > 0.95 ? 1 : 0;
    speed += ((goal - here) * 10.5 - speed * 5.3) * Math.min(0.03, seconds);
    here = calm ? goal : here + speed * Math.min(0.03, seconds);
    root.visible = here > 0.002;

    // なでる：顔の上で動かしている間、気持ちよさがたまる
    const over = isPointed('giraffe') && here > 0.8;
    spot(DEEP - 0.25, now.pointer[0] * frame.wide * (DEEP - 0.25), now.pointer[1] * frame.tall * (DEEP - 0.25), hand);
    const rub = over ? Math.min(1, hand.distanceTo(was) / Math.max(0.004, seconds) / 0.5) : 0;
    was.copy(hand);
    if (over) idle = 0;
    love = MathUtils.clamp(love + seconds * (rub * 0.9 - 0.16), 0, 1);
    if (love > 0.92 && now.clock - met > 7) { met = now.clock; snort = 0; soundFX.playEgg('snuffle', { pan: 0.4, vary: 0.05 }); }
    lean += ((over ? 1 : 0) - lean) * ease(2.5, seconds);
    nod += ((strums ? 1 : 0) - nod) * ease(strums ? 20 : 0.6, seconds);

    // 顔の場所と向き。鼻先は画面の左、少し手前
    const inset = MathUtils.lerp(0.40, 0.70, MathUtils.smoothstep(camera.aspect, 0.6, 1.7));
    // スマホでは、題名の下のボタンに、角がかからない高さまで下げる
    const high = MathUtils.lerp(0.17, 0.34, MathUtils.smoothstep(camera.aspect, 0.48, 0.72));
    const chewing = here > 0.5 && meal < MEAL + 2 ? 1 : 0;
    chew += seconds * 6.6 * (chewing || (Math.sin(now.clock * 0.35) > 0.55 ? 1 : 0));
    const [hush, sway] = [bump(snort, 0.7), now.clock];
    spot(DEEP - 0.10 * love, wide - inset + 1.55 * (1 - here) + 0.012 * Math.sin(sway * 0.7), tall * high + 0.22 * (1 - here) + 0.010 * Math.sin(sway * 0.93 + 1) - 0.030 * hush + 0.004 * Math.cos(chew), at);
    if (here > 0.8) at.lerp(hand, 0.07 * lean);
    // 目は、ふだんはこちら（カメラ）を、マウスが動いていれば、その先を見る。弦が鳴ったら、ギターのほうを向く
    gaze.copy(camera.position).lerp(hand, over ? 0.5 : 0.25);
    if (nod > 0.05) gaze.lerp(spot(2.6, -0.9, -0.5, side), nod * 0.8);
    look.lerp(gaze, last < now.clock - 0.5 ? 1 : ease(3.2, seconds));
    last = now.clock;
    nose.copy(RIGHT).multiplyScalar(-0.93).addScaledVector(AHEAD, -0.40).addScaledVector(UP, -0.10 - 0.18 * hush).normalize();
    top.subVectors(look, at).normalize();
    nose.lerp(top, 0.16 + 0.10 * lean).normalize();
    top.copy(UP).addScaledVector(RIGHT, 0.05).addScaledVector(AHEAD, 0.16 * love);
    side.crossVectors(top, nose).normalize();
    top.crossVectors(nose, side);
    turn.setFromRotationMatrix(grid.makeBasis(side, top, nose));
    if (calm || here < 0.02) root.quaternion.copy(turn); else root.quaternion.slerp(turn, ease(4.5, seconds));
    root.position.copy(at);
    // 首は、画面の右の外の、少し高い所から伸びてくる
    out.copy(RIGHT).multiplyScalar(0.92).addScaledVector(UP, 0.30).addScaledVector(AHEAD, 0.28).normalize();
    base.copy(at).addScaledVector(RIGHT, 1.62).addScaledVector(UP, 0.40).addScaledVector(AHEAD, 0.62);
    reach(base, out);

    if (blink > 0.24 && (wait -= seconds) < 0) { blink = 0; wait = 1.8 + Math.random() * 3.6; }
    // 舌は、伸ばして、鼻先に押しつけ、なめおろしながら、しまう
    const licks = MathUtils.smoothstep(lick, 0, 0.38) * (1 - 0.30 * MathUtils.smoothstep(lick, 0.55, 1.0) - 0.70 * MathUtils.smoothstep(lick, 0.95, 1.35));
    const want: Pose = {
      jaw: 0.022 * chewing * (0.5 - 0.5 * Math.cos(chew)) + 0.048 * Math.min(1, licks * 2),
      slide: 0.013 * chewing * Math.sin(chew),
      lip: 0.010 * hush + 0.004 * chewing * Math.sin(chew + 1),
      lids: 1 - 0.58 * love - 0.12 * chewing * love,
      ears: Math.max(nod, isPointed('giraffe') ? 0.75 : 0) * (1 - love) - 0.85 * love,
      flick: 0, lick: licks, press: MathUtils.smoothstep(lick, 0.25, 0.60),
    };
    for (const key of Object.keys(want) as (keyof Pose)[]) now_[key] += (want[key] - now_[key]) * (key === 'ears' || key === 'lids' ? ease(7, seconds) : 1);
    const shut = bump(blink, 0.24);
    pose({ ...now_, lids: now_.lids * (1 - shut), flick: 0.75 * Math.sin(flick * 24) * Math.exp(-flick * 5) }, look);
    bite.value = STEM * MathUtils.smoothstep(meal, 1.2, MEAL);
    sprig.visible = meal < MEAL;
    sprig.rotation.z = 0.25 + 0.05 * Math.sin(chew) * chewing;

    // すだれ：引っぱられて、ふるえ、顔に押されて、手前へよける
    const pulled = come && tug < 0.95 ? Math.max(0, Math.sin(tug * 13.2)) ** 0.6 : 0;
    if (come && tug >= 0.95 && tug - seconds < 0.95) { vines.shed(spot(2.1, wide * 0.86 - 0.35, tall * 0.30, side), 9); const [which, left] = FEAST[visits++ % FEAST.length]; vines.all[which].hang.left.value = left; }
    const muzzle = inset - 1.55 * (1 - here) + 0.40;
    const hint = isPointed('giraffe') && !come ? 1 : 0;
    vines.swing(now.clock, calm ? Math.min(seconds, 0.05) : seconds, ({ inset: hung, deep }) => {
      const inside = MathUtils.smoothstep(muzzle - hung, -0.05, 0.22) * (here > 0.05 ? 1 : 0);
      return [0.16 * pulled + 0.02 * hint * Math.sin(now.clock * 9) - 0.06 * inside, -0.10 * pulled + inside * Math.max(0, deep - DEEP + 0.42), 0.030 * pulled + 0.010 * hint + 0.006 * inside];
    });

    if (here > 0.6) { side.set(0, -0.045, 0.10).applyMatrix4(root.matrixWorld); pins.giraffe = side.toArray(); } else pins.giraffe = spot(2.1, frame.wide * 2.1 - 0.36, frame.tall * 2.1 * 0.36, side).toArray();
  });
}
