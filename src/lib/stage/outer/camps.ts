import { Group, MathUtils, Vector3, type Object3D, type Vector3Tuple } from 'three';
import hearth from '../../../assets/models/outer/hearth.pack?url';
import isle from '../../../assets/models/outer/isle.pack?url';
import { soundFX } from '../../sound';
import { flame } from '../flame';
import { isMesh, model } from '../load';
import { calm, isPointed, poked } from '../egg';
import { CREW, traveller, type Member, type Traveller } from './crew';
import { basked, glow, type Glow } from './hearth';
import { front, type Planet } from './planet';
import { ashore, pass, type Course, type Seat } from './voyage';

const { clamp, damp, lerp, smoothstep } = MathUtils;
/** 曲の速さ（1 秒に、付点 4 分音符いくつ分か）。scripts/make-outer-band.py の EIGHTH と同じ */
const BEAT = 56 / 60;

/** 宙に浮いた岩の上の旅人。at などは voyage.ts の Seat と同じ。tint は、近くの星に合わせた岩の色 */
interface Post { seat: Seat; chapter: number; tint: Vector3Tuple }
const POSTS: Partial<Record<Member, Post>> = {
  drums: { chapter: 2, seat: { at: [0.82, 0.57, 0.17], slim: [0.62, 0.70, 0.12], when: 2 }, tint: [1.55, 0.74, 0.46] },
  banjo: { chapter: 3, seat: { at: [0.86, -0.72, 0.17], slim: [0.68, 0.40, 0.11], when: 3 }, tint: [0.72, 0.62, 1.05] },
  flute: { chapter: 4, seat: { at: [0.36, 0.64, 0.16], slim: [-0.60, 0.70, 0.11], when: 4.05 }, tint: [0.98, 0.86, 1.30] },
  harmonica: { chapter: 4, seat: { at: [0.28, -0.70, 0.16], slim: [0.62, -0.15, 0.11], when: 4.05 }, tint: [1.45, 0.86, 0.66] },
};
/** 岩の大きさ（真ん中から端まで）と、縮める割合。大きな星の手前に来るよう、小さくして近くに置く */
const [ROCK, MINI] = [2.0, 0.36];
/** お礼の章で、同じ火を囲むときの場所：右・奥・向き */
const CIRCLE: Record<Member, Vector3Tuple> = {
  whistle: [-2.75, 0.75, 1.05], drums: [-1.95, -0.95, 0.55], banjo: [0.0, -1.75, 0.0], flute: [1.85, -1.05, -0.45], harmonica: [2.70, 0.65, -1.0], piano: [4.35, -0.75, -1.45],
};

/** 岩と、石で囲んだ火。over は、爆発の光の幕より手前に描くか */
function pitch(rock: Object3D, ring: Object3D, fire: Glow, size: [number, number], sparks: number, over: boolean) {
  const [ground, circle] = [rock.clone(true), ring.clone(true)];
  for (const [part, key] of [[ground, 'isle'], [circle, 'ring']] as const) part.traverse(one => {
    if (!isMesh(one)) return;
    one.material = basked(one.material, fire, key);
    if (over) { one.material.transparent = true; one.renderOrder = 31; }
  });
  const { fire: tongue } = flame({ at: [0, 0.05, 0], size, core: '#ffdf94', edge: '#ff6a1a', sparks });
  tongue.traverse(one => { one.renderOrder = over ? 33 : 11; });
  return { ground, circle, tongue, whole: new Group().add(ground, circle, tongue) };
}

type Player = Traveller & { who: Member; awake: boolean; wake: number; lift: number; off: number };

/** 眠っている間は、うつむいて、ゆっくり息をする。指されると、耳と顔が上がる。弾いている間は、曲に合わせて揺れる（moves は、揺れの大きさ） */
function pose({ who, body, pose: head, hands, wake, lift, off }: Player, clock: number, beat: number, moves: number) {
  head.x = lerp(0.34 + 0.03 * Math.sin(clock * 1.1 + off), -0.06, Math.max(wake, lift * 0.85)) + moves * 0.05 * Math.sin(beat * Math.PI * 2 + 0.6);
  head.y = moves * 0.11 * Math.sin(beat * Math.PI + off * 0.2);
  head.z = lerp(-0.28, 0, wake) + 0.42 * lift * (1 - wake * 0.6) + moves * 0.13 * Math.sin(beat * Math.PI * 2 - 0.5);
  body.rotation.z = moves * 0.035 * Math.sin(beat * Math.PI + off * 0.2);
  const part = (beat * 3) % 6;
  if (who === 'drums') hands.set(lerp(-0.24, -0.27 * (1 - raised(part, [0, 3])), moves), moves * 0.17 * raised(part, [1, 2, 4, 5]), 0, 0);
}

/** 太鼓の手：打つ所（8 分音符の何番目か）から離れるほど、手が上がる */
const raised = (at: number, hits: number[]) => Math.min(1, ...hits.map(hit => Math.min(Math.abs(at - hit), 6 - Math.abs(at - hit)) / 0.9)) ** 0.7;

