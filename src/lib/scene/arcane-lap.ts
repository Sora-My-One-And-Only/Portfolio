import { GOLD, TAU, brush, ramp } from './arcane-brush';
import { soundFX } from '../sound';
import { struck, type Doodler } from './arcane-doodle';
import { POSES, between, gallop, hare, type Pose } from './arcane-hare';
import { encore, flooded } from './arcane-paper';
import { RING } from './arcane-sheet';

/**
 * お礼の、書き終えた大きな輪の上で、眠っているうさぎ。起こすと、輪をひと回りして、呪文をはじめから唱え直す：
 * 走り出すと、放たれた色が線の中へ引いていき、もとの所へ戻って跳びはねると、もう一度、呪文が放たれる。それを見届けて、また眠る
 */
const { sin, cos, PI, min, max, floor, exp } = Math;
/** 眠っている所。輪の真上から、時計回りに（ラジアン）。styles/world-arcane-eggs.css の .ac-egg-lap の場所とそろえる */
const BED = -35 * PI / 180;
/** 足もとの輪（呪文の帯の外側の線）と、画布の真ん中の、輪の直径に対する遠さ */
const FLOOR = 0.5 * (RING.outer + 0.006) / RING.rim, MIDDLE = 0.486;
/** 目を覚ます・走る・跳びはねる・座って見届ける・また眠る（秒） */
const WAKE = 0.85, RUN = 6, CHEER = 0.6, WATCH = 2.6, DOZE = 1.3;
/** 放たれた色が、真ん中の絵のうしろから見え始める所（放ってから 0.9 秒ほど）。呪文の音は、ここに合わせる */
const SHOWS = 0.275;
/** 1 秒に何回跳ぶか */
const STRIDE = 3.5;
/** 4 つの星の印を通るたびの、鈴の高さ（レ・ファ♯・ラ・レ） */
const NOTES = [1, 2 ** (4 / 12), 2 ** (7 / 12), 2];
/** うしろに敷く、紙の色の縁 */
const EDGE = '#fbf5e6';

/** 走った割合。はじめと終わりは、ゆっくり */
const pace = (t: number) => { const a = 0.09, v = 1 / (1 - a); return t < a ? v * t * t / (2 * a) : t > 1 - a ? 1 - v * (1 - t) ** 2 / (2 * a) : v * (t - a / 2); };

