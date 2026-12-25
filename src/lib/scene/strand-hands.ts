import { soundFX } from '../sound';
import { calm, keepDrawing, poked } from '../stage/egg';
import { ramp } from './runner';
import { PRINT_SECONDS, PRINTS } from './strand-prints';
import { onScreen, onWater, type View } from './strand-view';

/**
 * 連絡先の黒い海に隠した彩蛋。海の上でマウスを動かし続けると、沖のほうから、手の跡だけが、こちらへ歩いてくる。
 * 手を止めると、向こうも止まって耳をすまし、見つけられずに、よそへ行く。動かし続けると、つかまる。
 * ゲームで、息を止めてやりすごすのと同じ。文章とボタンには、何も起きない
 */
type Mood = 'away' | 'hunts' | 'listens' | 'leaves' | 'seizes' | 'rests';

/** 気づかれる騒がしさ（画面の高さの何倍ぶん、続けて動かしたか） */
const WAKES = 0.95;
/** これだけ静かなら、止まっているとみなす */
const QUIET = 0.16;
/** 現れる所までの遠さ・歩幅・足あとの左右の幅・つかまる近さ（m） */
const [FROM, STEP, APART, REACH] = [19, 1.75, 0.75, 2.4];
/** 耳をすましている長さ・追うのをあきらめるまで・次に現れるまで（秒） */
const [LISTENS, TIRES, RESTS] = [2.6, 15, 14];

interface Print { x: number; z: number; turn: number; side: 1 | -1; born: number }
const prints: Print[] = [];
const packed = new Float32Array(PRINTS * 4);
/** まわりを囲む手の、つく順。左右に散らして、そろって見えないようにする */
const RING = [0, 4, 2, 6, 1, 5, 3, 7];

let [mood, since, noise, last, heard]: [Mood, number, number, number, number] = ['away', 0, 0, 0, 0];
let [stepAt, flapAt, steps, side]: [number, number, number, 1 | -1] = [0, 0, 0, 1];
let [beast, facing, spot]: [[number, number], number, [number, number]] = [[0, 0], 0, [0, 0]];
let [here, passed, view]: [[number, number], [number, number], View | null] = [[0, 0], [0, 0], null];
const waded = poked('sea', 'hand', 'flap', 'gulp');

/** 海の上を通った。場所は画面の割合（真ん中が 0、右と上が 1）。splash は、水をたたいたときの大きさ（押した・触れた） */
export function wade(across: number, up: number, splash = 0) {
  const much = splash || Math.min(0.5, Math.hypot((across - passed[0]) * (view?.aspect ?? 1), up - passed[1]) / 2);
  passed = [across, up];
  if (!view || !onWater(view, across, up)) return;
  here = [across, up];
  if (noise < 0.3 && noise + much >= 0.3) soundFX.prepareEggs(['hand', 'flap', 'gulp']);
  noise = Math.min(2.2, noise + much);
  if (calm) keepDrawing();
}

const nearness = () => 1 - Math.min(1, Math.hypot(spot[0] - beast[0], spot[1] - beast[1]) / 24);
function press(x: number, z: number, turn: number, now: number, level = 1) {
  side = side === 1 ? -1 : 1;
  prints.push({ x, z, turn, side, born: now });
  if (prints.length > PRINTS) prints.shift();
  const pan = Math.max(-1, Math.min(1, onScreen(view!, [x, z])[0]));
  soundFX.playEgg('hand', { level, pan: pan * 0.8, rate: 0.92, vary: 0.12 });
}
/** 1 歩、手をつく */
function step(turn: number, now: number, level: number) {
  facing = turn;
  beast = [beast[0] + Math.sin(turn) * STEP, beast[1] + Math.cos(turn) * STEP];
  press(beast[0] + Math.cos(turn) * APART * side, beast[1] - Math.sin(turn) * APART * side, turn + (Math.random() - 0.5) * 0.4, now, level);
}

