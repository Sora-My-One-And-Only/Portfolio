import { useEffect, useRef, useState, type RefObject } from 'react';
import { RETRY_MS, STEADY_MS } from '../../../lib/lost-canvas';
import { sky } from '../../../lib/passage/sky';
import { soundFX } from '../../../lib/sound';
import { spaceBudget } from '../space-budget';
import { basisOf, FOCAL, framing, GLOBE, project, SHEET, type Framing, type View } from './camera';
import { createGalaxy, type Galaxy, type Placed } from './galaxy';
import type { Orb, Picture, Rope } from './globes';
import { axesOf, CLUSTERS, footOf, outOf, RING, SPOTS, type Vec3 } from './places';

/** 宇宙から外へ引く・中へ戻る・選んだ行き先へ飛びこむ、それぞれにかかる時間（秒） */
const OPENS = 2.3, CLOSES = 1.5, DIVES = 1.35;
/** 飛びこむとき、下の宇宙をまた動かし始める所（dive の値）。星図が透け始める 0.5 より、少し前 */
const WAKES = 0.44;
/** 銀河が、ひとりでに回る速さ（ラジアン／秒） */
const SPINS = 0.03;
/** ドラッグ 1 px で回る角度と、離したときの勢いを、何秒分だけ先へ送るか */
const DRAG = 0.0042, THROW = 0.22;
/** 選んだ銀河が、目の前へ回ってくる速さ（1 秒あたり） */
const TURNS = 3.4;
/** 球は、遠くても、この半径（px）より小さくしない。指しているものは、標志が読める大きさまで大きくする */
const SMALLEST = 21, READABLE = 58;
/** 球を押せる所の、もとの大きさ（px）。styles/cover-starmap.css の .starmap-seat と同じ */
const SEAT = 100;

/** 腕の先が、画布の端でまっすぐ切れて見えないよう、横長の楕円の外へ向かって溶かす */
function melting(pen: CanvasRenderingContext2D) {
  const fade = pen.createRadialGradient(0, 0, 0, 0, 0, ICON.wide / 2);
  fade.addColorStop(0.78, '#000');
  fade.addColorStop(0.99, 'transparent');
  return fade;
}

/** 見下ろす角度の限り。真横まで倒すと、円盤が線になって、行き先が重なる */
const LEAN = { min: 0.3, max: 1.3 };
/** 描く画素数の上限。大きな画面では、少し粗く描いて広げる */
const PIXELS = 2_600_000;
/**
 * ボタンの中の銀河：画布の大きさ（px）・間隔（ミリ秒）・星の割合・回る速さ（ラジアン／秒）。画布の縦横の比は、styles/cover-starmap.css の .starmap-knob とそろえる。
 * 銀河は、縦も wide の大きさで描いて、cut から下だけを使う（近くで見た、ゆがんだ形にしないで、横いっぱいに見せるため）
 */
const ICON = { wide: 312, tall: 174, cut: 95, every: 1000 / 24, crowd: 0.18, spins: 0.3 };
const ICON_VIEW: View = { azimuth: 0.4, elevation: 0.47, distance: 2.06, target: [0, 0, 0], lift: 0 };
/** 開いてから、球の中の絵を読みこみ始めるまで（秒）。はじめの標志が出てくる間は、じゃまをしない */
const FURNISHES = 1.6;
/** 宇宙の絵が届かないとき（止まっているときなど）に、待つ上限（ミリ秒） */
const PATIENCE = 260;

const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (x: number, from = 0, to = 1) => { const t = clamp((x - from) / (to - from)); return t * t * (3 - 2 * t); };
/** ゆっくり離れ始め、長く引いて、静かに止まる */
const glide = (x: number) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 8);

export interface MapState {
  open: boolean;
  /** 指している行き先。まだ選んでいなければ -1 */
  picked: number;
  /** 入ってきたときに見えていた標志の行き先。戻るときも、ここから戻る */
  origin: number;
  /** 行き先が決まった。その場所へ飛びこむ */
  diving: boolean;
  /** 飛びこむ球と、そこから現れる標志がそろった */
  aligned: boolean;
  /** 標志の絵が間に合わない。そろうのを待たずに飛びこみ、画布に残っている別の標志は見せない */
  late: boolean;
}