export const lap: Doodler = calm => {
  let since = -1, near = 0, spread = 0;
  /** 時計を進めながら、動きに合わせて鳴らす */
  const tick = (dt: number) => {
    const was = since, on = (at: number) => struck(was, was + dt, at), seal = (time: number) => floor((BED + pace(min(1, max(0, (time - WAKE) / RUN))) * TAU) / (PI / 2) - 0.5), side = sin(BED + pace(min(1, max(0, (was - WAKE) / RUN))) * TAU) * 0.6;
    since += dt;
    if (on(0.38)) soundFX.playEgg('pat');
    // 色が、線の中へ引いていく
    if (on(WAKE)) soundFX.playEgg('draw');
    if (since > WAKE && since < WAKE + RUN && floor((since - WAKE) * STRIDE) > floor((was - WAKE) * STRIDE)) soundFX.playEgg('pat', { level: 0.6, pan: side, vary: 0.1 });
    if (seal(since) > seal(was)) soundFX.playEgg('ting', { rate: NOTES[seal(since)] ?? 1, pan: side, vary: 0 });
    // 跳びはねて放った色が、見え始めた瞬間に、呪文が響く
    const out = flooded();
    if (since > WAKE + RUN && spread < SHOWS && out >= SHOWS) soundFX.playEgg('cast');
    spread = out;
  };
  return {
    sounds: ['pat', 'draw', 'ting', 'cast'],
    poke: () => {
      if (calm) { since = since < 0 ? 0 : -1; soundFX.playEgg('pat'); return; }
      if (since < 0) since = 0;
    },
    draw: ({ ctx, w, h, t, dt }, { near: over }) => {
      near = calm ? Number(over) : near + (Number(over) - near) * (1 - exp(-dt * 8));
      if (since >= 0 && !calm) tick(dt);
      const disc = (ctx.canvas.closest('.ac-disc') as HTMLElement).clientWidth, u = h / 190;
      const ran = since < 0 || calm ? 0 : pace(min(1, max(0, (since - WAKE) / RUN))), back = since - WAKE - RUN;
      if (back > CHEER + WATCH + DOZE) since = -1;
      // 走り出してから、戻って跳びはねるまで、色を引いておく
      encore.held = !calm && since > WAKE && back < CHEER * 0.62;
      const at = BED + ran * TAU, off = (sin(at) - sin(BED)) * disc * MIDDLE, down = -(cos(at) - cos(BED)) * disc * MIDDLE;
      ctx.canvas.style.transform = ran > 0 && ran < 1 ? `translate(${off.toFixed(1)}px, ${down.toFixed(1)}px)` : '';
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(at);
      ctx.translate(0, (MIDDLE - FLOOR) * disc);
      ctx.scale(u, -u);

      let pose: Pose = POSES.sleep, lift = 0, eye = 0;
      const breath = sin(t * 1.5) * 0.5;
      if (calm) { if (since >= 0) { pose = POSES.alert; eye = 1; } }
      else if (since >= 0 && since < WAKE) {
        // はね起きて、あたりを見て、身をかがめる
        const up = ramp(0.05, 0.26, since), low = ramp(0.55, WAKE, since);
        pose = between(between(POSES.sleep, POSES.alert, up), POSES.gather, low);
        lift = 7 * sin(PI * ramp(0.05, 0.4, since));
        eye = up;
      } else if (since >= WAKE && back < 0) { ({ pose, lift } = gallop((since - WAKE) * STRIDE)); eye = 1; }
      else if (since >= WAKE) {
        // 戻ってきて、うれしくて跳びはねる。座って見届けてから、また丸くなる
        const jump = min(1, max(0, back / CHEER)), doze = ramp(CHEER + WATCH, CHEER + WATCH + DOZE, back);
        pose = between(between(POSES.gather, POSES.alert, ramp(0, 0.18, back)), POSES.sit, ramp(CHEER - 0.1, CHEER + 0.35, back));
        pose = between(pose, POSES.sleep, doze);
        lift = 22 * 4 * jump * (1 - jump);
        eye = 1 - ramp(0.3, 0.8, doze);
      } else {
        // 眠っている。指されると、片方の耳だけが起きて、うす目を開ける
        pose = between(POSES.sleep, POSES.sleep, 0);
        pose.hip[2] += breath * 0.5; pose.chest[1] += breath * 0.5;
        const ear = max(near, ramp(0.985, 1, sin(t * 0.7)) * 0.4);
        pose.ear2[2] += 9 * ear; pose.ear2[3] += 8 * ear + sin(t * 17) * near; pose.ear2[4] += 20 * ear; pose.ear2[5] += 12 * ear + 1.6 * sin(t * 17 + 1) * near;
        eye = near > 0.6 ? 1 : 0;
      }

      // 走ったあとに、金の粉が残る。4 つの星の印のわきを通ると、印が光る
      if (since > WAKE && back < 0.6) {
        const radius = FLOOR * disc / u, glint = (behind: number, y: number, size: number) => { if (size > 0.1) for (const way of [0, PI / 2]) brush(ctx, [[-behind + cos(way) * -size, y + sin(way) * -size], [-behind, y], [-behind + cos(way) * size, y + sin(way) * size]], q => size * 0.2 * sin(PI * q), GOLD); };
        const steps = (since - WAKE) * STRIDE;
        for (let k = 0; k < 5; k++) {
          const step = floor(steps) - k, old = (steps - step) / STRIDE, was = pace(min(1, max(0, step / STRIDE / RUN)));
          if (step > 0 && ran < 1) glint((ran - was) * TAU * radius, 4 + 5 * sin(step * 9), 5.5 * (1 - ramp(0.1, 0.85, old)));
        }
        const turn = at / (PI / 2) - 0.5, apart = (turn - Math.round(turn)) * PI / 2;
        glint(apart * radius, (RING.verse - RING.outer) / RING.rim * 0.5 * disc / u, 20 * exp(-((apart * 5.5) ** 2)));
      }
      ctx.translate(0, lift);
      if (since >= WAKE && back < 0) ctx.rotate(0.14 * cos((since - WAKE) * STRIDE * TAU));
      hare(ctx, pose, { halo: 1.7, color: EDGE });
      hare(ctx, pose, { eye });
      ctx.restore();
    },
  };
};
