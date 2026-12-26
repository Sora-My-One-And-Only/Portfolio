import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import { between, oneOf, type Bits, type Screen } from './bits';
import { acrossOf, metre, onRidge, sizeOf, type Hill } from './rebirth-hill';
import type { Moment } from './runner';
import type { Sprite } from './sprites';

/**
 * 花にまぎれて、固まったふりをしている、うさぎの耳のサボテン。触ると、刺を飛ばして「1000」と出し、
 * 剣のほうへ走りかけて、あわてて向き直り、反対の端まで駆けぬける。しばらくすると、別の所に生えている
 */
const SPOTS = { wide: [0.664, 0.535, 0.868], square: [0.700, 0.868, 0.330], slim: [0.655, 0.83, 0.60] };
/** 飛ばしてから、走りだすまで。走る速さ（丘の絵の幅／秒）と、足を替える速さ */
const STARE = 0.62, SPEED = 0.62, STEPS = 15;
/** はじめに、まちがえて走る時間 */
const WRONG = 0.26;
/** 足もとの高さ（m）。顔が、花の上に出るくらい */
const STAND = 0.13;
/** 明るい空でも見えるように、刺の色を濃くする */
const STRAW = [0.50, 0.44, 0.16] as const;

export function cactusAct(bits: Bits) {
  const hit = poked('cactus', 'prickle', 'dash');
  let spot = 0, hits = 0;
  let mood: 'still' | 'burst' | 'run' | 'away' | 'rise' = 'still';
  /** いまの様子になった時刻。away では、戻ってくる時刻 */
  let since = -1e6;
  let x = 0, side = 1, kicked = 0, struck = -1e6;
  let pin: readonly [number, number] | null = null;
  tell('cactus', '');
  tell('needles', '');

  const px = ([u, v]: readonly number[], { wide, high }: Screen) => [u * wide, (1 - v) * high] as const;

  function prick(now: number, hill: Hill, screen: Screen) {
    const size = metre(hill) * screen.high, [cx, cy] = px(onRidge(hill, x, 0.36 + STAND), screen), pan = cx / screen.wide * 1.4 - 0.7;
    hits++;
    struck = now;
    // 3 度目ごとに、ほんとうに怒る
    const amount = hits % 3 ? 1000 : 10000;
    tell('needles', `${hits} ${amount} ${Math.round(cx)} ${Math.round(cy - size * 0.62)}`);
    soundFX.playEgg('prickle', { pan });
    if (calm) return;
    soundFX.playEgg('dash', { pan, wait: STARE });
    for (let i = 0; i < (amount > 1000 ? 74 : 46); i++) {
      const way = between(-0.5, Math.PI + 0.5), fast = between(3.2, 8.5), r = between(0.05, 0.12);
      bits.add({ cell: 'needle', x: cx + Math.cos(way) * r * size, y: cy - Math.sin(way) * between(0.1, 0.34) * size, size, vx: Math.cos(way) * fast, vy: Math.sin(way) * fast, turn: way - Math.PI / 2, thick: 2.1, tint: STRAW, drag: 2.4, fall: 3.5, life: between(0.36, 0.8), wait: between(0, 0.07) }, now);
    }
    // 何本かは、こちらへ飛んでくる
    for (let i = 0; i < 4; i++) {
      const way = between(0, 6.28);
      bits.add({ cell: 'needle', x: cx, y: cy - 0.1 * size, size: size * 1.4, grow: 6, vx: Math.cos(way) * 1.1, vy: Math.sin(way) * 1.1, turn: way - Math.PI / 2, thick: 1.6, tint: STRAW, life: between(0.26, 0.4), wait: between(0.02, 0.12), alpha: 0.85 }, now);
    }
  }

  return {
    /** 触られたことがあるか（お礼の花の中に、立っている） */
    met: () => hits > 0,
    pin: () => pin,
    step(now: number, delta: number, hill: Hill, { chapter }: Moment, screen: Screen): Sprite[] {
      const fresh = hit(), size = metre(hill), spots = SPOTS[sizeOf(hill)];
      // 消えた数字を残しておくと、専用ページから戻ったときに、もう一度出てしまう
      if (now - struck > 2) tell('needles', ''); else keepDrawing();
      if (chapter > 0.98) {
        // 丘が見えない間に、次の所へ
        if (mood === 'run' || mood === 'burst') { mood = 'away'; since = now + 1; }
        pin = null;
        if (mood !== 'away') return [];
      }
      const age = now - since;
      if (mood === 'still' || mood === 'rise') x = spots[spot];
      // 生えきる前でも、顔が出ていれば、触れる
      if (fresh && (mood === 'still' || (mood === 'rise' && age > 0.2))) { prick(now, hill, screen); mood = 'burst'; since = now; } else if (mood === 'burst' && age > (calm ? 0.9 : STARE)) {
        mood = calm ? 'still' : 'run';
        since = now;
        // 剣のある右へ走りかけて、向き直る
        side = x < 0.765 ? 1 : -1;
      } else if (mood === 'run') {
        if (age > WRONG && age - delta <= WRONG) side = -side;
        x += side * SPEED * (age < WRONG ? 0.55 : 1) * delta;
        const [from, to] = acrossOf(hill);
        if (x < from - 0.08 || x > to + 0.08) { mood = 'away'; since = now + between(4, 7); spot = (spot + 1) % spots.length; }
      } else if (mood === 'away' && now > since) { mood = 'rise'; since = now; } else if (mood === 'rise' && age > 0.7) mood = 'still';

      const gone = mood === 'away';
      tell('cactus', gone || mood === 'run' ? 'away' : '');
      if (mood !== 'still') keepDrawing();
      if (gone || chapter > 0.98) { pin = null; return []; }

      const t = Math.min(1, age / 0.7), run = mood === 'run', at = onRidge(hill, x);
      let up = 0, cell = 'cactus-still', turn = 0, squash: [number, number] = [1, 1];
      if (mood === 'rise') {
        // 花の間から、にょきっと生える
        const k = calm ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
        up = -0.82 * (1 - k);
      } else if (mood === 'burst') {
        cell = 'cactus-burst';
        const pop = Math.exp(-age * 9) * Math.sin(age * 34);
        squash = [1 - 0.10 * pop, 1 + 0.13 * pop];
        up = 0.05 * Math.max(0, Math.sin(Math.min(1, age / 0.24) * Math.PI));
      } else if (run) {
        const foot = Math.floor(age * STEPS);
        cell = foot % 2 ? 'cactus-run-b' : 'cactus-run-a';
        up = 0.045 * Math.abs(Math.sin(age * STEPS * Math.PI / 2));
        squash = [side, 1];
        kicked += delta * 34;
        const [cx, cy] = px(onRidge(hill, x, 0.16 + STAND), screen);
        for (; kicked > 1; kicked--) bits.add({ cell: oneOf(['petal-gold', 'petal-pale', 'petal-gold']), x: cx - side * between(0, 0.1) * size * screen.high, y: cy, size: size * screen.high * between(0.5, 0.85), vx: -side * between(0.4, 1.8), vy: between(0.9, 2.3), spin: between(-6, 6), flip: between(3, 8), fall: 3.4, drag: 1.1, sway: 0.5, beat: 5, life: between(0.7, 1.3) }, now);
      } else if (!calm) {
        // 指されると、かたかたふるえる
        turn = isPointed('cactus') ? 0.020 * Math.sin(now * 56) : 0.004 * Math.sin(now * 1.3);
      }
      pin = run ? null : onRidge(hill, x, 0.36 + STAND + up);
      return [{ cell, at: [at[0], at[1] + (STAND + up) * size], size, turn, squash }];
    },
  };
}
export type Cactus = ReturnType<typeof cactusAct>;
