import type { Locale } from '../../content/interface-copy';
import { CHANTS } from '../../content/world-words/arcane';
import { GOLD, INK, INKS, TAU, arc, blob, brush, curve, dice, mix, ramp, type P } from './arcane-brush';
import { soundFX } from '../sound';
import { CRACK, struck, type Doodler } from './arcane-doodle';
import { RUNES, trace } from './arcane-glyphs';
import { between, hare, type Pose } from './arcane-hare';
import { WIDE } from './arcane-sheet';
import { pour } from './arcane-splash';

/**
 * 表紙の余白の、小さな魔法使い。「今撃つか。もう一節、唱えるか。」のわきで、ひとりで呪文を唱えている。
 * 1 節唱えるごとに、足もとの輪が 1 つ増える。押すと放つ：長く唱えたぶんだけ、大きくはじける。3 節そろうと、技の名前を叫び、勢いで帽子が飛ぶ。
 * 声は、指されて、耳を澄ましてもらっている間と、1 度放ったあとの次の呪文だけ。ひとりでには、しゃべらない
 */
const { sin, cos, PI, min, max, floor, random } = Math;
/** 唱え始めるまで・1 節の長さ・そのうち、輪を書いている間（秒）。声（0.7〜1.2 秒）の言い終わりに、書き終わりを合わせる */
const REST = 1.2, VERSE = 2.2, WRITE = 1.25;
/** 声のファイルの名前（public/audio/worlds/arcane/eggs/）。1 節ずつの -1〜-3 と、放つときに叫ぶ、技の名前の -name */
const VOICES = ['fire', 'water', 'thunder', 'wind'].map(it => [`${it}-1`, `${it}-2`, `${it}-3`, `${it}-name`]);
/** 指されてから、声が聞こえるようになるまで（通りすがりのマウスには話しかけない）と、書き始めに遅れて言い出してもよい長さ（秒） */
const HEED = 0.25, LATE = 0.3;
/** 輪がどこまで書けていれば、その節を唱え終えたことにするか（声は、もう言い終わっている） */
const DONE = 0.85;
/** 放つ前のひと呼吸・輪がはじけ終わるまで・帽子が落ちてくるまで */
const BRACE = 0.2, BURST = 0.55, HAT = 1.75;
/** 唱えた節の数ごとの、にじみの大きさ（画布の高さに対する割合）と、はねるしずくの数 */
const REACH = [0.035, 0.13, 0.235, 0.4], DROPS = [4, 12, 24, 46];
/** にじみに重ねる、しずくの色 */
const DYES = ['#e2703a', '#4f9db6', '#9270bf', '#70ad7c'] as const;

const POSES = {
  // 本を開いて、読み上げている
  read: { hip: [-3, 11, 9.6], chest: [1.5, 24, 7], head: [4, 36.5, 7.6], tail: [-12.6, 8.4, 3.8], ear: [1, 40.5, -9, 43, -14.5, 30], ear2: [2, 42, -10, 48, -20, 38], fore: [5, 24, 11, 18, 17, 19.5], fore2: [5, 26, 13, 21.5, 21, 21], hind: [-3, 7, 3, 2.6, 9, 1.4], hind2: [-2, 7, 5, 2.8, 11.5, 1.4] },
  // 前足をつき出して、放ったところ
  cast: { hip: [-4, 11, 9.8], chest: [3.5, 23.5, 7.2], head: [8, 35.5, 7.6], tail: [-13.6, 9.4, 3.8], ear: [4.5, 40, -8, 47, -20, 45.5], ear2: [6, 41.5, -7, 52, -20, 53.5], fore: [8, 25, 17, 29, 25, 32], fore2: [7, 27, 16, 33, 23, 38], hind: [-4, 7, 1, 2.6, 7, 1.4], hind2: [-3, 7, 5, 2.8, 12, 1.4] },
} satisfies Record<string, Pose>;

