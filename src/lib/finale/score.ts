/**
 * 名前を呼んだあとの幕切れの、進み方（秒）。画面（stage.ts）も音（lib/audio/finale-sounds.ts）も、この時刻に合わせる。
 * 笑い声 → 手形が 1 つずつ、だんだん速く → ひびが伸びる → 真ん中が抜ける → のぞいていたものが飛び出す → 「みつけた」 → 穴が全部を吸い込む → 1 点につぶれて、しんとする → 大爆発で、宇宙の真ん中から、いくつもの世界のかけらが噴き出し続ける → その芯から、いろいろなゲームの標志が、次々とめくれながら大きくなる → 勢いが尽きて冷え、最後の標志（SORA STUDIO）を残して、里版の表紙の宇宙になる。
 */
export const LAUGH_AT = 0.4;
/** 笑い声（4.6 秒）が消えて、1 秒しんとしてから、1 つ目の手 */
export const FIRST_HAND = 5.9;
/** 1 つ目から 2 つ目までの間と、そのあと縮んでいく割合・いちばん短い間 */
const FIRST_GAP = 1.5;
const QUICKEN = 0.82;
const SHORTEST = 0.034;
export const HANDS = 108;

export interface Hand {
  at: number;
  /** 手のひらの真ん中。x は 0〜画面の横縦比、y は 0（上）〜1 */
  x: number;
  y: number;
  /** 絵の 1 辺の長さ。手は、ほぼいっぱいに描かれている */
  size: number;
  turn: number;
  /** 左右を裏返す */
  left: boolean;
  /** 赤の濃さ（lib/finale/tar.ts の TONES の番号）と、どの手形の絵か */
  tone: number;
  print: number;
}

/** 決まった数から、いつも同じ並びの乱数を作る（形を確かめやすくするため） */
export function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 手形の並び。前の手形から離れた所を選び、最後には、すき間なく画面を埋める */
export function layHands(aspect: number, random = Math.random): Hand[] {
  const scale = 0.37 * Math.sqrt(aspect);
  const hands: Hand[] = [];
  let at = FIRST_HAND;
  let gap = FIRST_GAP;
  for (let i = 0; i < HANDS; i++) {
    let best = { x: aspect * (0.5 + 0.2 * (random() < 0.5 ? -1 : 1)), y: 0.4 + random() * 0.2, away: 0 };
    // はじめの数個は、手の形がはっきり見えるよう、画面からはみ出させない。
    const edge = i < 8 ? 0.16 : -0.04;
    for (let tries = 0; i > 0 && tries < 9; tries++) {
      const [x, y] = [(edge + random() * (1 - 2 * edge)) * aspect, edge + random() * (1 - 2 * edge)];
      const away = Math.min(...hands.map(hand => Math.hypot(hand.x - x, hand.y - y)));
      if (away > best.away) best = { x, y, away };
    }
    const size = scale * (0.86 + random() * 0.36);
    // 隣り合う手は、違う濃さにする。
    const beside = [...hands].sort((a, b) => Math.hypot(a.x - best.x, a.y - best.y) - Math.hypot(b.x - best.x, b.y - best.y)).slice(0, 2);
    const free = [0, 1, 2].filter(tone => !beside.some(hand => hand.tone === tone));
    // 上下左右、あらゆる向きから押し寄せる。すぐ前の手や、隣の手とは、はっきり違う向きにする。
    const against = [...beside, ...hands.slice(-1)];
    let [turn, apart] = [0, -1];
    for (let tries = 0; tries < 6; tries++) {
      const angle = (random() * 2 - 1) * Math.PI;
      const nearest = Math.min(Math.PI, ...against.map(hand => Math.abs(Math.atan2(Math.sin(hand.turn - angle), Math.cos(hand.turn - angle)))));
      if (nearest > apart) [turn, apart] = [angle, nearest];
    }
    // 同じ絵が続くと、判子に見える。
    const print = (hands.at(-1)?.print ?? 1) + 1 + Math.floor(random() * 3);
    hands.push({
      at, x: best.x, y: best.y, size, print: print % 4, tone: free[Math.floor(random() * free.length)], left: random() < 0.5, turn,
    });
    at += gap;
    gap = Math.max(SHORTEST, gap * QUICKEN);
  }
  return hands;
}