/** 1 コマ進める。there は、海が見えているか。跡の並びと、画面の下から伸びてくる手（0〜1。strand-grasp.ts）を返す */
export function prowl(seen: View, there: boolean) {
  const now = performance.now() / 1000, gone = Math.min(0.2, now - last);
  const go = (next: Mood) => { [mood, since, steps] = [next, now, 0]; };
  last = now;
  view = seen;
  if (!there) {
    prints.length = 0;
    [mood, noise] = ['away', 0];
    return null;
  }
  noise *= Math.exp(-gone / 1.1);
  // キーボードの人は、海を選んで Enter を押すと、呼べる
  if (waded()) { here = [0.4, -0.5]; noise = 2.2; if (mood === 'rests') go('away'); }
  // 細かい動きは追わず、だいたいの場所へ、まっすぐ向かう
  const aim = onWater(view, ...here) ?? spot, ease = mood === 'away' ? 1 : 1 - Math.exp(-gone / 0.8);
  spot = [spot[0] + (aim[0] - spot[0]) * ease, spot[1] + (aim[1] - spot[1]) * ease];
  const near = nearness(), toward = Math.atan2(spot[0] - beast[0], spot[1] - beast[1]);

  if (mood === 'away' && noise > WAKES) {
    // 沖の、左右どちらかから
    const from = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.75);
    beast = [spot[0] + Math.sin(from) * FROM, spot[1] + Math.cos(from) * FROM];
    [stepAt, flapAt, heard] = [now, now + 0.2, now];
    go('hunts');
  } else if (mood === 'hunts') {
    if (noise > QUIET) heard = now;
    if (now - heard > 0.5) go('listens');
    else if (now - since > TIRES) go('leaves');
    else if (now >= stepAt) {
      if (Math.hypot(spot[0] - beast[0], spot[1] - beast[1]) < REACH) { go('seizes'); stepAt = now; }
      else {
        step(toward + (Math.random() - 0.5) * 0.35, now, 0.3 + 0.7 * near);
        stepAt = now + (0.52 - 0.26 * Math.max(near, noise / 2.2)) * (calm ? 1.6 : 1);
      }
    }
  } else if (mood === 'listens') {
    if (noise > QUIET * 2) { heard = now; go('hunts'); } else if (now - since > LISTENS) { go('leaves'); stepAt = now; }
  } else if (mood === 'leaves' && now >= stepAt) {
    // 見失って、向きを変え、沖へ戻っていく
    const off = steps ? facing : facing + (facing > 0 ? 1 : -1) * 1.9;
    step(off + Math.sin(-off) * 0.3, now, 0.55 - steps * 0.06);
    stepAt = now + 0.46 + steps * 0.03;
    if (++steps > 7) go('rests');
  } else if (mood === 'seizes') {
    if (steps < RING.length && now >= stepAt) {
      const turn = RING[steps] / RING.length * Math.PI * 2 + 0.3;
      press(spot[0] - Math.sin(turn) * 2.6, spot[1] - Math.cos(turn) * 2.6, turn, now, 0.9);
      stepAt = now + 0.065;
      if (++steps === RING.length) soundFX.playEgg('gulp', { wait: 0.1 });
    }
    if (now - since > 3.3) go('rests');
  } else if (mood === 'rests' && now - since > RESTS) go('away');

  // 背中のオドラデクが、近いほど速く羽ばたく
  if ((mood === 'hunts' || mood === 'listens') && now >= flapAt) {
    soundFX.playEgg('flap', { level: 0.45 + 0.55 * near, rate: 0.95 + near * 0.35 });
    flapAt = now + 0.95 - 0.82 * near;
  }
  while (prints.length && now - prints[0].born > PRINT_SECONDS) prints.shift();
  packed.fill(0);
  prints.forEach(({ x, z, turn, side: hand, born }, i) => packed.set([x, z, turn, hand * Math.max(0.001, (now - born) / PRINT_SECONDS)], i * 4));
  if (prints.length || (mood !== 'away' && mood !== 'rests')) keepDrawing();
  const held = mood === 'seizes' && !calm ? ramp(now - since, 0.3, 1.0) * (1 - ramp(now - since, 1.7, 3.1)) : 0;
  return prints.length || held ? { packed, held } : null;
}