/**
 * 旅人たちの居場所と、合奏。眠っている旅人を押すと、火がともって弾き始め、もう一度押すとやめる。
 * 弾いている間は、ほかの章へ行っても、遠くで鳴り続ける。最後の章では、起こした旅人が、みんな同じ火を囲む
 */
export async function camps(wood: Planet & { camp: Vector3 }, pins: Record<string, Vector3Tuple>, light: boolean) {
  const [rock, ring] = await Promise.all([model(isle), model(hearth)]);
  ring.scale.setScalar(0.5);
  const whole = new Group(), space = new Vector3(), aim = new Vector3();
  // ほかの星と、この下の岩ができてから読む
  const soon = new Promise<void>(done => { setTimeout(done, 400); });
  const people = CREW.map((who, i) => ({
    who, ...traveller(who, soon), hit: poked(who), awake: false, wake: 0, lift: 0, off: i * 1.7,
    seat: undefined as Object3D | undefined,
  }));
  const find = (who: Member) => people.find(one => one.who === who)!;

  const posts = (Object.entries(POSTS) as [Member, Post][]).map(([who, { seat, chapter, tint }], i) => {
    const one = find(who), left = i % 2 ? 1 : -1;
    const { ground, circle, tongue, whole: place } = pitch(rock, ring, one.fire, [0.34, 0.80], light ? 4 : 8, false);
    ground.traverse(part => { if (isMesh(part)) part.material.color.setRGB(...tint); });
    ground.rotation.y = i * 1.9;
    circle.position.set(1.15 * left, 0.02, 0.42);
    circle.rotation.y = 3.3 + i;
    tongue.position.set(1.15 * left, 0.06, 0.42);
    const chair = new Group();
    chair.position.set(-0.42 * left, 0, -0.06);
    chair.rotation.y = 0.30 * left;
    place.add(chair);
    place.scale.setScalar(MINI);
    whole.add(place);
    return { one, seat, chapter, place, chair, tongue, spin: i * 2.1 };
  });

  // 口笛の旅人だけは、森の星の、たき火のそばにいる
  const shore = front(new Group(), wood.camp, ashore()), [log, blaze] = [new Group(), new Group()];
  shore.add(log, blaze);
  wood.body.add(shore);

  // お礼の章の、大きな岩
  const last = glow(6.5), round = pitch(rock, ring, last, [0.52, 1.25], light ? 10 : 22, true);
  round.ground.scale.set(2.45, 1.5, 2.2);
  round.ground.traverse(part => { if (isMesh(part)) part.material.color.setRGB(0.62, 0.66, 0.84); });
  round.circle.scale.multiplyScalar(1.7);
  round.circle.rotation.y = 0.2;
  round.whole.visible = false;
  whole.add(round.whole);
  const together = poked('gather');
  let [flare, quiet] = [0, false];

  /** 人形を、その場所へ移す。はじめの席には、いま座らせておく（空気の値と、質感の組み立ては、いま場面にある物にだけ行き渡るため） */
  const sit = (one: Traveller & { seat?: Object3D }, seat: Object3D) => { if (one.seat !== seat) { seat.add(one.body); one.seat = seat; } };
  for (const { one, chair } of posts) sit(one, chair);
  sit(find('whistle'), log);

  return {
    whole, find,
    /** 森の星の、たき火の場所 */
    blaze,
    /** up は、森の星から飛び立った割合。moon は、ピアノのうさぎがいる月 */
    act(now: Course, clock: number, seconds: number, up: number, moon: { chair: Object3D; when: number }) {
      const { trip, chapter, tan, narrow } = now, late = chapter > 4.62;
      const beat = (soundFX.bandTime ?? clock) * BEAT;
      if (together()) { quiet = !quiet; flare = 1; }
      flare = damp(flare, 0, 1.6, seconds);
      if (!late) quiet = false;

      // 狭い画面の記録の章は、札で埋まっている。空いているのは、見出しの下の、記事の一覧へ行くボタンの右だけなので、そこへ合わせる
      const link = narrow > 0.5 && Math.floor(chapter + 0.02) === 3 && document.querySelector('.ow-analysis header button')?.getBoundingClientRect();
      if (link) POSTS.banjo!.seat.slim[1] = 0.94 - (link.top + link.bottom) / innerHeight;

      for (const { one, seat, chapter: home, place, chair, tongue, spin } of posts) {
        const near = pass(seat, ROCK * MINI, now, place.position);
        place.visible = near > 0.05 && near < 9 && !late;
        place.position.y += 0.10 * MINI * Math.sin(clock * 0.6 + spin);
        place.rotation.set(0.10, 0.10 * Math.sin(clock * 0.23 + spin), 0.035 * Math.sin(clock * 0.41 + spin));
        if (!late) sit(one, chair);
        tongue.scale.setScalar(Math.max(one.wake, 1e-3));
        tongue.visible = one.wake > 0.02;
        one.fire.at.value.copy(tongue.position).setY(0.6).multiplyScalar(MINI).applyEuler(place.rotation).add(place.position);
        const pin = pins[one.who] ??= [0, 0, 0];
        if (Math.floor(chapter + 0.02) === home) space.copy(chair.position).setY(0.95).multiplyScalar(MINI).applyEuler(place.rotation).add(place.position).toArray(pin);
      }

      // 表紙では火の右に座り、飛び立つ間に、火のうしろを回って左へ移りながら、見失わない大きさになる（右のままだと、画面の外へ切れる）
      const whistler = find('whistle'), grown = lerp(0.60, 1.12, up), arc = Math.PI * up, away = lerp(1.16, 1.70, up);
      log.position.set(away * Math.cos(arc), lerp(0.02, -0.14, up), -0.12 - 0.9 * Math.sin(arc));
      log.rotation.set(0, lerp(-0.80, 0.80, up), lerp(0, 0.10, up));
      log.scale.setScalar(grown);
      blaze.position.set(0, 0.6, 0);
      if (!late) { sit(whistler, log); sit(find('piano'), moon.chair); blaze.getWorldPosition(whistler.fire.at.value); }
      if (trip < 2) log.getWorldPosition(space).add(aim.set(0, 0.95 * grown, 0)).toArray(pins.whistle ??= [0, 0, 0]);

      round.whole.visible = late;
      if (late) {
        const unit = Math.min(0.0505, 0.079 * now.aspect), far = 1 / (tan * unit * 2), rise = smoothstep(chapter, 4.70, 4.96);
        round.whole.position.set(0, (lerp(-0.74, -0.62, narrow) - 0.55 * (1 - rise)) * tan * far, -far);
        round.whole.rotation.set(0.20, 0.03 * Math.sin(clock * 0.2), 0);
        round.whole.updateMatrixWorld();
        const awake = people.filter(one => one.awake).length;
        round.tongue.scale.setScalar(1 + 0.45 * flare + 0.05 * awake);
        last.power.value = (0.55 + 0.10 * awake + 0.6 * flare) * (0.93 + 0.05 * Math.sin(clock * 7.3) + 0.04 * Math.sin(clock * 11.9));
        last.at.value.set(0, 0.9, 0.1).applyMatrix4(round.whole.matrixWorld);
        last.at.value.toArray(pins.gather ??= [0, 0, 0]);
        for (const one of people) {
          one.body.visible = one.awake;
          sit(one, round.whole);
          const [x, z, turn] = CIRCLE[one.who];
          one.body.position.set(x, 0.02, z);
          one.body.rotation.y = turn;
          one.body.scale.setScalar(one.who === 'piano' ? 0.92 : 1);
          one.fire.at.value.copy(last.at.value);
          one.fire.reach.value = last.reach.value;
        }
      } else for (const one of people) if (one.seat) { one.body.visible = true; one.body.position.set(0, 0, 0); one.body.rotation.y = 0; one.body.scale.setScalar(1); one.fire.reach.value = one.who === 'whistle' ? 3.4 : 3.4 * MINI; }

      // 楽器の大きさは、全員そろったときに合わせてあるので、少ない間は少し上げる
      const solo = lerp(1.9, 1, clamp((people.filter(one => one.awake).length - 1) / 4, 0, 1) ** 0.7);
      for (const one of people) {
        if (one.hit() % 2) one.awake = !one.awake;
        one.doll.renderOrder = late ? 32 : 10;
        const over = isPointed(one.who);
        if (over) soundFX.prepareBand(one.who);
        const plays = one.awake && !(late && quiet);
        one.wake = damp(one.wake, one.awake ? 1 : 0, 3.2, seconds);
        one.lift = damp(one.lift, over ? 1 : 0, 7, seconds);
        const { wake, off, who } = one;
        pose(one, clock, beat, plays && !calm ? wake : 0);
        if (!late && who !== 'whistle') one.fire.power.value = wake * 1.05 * (0.93 + 0.05 * Math.sin(clock * 7.3 + off) + 0.04 * Math.sin(clock * 11.9 + off));
        else if (late) one.fire.power.value = last.power.value;
        else one.fire.power.value = 0.35 + 0.2 * wake;

        const home = who === 'whistle' ? (trip < 1 ? trip : trip - 1) : who === 'piano' ? trip - moon.when : trip - POSTS[who]!.seat.when;
        const near = late ? 1 : 1 - smoothstep(Math.abs(home), 0.35, 0.95);
        const x = pins[who] && near > 0.1 ? pins[who][0] / Math.max(1, -pins[who][2]) / tan / now.aspect : 0;
        soundFX.mixBand(who, plays ? lerp(0.42, 1, near) * solo : 0, clamp(late ? CIRCLE[who][0] * 0.12 : x * 0.55 * near, -0.7, 0.7) * (1 - narrow * 0.5));
      }
    },
  };
}