type Ctx = CanvasRenderingContext2D;
/** 頭の真ん中を 0 とした、つばの広い、先の折れた帽子。つばの先に、いま唱えている属性の火がともる */
function hat(ctx: Ctx, element: number, flame: number, sway: number) {
  const top: P[] = [[0, 5], [-0.6, 12], [-2.6, 19], [-7.5 - sway * 0.4, 24.5], [-14 - sway, 22.5 + sway * 0.5]];
  brush(ctx, curve([[-15.5, 2.2], [-6, 5.2], [5, 5.4], [16, 1.4]], 8), t => 0.5 + 2 * sin(PI * t) ** 0.7, INK, { seed: 21, hairs: 3, gap: 0.8 });
  brush(ctx, curve(top, 8), t => mix(7.6, 0.4, ramp(-0.15, 1.02, t)), INK, { seed: 22, hairs: 5, gap: 0.7 });
  brush(ctx, curve([[-7, 8.4], [0, 9.6], [6.8, 8.2]], 6), () => 1.5, GOLD, { seed: 23, gap: 0.6 });
  if (flame <= 0) return;
  const k = flame, [x, y] = [16.5, 2.4];
  brush(ctx, curve([[x, y - 0.4], [x + 0.5, y + 2.4 * k], [x - 0.4, y + 5 * k], [x + 1.4, y + 8.4 * k]], 5), t => k * 2.5 * sin(PI * min(1, 0.2 + t * 0.8)) ** 0.9, DYES[element], { seed: 24, gap: 0.7 });
}
/** 胸の前に開いた、魔導書 */
function book(ctx: Ctx, element: number, lift: number) {
  const quad = (points: readonly P[], color: string | null) => { ctx.save(); if (!color) ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = color ?? '#000'; ctx.beginPath(); points.forEach(([x, y]) => ctx.lineTo(x, y + lift)); ctx.closePath(); ctx.fill(); ctx.restore(); };
  for (const way of [-1, 1]) {
    const at = (u: number, v: number): P => [19 + way * u * 9.6, 15 + u * 3.4 + v * 11.6];
    quad([at(-0.04, -0.08), at(1.1, -0.08), at(1.1, 1.08), at(-0.04, 1.08)], INKS[element]);
    quad([at(0.05, 0.03), at(1, 0.03), at(1, 0.97), at(0.05, 0.97)], null);
    for (const v of [0.24, 0.45, 0.66, 0.84]) brush(ctx, [at(0.2, v), at(0.5, v + 0.01), at(0.84 - 0.16 * dice(v * 9 + way), v)].map(([x, y]) => [x, y + lift] as P), () => 0.36, INK);
  }
}
/** 1 節ごとの輪。i は何番目か、p は書き進み（0〜1）。真ん中が 0 */
function ring(ctx: Ctx, i: number, p: number, color: string) {
  if (p <= 0) return;
  const from = PI / 2 + i * 0.5, line = (r: number, w: number, own = color) => brush(ctx, arc(0, 0, r, from, -TAU * p, 40), t => w * (0.72 + 0.28 * sin(t * 9 + i)) * min(1, 0.3 + (p < 1 ? min(t, 1 - t) * 14 : 1)), own, { rough: 0.05, seed: 30 + i });
  const along = (many: number, put: (a: number, k: number) => void) => { for (let k = 0; k < many; k++) if (p > (k + 0.6) / many) put(from - TAU * (k + 0.5) / many, k); };
  if (i === 0) { line(37, 0.85); line(39.6, 0.32, GOLD); along(20, a => brush(ctx, [[cos(a) * 34.4, sin(a) * 34.4], [cos(a) * 36.4, sin(a) * 36.4]], () => 0.3, color)); }
  if (i === 1) {
    line(50.6, 0.5);
    along(13, (a, k) => { for (const stroke of trace(RUNES[(k * 5 + 2) % RUNES.length], 2)) brush(ctx, stroke.map(([x, y]) => { const u = x * 0.62, v = y * 0.62, r = 45.1 - v; return [cos(a) * r + sin(a) * u, sin(a) * r - cos(a) * u] as P; }), () => 0.42, color); });
  }
  if (i === 2) {
    line(60.5, 1.1); line(57.4, 0.32, GOLD);
    along(4, a => { const [x, y] = [cos(a) * 60.5, sin(a) * 60.5]; blob(ctx, x, y, 5.4, null, 3, 0.02); brush(ctx, arc(x, y, 4.4, 0, TAU, 14), () => 0.42, color); for (const turn of [0, PI / 2]) brush(ctx, [[x + cos(turn) * -3, y + sin(turn) * -3], [x, y], [x + cos(turn) * 3, y + sin(turn) * 3]], t => 0.8 * sin(PI * t) + 0.05, GOLD); });
  }
  // いま書いているペンの先
  if (p < 1) { const a = from - TAU * p, r = [37, 45.5, 60.5][i]; for (const turn of [0, PI / 2]) brush(ctx, [[cos(a) * r + cos(turn) * -3.6, sin(a) * r + sin(turn) * -3.6], [cos(a) * r, sin(a) * r], [cos(a) * r + cos(turn) * 3.6, sin(a) * r + sin(turn) * 3.6]], t => 0.9 * sin(PI * t), GOLD); }
}