/** 手形の間は、aspect に関係なく決まる */
const LAST_HAND = layHands(1, seeded(1)).at(-1)!.at;
/** 最後まで残ったすき間も、埋めていく */
export const FLOOD = { from: LAST_HAND - 0.9, to: LAST_HAND + 0.7 };
/** 数えきれない手の敷き音と、ガラスのきしみが始まる時刻 */
export const PRESS = FIRST_HAND + 5.94;
/** ひびが伸びる時刻と、そのたびに届く所（真ん中からの距離） */
export const CRACKS = [
  { at: LAST_HAND - 2.1, reach: 0.17 },
  { at: LAST_HAND - 1.05, reach: 0.4 },
  { at: LAST_HAND - 0.2, reach: 0.72 },
  { at: LAST_HAND + 0.45, reach: 2.4 },
] as const;
const CRACK_SECONDS = 0.22;
export const STRAIN = CRACKS[0].at + 0.18;
export const BREAK = LAST_HAND + 1.35;
/** 穴の奥から、こちらを見ている */
export const STARE = BREAK + 0.75;
export const RUSH = BREAK + 1.95;
export const RUSH_SECONDS = 0.46;
export const GONE = RUSH + RUSH_SECONDS + 0.1;
/** 消えて、息をのむ間だけ置いてから、「みつけた」 */
export const VOICE = GONE + 0.42;
/** くすくす笑ってから、間を置いて言うので長い。言い終わる所で、黒い穴が開く */
export const SUCK = VOICE + 3.9;
/** 穴が、まわりの空間ごと縮み始める時刻と、1 点だけになる時刻（音の、つぶれきる瞬間に合わせる） */
export const CLOSING = SUCK + 5.4;
export const BLACK = SUCK + 6.5;
/** 音も止まった暗がりの中で、里版へ入れ替える。爆発している間に入れ替えると、絵がつかえるため */
export const OPEN = BLACK + 0.08;
export const BANG = BLACK + 0.6;
/** 爆発の勢いが尽きて、宇宙の中の時間がゆっくりになり、色が冷め始める時刻 */
export const COOLING = BANG + 4.2;
/** 冷めた宇宙が、うしろで待っていた里版の表紙の宇宙へ、溶け合い始める時刻 */
export const REVEAL = BANG + 5.1;
/** 芯から標志が出てきて、めくれ始める時刻と、最後の標志に落ち着く時刻。火の玉のまぶしさが引いてから始める */
export const FLIP_FROM = BANG + 0.95;
export const LANDS = REVEAL + 0.55;
/** 標志が落ち着く音（finale-arrive）は、鳴り始めて 1.3 秒後に、低く落ち着く */
export const ARRIVES = LANDS - 1.3;
/** 下で待っていた里版の標志に、そっくり入れ替わる時刻。標志は、ここから流れ始める。*/
export const LOGO = REVEAL + 1.3;
export const END = REVEAL + 2.6;

/** 標志がめくれる間（秒）：1 枚ずつ見分けられる速さから、だんだん速く、最後の 3 枚は、また 1 枚ずつ見える速さへゆるむ */
const [UNHURRIED, FASTEST, LAST_GAPS] = [0.36, 0.165, [0.2, 0.26, 0.34]];
const HURRIES = 0.9;
export interface Flip { at: number; /** 何番目の標志か。最後の 1 枚は、標志の数と同じ番号（SORA STUDIO） */ mark: number }

/** 標志のめくれる順。count 個の標志を、流れる順のまま何周でも繰り返し、最後に SORA STUDIO で止まる */
export function flips(count: number): Flip[] {
  const gaps = [...LAST_GAPS];
  let left = LANDS - FLIP_FROM - LAST_GAPS.reduce((sum, gap) => sum + gap, 0);
  const early: number[] = [];
  for (let gap = UNHURRIED; left > 0; gap = Math.max(FASTEST, gap * HURRIES)) {
    early.push(gap);
    left -= gap;
  }
  // はみ出した分は、みんなで少しずつ縮めて、ちょうど LANDS で止まるようにする
  const total = early.reduce((sum, gap) => sum + gap, 0);
  gaps.unshift(...early.map(gap => gap * (1 + left / total)));
  let at = FLIP_FROM;
  return [...gaps, 0].map((gap, i) => {
    const flip = { at, mark: i < gaps.length ? i % count : count };
    at += gap;
    return flip;
  });
}

/** めくれる枚数（最後の SORA STUDIO を除く）。標志がこれより多いときは、この数だけ選んで渡す */
export const MOST_FLIPS = flips(1).length - 1;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const easeIn = (value: number, power = 2) => clamp(value) ** power;

/** 勢いが尽きたあとの、時間の進む速さと、そこまでゆるむのにかかる秒数 */
const SLOWEST = 0.2;
const SLOWS = 1.7;
/** 爆発してから、宇宙の中で過ぎた秒数。冷め始めると、かけらも星雲も一緒にゆっくりになり、里版の表紙の、静かな流れにつながる */
export function universeAge(now: number) {
  const past = now - COOLING;
  if (past <= 0) return now - BANG;
  const x = Math.min(1, past / SLOWS);
  return COOLING - BANG + past - (1 - SLOWEST) * ((x ** 3 - x ** 4 / 2) * SLOWS + Math.max(0, past - SLOWS));
}

/** ひびの先が、いま、真ん中からどこまで届いているか */
export function crackReach(now: number) {
  let reach = 0;
  for (const crack of CRACKS) {
    if (now < crack.at) break;
    reach += (crack.reach - reach) * (1 - (1 - clamp((now - crack.at) / CRACK_SECONDS)) ** 3);
  }
  return reach;
}

/** 画面が裂けてずれる強さ（0〜1）。ずれるだけで、明るさは点滅させない */
export function glitchAt(now: number) {
  let glitch = 0;
  const hit = (at: number, strength: number, seconds: number) => {
    if (now >= at && now < at + seconds) glitch = Math.max(glitch, strength * (1 - (now - at) / seconds));
  };
  for (const [i, { at }] of CRACKS.entries()) hit(at, 0.12 + 0.06 * i, 0.25);
  hit(BREAK, 0.7, 0.4);
  hit(STARE + 0.55, 0.2, 0.2);
  if (now >= RUSH && now < GONE + 0.35) glitch = Math.max(glitch, now < GONE ? 0.35 + 0.65 * clamp((now - RUSH) / RUSH_SECONDS) : 1 - (now - GONE) / 0.35);
  if (now > SUCK) for (let i = 0; i < 5; i++) hit(SUCK + 0.4 + i * 1.1, 0.35 + 0.08 * i, 0.38);
  hit(BANG + 0.04, 0.4, 0.4);
  return glitch;
}