/**
 * 銀河を外から見る画面を動かす。開き具合に合わせて、目（camera.ts）・銀河（galaxy.ts）・行き先の標志・真ん中の標志を、いっしょに進める。
 * 閉じている間は、ボタンの中の銀河だけを描く。描けない端末では、暗い地の上に、標志だけを同じ場所へ並べる。
 * 途中で描けなくなったら、少し待って、画布ごと作り直し（life を画布の key に渡す）、同じ眺めの続きから見せる
 */
export function useStarMap(state: MapState, pictures: Picture[], { root, canvas, icon, stage, seats, onArrive }: {
  root: RefObject<HTMLDivElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  icon: RefObject<HTMLCanvasElement | null>;
  /** 真ん中の標志の枠 */
  stage: RefObject<HTMLElement | null>;
  seats: RefObject<(HTMLElement | null)[]>;
  /** 選んだ世界の標志が、入口の真ん中に、もとの大きさで着いた */
  onArrive: () => void;
}) {
  const now = useRef(state);
  now.current = state;
  const arrived = useRef(onArrive);
  arrived.current = onArrive;
  const wake = useRef(() => {});
  /** ドラッグで回した分。画面の側から足す */
  const pull = useRef({ x: 0, y: 0, held: false });
  /** 目の前に置く銀河。画面の側から変えると、そこまで回る */
  const front = useRef(1);
  /** 銀河の真ん中の、画面での場所と大きさ（px）。球のない所を押したとき、どの銀河を押したかを調べる */
  const spread = useRef<{ x: number; y: number; radius: number; deep: number }[]>([]);
  /** 作り直した回数と、続けて失敗した回数と、作り直す前の眺め */
  const [life, setLife] = useState(0);
  const failures = useRef(0);
  const kept = useRef({ phase: 0, dive: 0, time: 0, spin: 0, azimuth: CLUSTERS[1].ring, start: 0, lean: 0, done: false });

  useEffect(() => {
    const [box, screen, badge] = [root.current, canvas.current, icon.current];
    if (!box || !screen || !badge) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const budget = spaceBudget();
    if (life > 0) budget.recover();
    const small = badge.getContext('2d');
    [badge.width, badge.height] = [ICON.wide, ICON.tall];
    const melt = small && melting(small);
    let galaxy: Galaxy | null = null;
    const born = performance.now();
    let retry = 0;
    /** この端末で、1 度は描けたか。はじめから描けない端末では、待っても変わらない */
    let able = life > 0;
    const broken = (error: unknown) => {
      const retired = galaxy;
      galaxy = null;
      retired?.dispose();
      box.dataset.plain = '';
      if (retry) return;
      console.warn('Star map unavailable', error);
      if (performance.now() - born > STEADY_MS) failures.current = 0;
      const wait = RETRY_MS[failures.current++];
      if (able && wait) retry = window.setTimeout(() => setLife(n => n + 1), wait);
    };
    try { galaxy = createGalaxy(screen, SPOTS.length, SPOTS.length + CLUSTERS.length - 1); } catch (error) { broken(error); }
    let frame: Framing = framing(box.clientWidth, box.clientHeight, RING, CLUSTERS[1].size);
    let { phase, dive, time, spin, azimuth, start, lean, done } = kept.current;
    let [drive, vx, was] = [1, 0, false];
    let previousFront = front.current;
    let [raf, last, drew, asked, away] = [0, 0, 0, 0, false];
    const [lit, dim] = [SPOTS.map(() => 0), SPOTS.map(() => 0)];
    const orbs = SPOTS.map((spot): Orb => ({ home: spot.home, foot: [0, 0, 0], tone: spot.tone, x: 0, y: 0, radius: 0, deep: 1, lit: 0, dim: 0, seen: 0, mark: 0, turn: 0, far: 0 }));
    // 行き先への綱のあとに、真ん中の銀河から、まわりの銀河への綱を並べる
    const ropes = [...SPOTS.map((spot): Rope => ({ home: spot.home, end: [0, 0, 0], tone: spot.tone, lit: 0, strength: 0, grown: 0 })), ...CLUSTERS.slice(1).map(({ at, hues }): Rope => ({ home: -1, end: [at[0], at[2], at[1]], tone: hues[2], lit: 0, strength: 0, grown: 0 }))];
    const clusters = CLUSTERS.map(({ at, size, hues, from }): Placed => ({ at, size, hues, spin: from, axes: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }));
    /** 行き先の、宇宙の中での場所 */
    const standOf = (i: number) => { const [foot, { home, rise }] = [footOf(SPOTS[i], clusters[SPOTS[i].home].spin), SPOTS[i]]; return outOf(CLUSTERS[home], clusters[home].axes, [foot[0], rise, foot[2]]); };
    let furnished = false;
    let rehearsed = false;
    let shape = '';

    const fit = (width: number, height: number, ratio: number) => {
      const next = `${width}|${height}|${ratio}`;
      if (next === shape) return;
      shape = next;
      [screen.width, screen.height] = [Math.round(width * ratio), Math.round(height * ratio)];
    };
    /** 宇宙を写し取ってから、引き始める。写し取った瞬間に宇宙を止めるので、つなぎ目が見えない */
    const leave = (at: number) => {
      if (away) return true;
      asked ||= at;
      sky.tap ??= picture => {
        sky.tap = null;
        try { galaxy?.capture(picture); } catch (error) { broken(error); }
        sky.held = away = true;
      };
      if (at - asked > PATIENCE || !galaxy) { sky.tap = null; sky.held = away = true; }
      return away;
    };
    /** 下の宇宙を、また動かす */
    const back = () => {
      [away, asked] = [false, 0];
      sky.tap = null;
      if (sky.held) { sky.held = false; sky.wake?.(); }
    };

    /** 銀河を回し、傾ける。中から引き始めるときは、膜と合うよう、傾けずにおく */
    const settle = () => clusters.forEach((one, i) => { one.spin = CLUSTERS[i].from + spin * (1 - 0.12 * (i % 5)); one.axes = axesOf(CLUSTERS[i], smooth(phase, 0.3, 0.95)); });

    const view = (): View => {
      const s = glide(phase);
      const { picked, origin } = now.current;
      const inside = CLUSTERS[SPOTS[origin].home];
      // 同じ速さで引いていくように見せるには、遠さを、足し算でなく掛け算で変える。見ている点は、遠さに合わせて移す
      const [near, d] = [FOCAL * SHEET * inside.size, smooth(dive, 0, 0.5)];
      const out = near * (frame.distance / near) ** s;
      const moved = (out - near) / (frame.distance - near);
      const [rest, goal] = [[Math.sin(azimuth) * frame.reach, 0, Math.cos(azimuth) * frame.reach], standOf(Math.max(0, picked))];
      return {
        azimuth: azimuth + 0.5 * dive * dive,
        elevation: mix(mix(Math.PI / 2, clamp(frame.elevation + lean, LEAN.min, LEAN.max), smooth(phase, 0.06, 1)), 0.5, d * 0.6),
        distance: out * (0.05 / frame.distance) ** (dive * dive * (3 - 2 * dive)),
        target: inside.at.map((v, i) => mix(mix(v, rest[i], moved), goal[i], d)) as Vec3,
        lift: frame.lift * s * (1 - d),
      };
    };

    /** 行き先の球と、真ん中の標志を、銀河の中の場所に合わせて置く。押せる所（seat）も、球に重ねておく */
    const place = (eye: ReturnType<typeof basisOf>, lift: number, wide: number, high: number) => {
      const { picked, origin, diving } = now.current;
      // Measure once, before changing any transforms. A read in the middle
      // of the seats loop would force the browser to lay the chart out twice.
      const logo = stage.current;
      const markWidth = logo?.offsetWidth || 1;
      const anchor = Math.max(0, diving || picked >= 0 ? picked : origin);
      // During a cold load keep the actual globe in view until its live
      // drawing is available. The last logo on the reel belongs elsewhere.
      const reveal = now.current.aligned ? smooth(dive, 0, 0.16) : 0;
      // 宇宙の中にいる間は、行き先の球が、画面のずっと外にある。画面に入ってくるころから寄せないと、標志が画面の外へ飛び出す
      const [shrink, shift] = [smooth(phase, 0.1, 0.72), smooth(phase, 0.5, 0.76)];
      spread.current = clusters.map(({ at, size }) => { const spot = project(at, eye, lift, wide, high); return { x: spot.x, y: spot.y, radius: spot.size * size, deep: spot.deep }; });
      SPOTS.forEach((spot, i) => {
        const [seat, orb, rope, mine] = [seats.current[i], orbs[i], ropes[i], diving && i === picked];
        const foot = footOf(spot, clusters[spot.home].spin);
        // 糸が真ん中から伸びてきて、届いた所に、球がふくらむ。目の前の銀河から順に
        const late = spot.home === front.current ? 0 : 0.07;
        const seen = smooth(phase, 0.68 + late, 0.86 + late);
        const { x, y, size, deep } = project(standOf(i), eye, lift, wide, high);
        const plain = Math.max(SMALLEST, size * CLUSTERS[spot.home].size * frame.globe);
        const radius = mix(plain, Math.max(READABLE, plain * 1.18), lit[i]) * mix(0.3, 1, seen);
        const fade = 1 - (mine ? smooth(dive, 0.38, 0.72) : smooth(dive, 0, 0.4));
        Object.assign(orb, {
          foot, x, y, deep, radius, lit: lit[i], dim: dim[i], far: smooth(deep, frame.distance * 0.95, frame.distance + RING * 1.6) * 0.8 * (1 - lit[i]),
          seen: seen * fade, mark: i === anchor ? smooth(phase, 0.72, 0.8) * (1 - reveal) : 1,
          turn: Math.sin(spot.angle + clusters[spot.home].spin - azimuth + time * 0.07),
        });
        Object.assign(rope, { end: [foot[0], foot[2], spot.rise], lit: lit[i], strength: (1 - 0.65 * dim[i]) * (1 - smooth(dive, 0.25, 0.55)), grown: smooth(phase, 0.5 + late, 0.8 + late) });
        if (seat) {
          seat.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${(radius * 2) / SEAT})`;
          seat.style.opacity = `${seen * fade}`;
          seat.style.zIndex = String(1000 - Math.round(deep * 100));
        }
        if (i !== anchor) return;
        // 真ん中の標志は、外へ引いていくとき、自分の世界の球へ小さくなって収まり、飛びこむとき、そこから大きくなる
        if (!logo) return;
        const grow = smooth(dive, 0.05, 0.92);
        const held = shrink * (1 - grow), led = shift * (1 - smooth(dive, 0.45, 0.92));
        const goal = (radius * 2) / GLOBE / markWidth;
        // 引き始めは、球のほうがまだ画面より大きいので、先に、標志だけを縮め始める
        const scale = dive > 0 ? mix(1, goal, held) : Math.min(mix(1, goal, held), 1 - 0.7 * smooth(phase, 0.02, 0.5));
        logo.style.transform = held + led > 0.001 ? `translate(${(x - wide / 2) * led}px, ${(y - high / 2) * led}px) scale(${scale})` : '';
        // 0 にすると、ブラウザが絵を手放し、また現れるときに描き直して、画面が止まる。目に見えない濃さを残す
        const other = now.current.late && !now.current.aligned;
        logo.style.opacity = `${Math.max(other ? 0 : 1 - smooth(phase, 0.72, 0.8), reveal, 0.002)}`;
      });
      const aimed = picked >= 0 ? SPOTS[picked].home : 0;
      ropes.slice(SPOTS.length).forEach((rope, i) => Object.assign(rope, { lit: aimed === i + 1 ? 0.5 * lit[picked] : 0, strength: 0.8 * (1 - smooth(dive, 0.25, 0.55)), grown: smooth(phase, 0.42, 0.78) }));
    };

    const loop = (at: number) => {
      raf = 0;
      if (document.hidden) { last = 0; return; }
      const { open, picked, diving } = now.current;
      const resting = !open && phase === 0;
      // 着いたあとは、画面が入れ替わるのを待つだけ
      if (done && diving) return;
      if (last && at - drew < (resting ? ICON.every - 2 : 8)) { raf = requestAnimationFrame(loop); return; }
      const elapsed = last ? at - last : 0;
      const step = Math.min(0.05, elapsed / 1000);
      [last, drew] = [at, at];
      try {
        if (galaxy && !galaxy.ready()) { raf = requestAnimationFrame(loop); return; }
        able ||= !!galaxy;
        // ボタンは、待ち時間（FURNISHES）が過ぎる前にも押せる。開いたら、すぐに絵の支度を始める（始めないと、閉じるまで、球の中が黒いままになる）
        if (galaxy && !furnished && (open || calm.matches || time > FURNISHES)) {
          furnished = true;
          const current = galaxy;
          void current.furnish(pictures).then(() => {
            // 作り直したときは、球の中の絵がそろってから、標志だけの並びと替わる
            if (galaxy !== current) return;
            delete box.dataset.plain;
            wake.current();
          }).catch(error => { if (galaxy === current) broken(error); });
        }
        if (resting) {
          // 入れずに戻ってきたときは、はじめから
          if (done) [dive, done] = [0, false];
          time += step;
          if (galaxy && small) {
            fit(ICON.wide, ICON.wide, 1);
            if (!rehearsed) {
              // 銀河・球・糸を、開く前に 1 度だけ小さく描いておく。はじめて描く瞬間に、GPU の用意で、開く動きが途中で止まるため。すぐ上から、ボタンの絵で描きつぶす
              rehearsed = true;
              const far = basisOf({ azimuth, elevation: frame.elevation, distance: frame.distance, target: [0, 0, 0], lift: 0 });
              const all = orbs.map((orb): Orb => ({ ...orb, x: 40, y: 40, radius: 30, seen: 1, mark: 1 }));
              galaxy.draw({ basis: far, lift: 0, phase: 0.9, clusters, from: 0, time, birth: 1, others: 1, veil: 1, start: 0, orbs: all, ropes: ropes.map((rope): Rope => ({ ...rope, strength: 1, grown: 1 })) }, 1, 1);
            }
            const alone: Placed = { at: [0, 0, 0], size: 1, axes: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], spin: time * ICON.spins, hues: CLUSTERS[0].hues };
            galaxy.draw({ basis: basisOf(ICON_VIEW), lift: 0, phase: 1, clusters: [alone], from: 0, time, birth: 1.7, others: 0, veil: 1, start: 0, orbs: [], ropes: [], clear: true }, ICON.crowd);
            small.globalCompositeOperation = 'copy';
            small.drawImage(screen, 0, ICON.cut, ICON.wide, ICON.tall, 0, 0, ICON.wide, ICON.tall);
            // CSS の mask にすると、開くときに描き直されて、画面が止まる
            small.globalCompositeOperation = 'destination-in';
            small.setTransform(1, 0, 0, ICON.tall / ICON.wide, ICON.wide / 2, ICON.tall / 2);
            small.fillStyle = melt!;
            small.fillRect(-ICON.wide / 2, -ICON.wide / 2, ICON.wide, ICON.wide);
            small.resetTransform();
          }
          if (!calm.matches || !drew) raf = requestAnimationFrame(loop);
          return;
        }
        if (open && !diving && !leave(at)) { raf = requestAnimationFrame(loop); return; }
        const [wide, high] = [box.clientWidth, box.clientHeight];
        if (galaxy && !calm.matches) budget.sample(phase === 0 ? 0 : elapsed);
        if (diving) {
          // 星図が透け始める（veil、0.5 から）までは、下の宇宙は見えない。先に動かすと、3 枚の画布が重なって、飛びこむ動きが重くなる
          if (dive > WAKES) back();
          const clear = now.current.aligned || now.current.late;
          dive = calm.matches ? Number(clear) : Math.min(clear ? 1 : 0.22, dive + step / DIVES);
        } else {
          dive = 0;
          phase = calm.matches ? (open ? 1 : 0) : clamp(phase + (open ? step / OPENS : -step / CLOSES));
        }
        if (!calm.matches) {
          if (diving) soundFX.gate.travel('set', dive * DIVES);
          else if (phase > 0 && phase < 1) {
            if (open) soundFX.gate.travel('open', phase * OPENS);
            else soundFX.gate.travel('close', (1 - phase) * CLOSES);
          }
        }
        if (phase === 0 || dive === 1) {
          if (dive === 1 && !done) { done = true; arrived.current(); }
          // 閉じきったら、止めておいた宇宙がそのまま続く
          phase = 0;
          back();
        }
        const { x, y, held } = pull.current;
        if (held) vx = mix(vx, x / Math.max(step, 0.004), 1 - Math.exp(-step * 14));
        if (was && !held) {
          // 離したら、勢いの先でいちばん近い銀河へ
          const near = azimuth - vx * DRAG * THROW;
          front.current = 1 + CLUSTERS.slice(1).reduce((best, { ring }, i, all) => (Math.cos(ring - near) > Math.cos(all[best].ring - near) ? i : best), 0);
          vx = 0;
        }
        was = held;
        // ホイール、ドラッグを離したとき、奥の銀河を押したとき。1 回の移動に 1 音。
        if (previousFront !== front.current && open && !diving && phase > .93 && picked < 0) {
          const arc = CLUSTERS[front.current].ring - CLUSTERS[previousFront].ring;
          soundFX.playMap('turn', Math.sign(Math.sin(arc)));
        }
        previousFront = front.current;
        if (held) azimuth -= x * DRAG;
        else if (!diving) {
          // 近いほうへ回る。止まっている間も、ごくゆっくり揺れて、奥行きが見える
          const goal = CLUSTERS[front.current].ring + (calm.matches ? 0 : 0.07 * Math.sin(time * 0.23));
          const rest = Math.atan2(Math.sin(goal - azimuth), Math.cos(goal - azimuth));
          azimuth += phase === 0 || calm.matches ? rest : rest * (1 - Math.exp(-step * TURNS));
        }
        if (held) lean = clamp(frame.elevation + lean + y * DRAG, LEAN.min, LEAN.max) - frame.elevation;
        Object.assign(pull.current, { x: 0, y: 0 });
        // 指している間と、回している間は、行き先が逃げないよう、ひとりでに回るのを止める
        drive += ((picked >= 0 || held || calm.matches ? 0 : 1) - drive) * (1 - Math.exp(-step * 4));
        if (!calm.matches) { time += step; spin += SPINS * drive * step; }
        if (phase === 0) start = azimuth;
        const ease = calm.matches ? 1 : 1 - Math.exp(-step * 9);
        lit.forEach((v, i) => { lit[i] = v + ((i === picked ? 1 : 0) - v) * ease; dim[i] += ((picked >= 0 && i !== picked ? 1 : 0) - dim[i]) * ease; });
        settle();
        const eye = view();
        const basis = basisOf(eye);
        place(basis, eye.lift, wide, high);
        if (!galaxy) box.style.setProperty('--open', `${smooth(phase, 0.75, 1) * (1 - smooth(dive, 0, 0.2))}`);
        if (galaxy) {
          // 動きを減らす設定では、止めた 1 枚を長く見せるので、いつも細かく描く
          const detail = calm.matches ? 1 : budget.scale;
          const ratio = Math.min(1.5, devicePixelRatio || 1, Math.sqrt(PIXELS / (wide * high)) * Math.max(0.56, detail));
          fit(wide, high, ratio);
          galaxy.draw({ basis, lift: eye.lift, phase, clusters, from: SPOTS[now.current.origin].home, time, birth: smooth(phase, 0.03, 0.5), others: smooth(phase, 0.35, 0.8) * (1 - smooth(dive, 0, 0.5)), veil: 1 - smooth(dive, 0.5, 0.95), start, orbs, ropes }, detail, ratio);
        }
        const awayNow = String(phase > 0), ready = String(phase > 0.93 && dive === 0);
        if (box.dataset.away !== awayNow) box.dataset.away = awayNow;
        if (box.dataset.ready !== ready) box.dataset.ready = ready;
        if (!calm.matches || phase !== (open ? 1 : 0)) raf = requestAnimationFrame(loop);
      } catch (error) {
        broken(error);
        raf = requestAnimationFrame(loop);
      }
    };
    wake.current = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };
    const measure = () => {
      frame = framing(box.clientWidth, box.clientHeight, RING, CLUSTERS[1].size);
      drew = 0;
      wake.current();
    };
    const lost = (event: Event) => { event.preventDefault(); broken(event); };
    const size = new ResizeObserver(measure);
    size.observe(box);
    measure();
    screen.addEventListener('webglcontextlost', lost);
    const again = () => wake.current();
    document.addEventListener('visibilitychange', again);
    calm.addEventListener('change', again);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(retry);
      kept.current = { phase, dive, time, spin, azimuth, start, lean, done };
      wake.current = () => {};
      back();
      size.disconnect();
      screen.removeEventListener('webglcontextlost', lost);
      document.removeEventListener('visibilitychange', again);
      calm.removeEventListener('change', again);
      galaxy?.dispose();
      galaxy = null;
    };
  }, [root, canvas, icon, stage, seats, pictures, life]);

  useEffect(() => { wake.current(); });
  return { pull, front, spread, life };
}