interface Drop { a: number; far: number; size: number; long: number; seed: number }
const spray = (power: number): Drop[] => Array.from({ length: DROPS[power] }, () => ({ a: random() * TAU, far: 0.5 + 0.75 * random() ** 0.7, size: 0.9 + (1.4 + power * 1.5) * random() ** 2.6, long: 0.3 + 0.4 * random(), seed: random() * 99 }));

export const mage: Doodler = calm => {
  let element = 0, since = calm ? 99 : 0, cast = -1, power = 0, near = 0, size = 1;
  let drops: Drop[] = [], spilt = 0;
  // 声：指されている長さ・次の呪文を声に出すか・いま何節目まで言ったか・左右のどちらから聞こえるか
  let heard = 0, called = false, said = -1, pan = 0;
  const speak = (k: number, level = 1) => soundFX.playEgg(VOICES[element][k], { level, pan, vary: 0 });
  const written = (k: number) => max(0, min(1, (since - REST - VERSE * k) / WRITE));
  const next = () => { element = (element + 1) % 4; since = calm ? 99 : 0; cast = said = -1; soundFX.prepareEggs(VOICES[element]); };
  return {
    get sounds() { return ['cast', 'pop', 'pat', ...VOICES[element]]; },
    poke: ({ x, y, size: wide }) => {
      if (calm) { if (cast < 0) { cast = 9; power = 3; pour('top', x, y, size * REACH[2], element); soundFX.playEgg('cast', { level: 0.62 }); speak(3); } else next(); return; }
      if (cast >= 0) return;
      cast = 0;
      power = [0, 1, 2].filter(k => written(k) >= DONE).length;
      drops = spray(power);
      called = true;
      if (power === 3) speak(3);
      // 長く唱えたぶんだけ、深く、大きく響く。3 節そろったときは、技の名前が聞き取れるくらいに抑える。何も唱えていなければ、しずくが 1 つ落ちるだけ
      soundFX.playEgg(power ? 'cast' : 'pop', { level: [0.8, 0.38, 0.52, 0.62][power], rate: [0.8, 1.35, 1.12, 1][power], wait: power ? BRACE - CRACK : BRACE });
      spilt = element;
      const r = size * REACH[power];
      pour('top', x, y, r, element, { wait: BRACE, stay: 1 + power * 0.7 });
      // 3 節そろうと、まわりにも飛び散る
      for (let k = 0; k < power - 1; k++) { const a = random() * TAU; pour('top', x + cos(a) * r * 1.35, y + sin(a) * r * 1.2, wide * (0.22 + 0.3 * random()), element, { wait: BRACE + 0.12 + 0.1 * k, stay: 1.2 + power * 0.5 }); }
    },
    draw: ({ ctx, w, h, t, dt }, { near: over, locale }) => {
      size = h;
      since += cast < 0 ? dt : 0;
      near = calm ? Number(over) : near + (Number(over) - near) * (1 - Math.exp(-dt * 9));
      heard = over ? heard + dt : 0;
      // しばらく見えていなかったら（dt が 0 から始まる）、戻ったときに、いきなり話し出さない
      if (!dt) called = false;
      const verse = floor((since - REST) / VERSE);
      if (cast < 0 && !calm && since > REST && verse < 3 && verse !== said && since - REST - VERSE * verse < LATE && (called || heard > HEED)) {
        said = verse;
        // 紙が回って、よその章を読んでいる間は、画布が画面の近くに残っていても、声を出さない
        if (ctx.canvas.closest('.ac-stage[data-near]')) {
          const box = ctx.canvas.getBoundingClientRect();
          pan = 0.5 * max(-1, min(1, (box.left + box.width / 2) / innerWidth * 2 - 1));
          speak(verse);
        } else called = false;
        if (verse === 2) called = false;
      }
      if (cast >= 0 && !calm) { if (power === 3 && struck(cast, cast + dt, HAT)) soundFX.playEgg('pat', { rate: 1.4 }); cast += dt; if (cast > HAT + 0.9 + power * 0.4) next(); }
      const fired = cast - BRACE, u = h / 470, thrown = cast < 0 ? 0 : ramp(BRACE - 0.06, BRACE + 0.06, cast) * (1 - ramp(0.75, 1.25, cast)), brace = cast < 0 ? 0 : ramp(0, BRACE, cast) * (1 - ramp(BRACE, BRACE + 0.1, cast));
      const nod = cast < 0 && since > REST && since < REST + VERSE * 3 ? sin(since * 11) * 0.5 : 0, breath = sin(t * 1.7) * 0.35, color = INKS[element];
      ctx.save();
      ctx.translate(w / 2, h / 2);
      say(ctx, locale, element, written, calm ? Number(cast >= 0) : max(0, fired), u);
      // 紙に散る、しずく
      if (fired > 0 && !calm) for (const d of drops) {
        const p = min(1, fired / d.long), out = 1 - (1 - p) ** 2.4, r = h * REACH[power] * d.far * out, back = r - h * 0.05 * (1 - p), fade = 1 - ramp(1.6 + power * 0.5, 3 + power * 0.4, fired + d.long);
        ctx.globalAlpha = fade * 0.8;
        if (p < 1) brush(ctx, [[cos(d.a) * back, sin(d.a) * back], [cos(d.a) * (r + back) / 2, sin(d.a) * (r + back) / 2], [cos(d.a) * r, sin(d.a) * r]], q => d.size * u * 1.2 * q, DYES[spilt]);
        else { blob(ctx, cos(d.a) * r, sin(d.a) * r, d.size * u * 1.35, INKS[spilt], d.seed, 0.12); blob(ctx, cos(d.a) * r, sin(d.a) * r, d.size * u * 1.35 - 0.7, null, d.seed, 0.12); ctx.globalAlpha = fade * 0.5; blob(ctx, cos(d.a) * r, sin(d.a) * r, d.size * u * 1.35 - 0.4, DYES[spilt], d.seed, 0.12); }
      }
      ctx.globalAlpha = 1;
      // うさぎは、ページの真ん中のほう（左）を向く。輪の真ん中を 0 にする
      ctx.scale(-u, -u);
      const spread = cast < 0 || calm ? 1 : mix(1 - 0.1 * brace, 2.1, 1 - (1 - min(1, max(0, fired) / BURST)) ** 3), gone = calm ? Number(cast >= 0) : ramp(0.1, BURST, fired);
      if (gone < 1) for (let i = 0; i < 3; i++) { const p = written(i); if (p <= 0) continue; ctx.save(); ctx.globalAlpha = 1 - gone; ctx.scale(spread * (1 + 0.12 * i * (spread - 1)), spread * (1 + 0.12 * i * (spread - 1))); ctx.rotate((i % 2 ? 1 : -1) * t * 0.07); ring(ctx, i, p, color); ctx.restore(); }
      ctx.translate(-2, -27);
      const pose = between(POSES.read, POSES.cast, thrown);
      pose.chest[1] += breath - brace * 2;
      pose.head[1] += breath * 1.4 + nod - brace * 3;
      // 指されると、耳が立つ
      pose.ear[3] += near * 7; pose.ear[5] += near * 15 + nod; pose.ear2[3] += near * 7; pose.ear2[5] += near * 13 - nod;
      pose.fore[5] += nod * 0.6;
      hare(ctx, pose, { halo: 2, color: null });
      hare(ctx, pose, { parts: ['ear2', 'body'] });
      if (thrown < 0.5) book(ctx, element, breath + nod * 0.5 - brace * 2);
      ctx.save();
      // 帽子。3 節そろえて放つと、宙で 1 回転して、頭に戻る
      const fly = cast < 0 || calm ? 0 : min(1, max(0, fired) / (HAT - BRACE)), high = [0, 2, 7, 46][power] * 4 * fly * (1 - fly), dropped = power === 3 && fly >= 1 ? 1 - ramp(HAT, HAT + 0.7, cast) : 0;
      ctx.translate(pose.head[0], pose.head[1] + high - dropped * 3.4);
      ctx.rotate((power === 3 ? -TAU * ramp(0, 1, fly) : 0) - 0.05 + brace * 0.12);
      hat(ctx, element, cast < 0 ? 0.55 + 0.45 * near + 0.12 * sin(t * 5.3) + 0.12 * [0, 1, 2].filter(k => written(k) >= DONE).length : 1 - ramp(BRACE, BRACE + 0.1, cast), sin(t * 1.3) * 0.8 + thrown * 3);
      ctx.restore();
      hare(ctx, pose, { parts: ['ear'] });
      ctx.restore();
    },
  };
};

/** 唱えた言葉。1 節ずつ、うさぎの前に書かれ、放つと、ほどけて飛んでいく。窓の幅が狭くて、大きな陣にかかるときは、輪の下に書く */
function say(ctx: Ctx, locale: Locale, element: number, written: (k: number) => number, fired: number, u: number) {
  const size = max(15, 15.5 * u), family = getComputedStyle(ctx.canvas).fontFamily, lines = CHANTS[locale][element];
  ctx.save();
  ctx.font = `${locale === 'en' ? 400 : 700} ${size}px ${family}`;
  ctx.fillStyle = INKS[element];
  // うさぎの左に、言葉を書ける幅。大きな陣か（横長の画面）、窓の端か（縦長の画面。場所は styles/world-arcane-eggs.css）までの間
  const room = WIDE.matches ? innerWidth * 0.44 - innerHeight * 0.58 - 15 : innerWidth >= innerHeight * 1.25 ? 120 : innerWidth / 2 + 30 - 72 * u;
  const wide = lines.map(line => ctx.measureText(line).width), beside = max(...wide) < room;
  lines.forEach((line, k) => {
    const p = written(k), all = [...line];
    if (p <= 0) return;
    let x = beside ? -72 * u - wide[k] : -wide[k] / 2;
    const y = beside ? (k - 1) * size * 1.62 - 6 * u : 70 * u + (k + 1) * size * 1.45;
    all.forEach((char, i) => {
      const own = ramp(i / all.length, (i + 1.6) / all.length, p * 1.35), off = min(1, fired * (1.7 + dice(i + k * 7)));
      ctx.globalAlpha = own * (1 - off);
      if (own > 0 && off < 1) ctx.fillText(char, x - off * size * (1 + 3 * dice(i * 3 + k)), y + off * size * (dice(i + k * 5) * 4 - 2));
      x += ctx.measureText(char).width;
    });
  });
  ctx.restore();
}
