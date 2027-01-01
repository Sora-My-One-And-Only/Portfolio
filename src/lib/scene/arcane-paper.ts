import { LOCALES, type Locale } from '../../content/interface-copy';
import { circle } from './arcane-circle';
import './arcane-bolt';
import { BAND, stepDial, wheel } from './arcane-dial';
import { SLOTS, inker, type Batch, type Leaf, type Words } from './arcane-ink';
import { names, stars, verse } from './arcane-letters';
import { drawnTimes, pages, restless, slots, spotsNow, stepNotes } from './arcane-notes';
import { painter, type Seen } from './arcane-plates';
import { CALM, CHAPTERS, FLOW, asideAt, blend, glue, home, lookAt, sheet, smooth, strength, type Piece, type Sheet, type View } from './arcane-sheet';
import { spilling, stepSplashes } from './arcane-splash';
import { SWEEP, brushing } from './arcane-sweep';
import { SPOTS, WASH } from './arcane-wash';
import { stepWind, whirl, wind } from './arcane-wind';
import { bare, finishOf, SCENE_HEAD } from './kit';
import type { SceneSpec } from './runner';

/**
 * うしろにずっとある、1 枚の紙。紙の地 → 水彩 → 墨と金の線、の順に重ねる。
 * 章に近づくと、その区画の陣と呪文が、目の前で書かれていき、色がにじむ。一度書いたものは、戻っても消えない。
 * お礼で遠ざかりきると、呪文が放たれる：4 つの色が紙いっぱいに流れ出し、線だけが、ろうで書いたように白く残る。
 * 縦に流れる画面では、紙は章ごとに分かれていて、画面には、上と下の 2 枚までがかかる（arcane-sheet.ts の Piece）
 */

/** 書き終わるまでの秒数と、色がにじみきるまでの秒数 */
const WRITE = [3.6, 4.2], SOAK = 3.4, FLOOD = 3.2;

/** いまの様子。bake が毎コマ決めて、uniforms が渡す */
const now_ = {
  view: null as Sheet | null, scale: 1, size: [2, 2] as readonly number[], clock: 0, dt: 0, aside: 0,
  drawn: new Float32Array(SLOTS), wet: new Float32Array(5), flood: 0, spin: new Float32Array(4), spots: [] as ReturnType<typeof spotsNow>,
  /** 画布の上の端から、画面の上の端まで（px）と、線を引き直した回数 */
  lift: 0, times: -1,
  /** 輪が回っている・絵が描かれている途中か。その間は、間引かずに描く */
  busy: false, tick: 0,
  /** 手紙が、竜に折られて、いなくなっているか */
  away: false,
};
/** 絵を掛ける章と、部品の名前（data-ink） */
const HUNG: readonly (readonly [number, string])[] = [[2, 'plate'], [3, 'cover']];

/** お礼で放った呪文を、もう一度、放つ前へ戻しておく。輪の上のうさぎが、ひと回りする間（arcane-lap.ts） */
export const encore = { held: false };
/** 放たれた色が、どこまで広がったか（0〜1）。章の文字を白くする時を、これに合わせる（useSheet.ts） */
export const flooded = () => now_.flood;

const { min, max, exp } = Math;

/** いま画面にかかっている紙と、その内側（標志を囲む輪と、斜めの陣）を、どれだけ見せるか。縦に流れる画面の章では、呪文の帯だけを見せる */
function split(view: Sheet): (Piece & { core: number })[] {
  if (!view.pieces || now_.aside > 0.001) return [{ ...view, of: 5, from: 0, core: view.wide ? 1 : 1 - smooth(now_.aside) }];
  return view.pieces.map(piece => ({ ...piece, core: piece.of === 0 || piece.of === 5 ? 1 : 0 }));
}

function step(clock: number, chapter: number, aside: number) {
  const dt = min(0.1, max(0, clock - now_.clock)), calm = CALM.matches, seen = sheet();
  now_.clock = clock;
  now_.dt = dt;
  now_.aside = aside;
  const view: Sheet = aside > 0.001 ? { ...seen, ...blend(seen, asideAt(chapter), smooth(aside)) } : seen, { at } = seen;
  now_.view = view;
  const { drawn, wet, spin } = now_;
  // 縦に流れる画面では、章の頭が見えてきたら、着いたことにする
  const came = (i: number, share: number, ahead: number) => (seen.tops ? seen.tops[i] < innerHeight * share : at > i - ahead);
  for (let i = 0; i < 5; i++) {
    const due = i === 0 || came(i, 0.94, 0.6) || (aside > 0.5 && Math.round(chapter) === i);
    // 通りすぎた章は、急いで書き終える
    if (due && drawn[i] < 1) drawn[i] = calm ? 1 : min(1, drawn[i] + dt / WRITE[i ? 1 : 0] * (at > i + 0.4 ? 3 : 1));
    // 4 つの色は、表紙の四隅から、先に少しだけのぞかせておく。目次を指すと、その章の色が広がる。線が書かれ始めたら、にじみきる
    const soaks = drawn[i] > 0.12 ? 1 : 0.68 + 0.3 * (i ? slots[0][i] : 0);
    if (wet[i] < soaks) wet[i] = calm ? soaks : min(soaks, wet[i] + dt / SOAK * (at > i + 0.4 ? 2 : 1));
  }
  const free = at > 4.97 && aside < 0.5 && !(seen.leap && seen.leap.done < 0.9) && !encore.held;
  now_.flood = calm ? (at > 4.5 ? 1 : 0) : free ? min(1, now_.flood + dt / FLOOD) : max(0, now_.flood - dt / 0.8);
  spin[1] = calm ? 0 : clock * 0.022;
  spin[3] = free ? spin[3] + dt * 0.03 * smooth(now_.flood) : spin[3] * exp(-dt * 3.2);
  if (Math.abs(spin[3]) < 0.0004 && !free) spin[3] = 0;
  stepNotes(dt, i => came(i, 0.8, 0.42), calm);
}

export const ARCANE_PAPER: SceneSpec = {
  // 線がくっきり見えるよう、ふつうの景色より細かく描く
  pixels: 3_300_000,
  load: bare,
  // 離れた章へ飛んでいる間も、値が動いているように渡す（動いていないと、描く回数を減らされて、文章とずれる）
  place: () => { const { at, leap } = sheet(), sway = now_.busy || spilling() || now_.away !== wind.away || now_.times !== drawnTimes.count || (CALM.matches && restless()) ? 0.0006 * (++now_.tick % 2 ? 1 : -1) : 0; return (leap ? leap.from + (at - leap.from) * leap.done : at) + sway; },
  bake: gl => {
    const again = () => { now_.busy = true; }, ink = inker(gl), plates = painter(gl, again), pen = circle(), round = wheel(ink), storm = whirl(ink);
    let whole: Batch | null = null, verses: Words | null = null, titles: Words | null = null, notes: Batch[] = [], spoken = '';
    /** 言語が替わったら、輪の呪文と、作品の輪の名前も書き直す */
    const speak = (locale: Locale) => {
      spoken = locale;
      const late = () => spoken !== locale || gl.isContextLost();
      void verse(locale).then(({ letters, stars: all, atlas }) => {
        if (late()) return;
        verses = ink.letter(letters, atlas, verses);
        const own = circle();
        stars(own, all);
        if (whole) ink.drop(whole);
        whole = ink.lines(own);
        again();
      });
      void names(locale, BAND.at, BAND.tall).then(({ letters, atlas }) => { if (late()) return; titles = ink.letter(letters, atlas, titles); again(); });
    };
    return {
      ready: ink.ready,
      draw: (_, moment, size) => {
        const canvas = gl.canvas as HTMLCanvasElement, scale = size[1] / canvas.clientHeight, locale = LOCALES.find(id => document.documentElement.lang.startsWith(id)) ?? 'ja';
        step(moment.clock, moment.chapter, moment.aside);
        const view = now_.view!, lift = now_.lift = glue(canvas), up = <T extends View>(at: T): T => (lift ? { ...at, y: at.y + lift } : at);
        now_.scale = scale;
        now_.size = size;
        whole ??= ink.lines(pen);
        if (locale !== spoken) speak(locale);
        if (now_.times !== drawnTimes.count) {
          now_.times = drawnTimes.count;
          notes.forEach(ink.drop);
          notes = pages.map(page => ink.lines(page.pen));
        }
        const main = document.getElementById('top') !== null, shown = (i: number) => (main ? strength(i, view) * (1 - smooth(now_.aside * 1.35)) : 0);
        now_.spots = main ? spotsNow(view, shown) : [];
        wind.mail.grown = 0;
        const circle_ = { lines: whole, words: verses, drawn: now_.drawn, base: 820, spin: now_.spin }, papers = split(view);
        const leaves: Leaf[] = papers.map((paper, i) => ({ ...circle_, view: up(paper), core: paper.core, clip: papers[1] && (i ? [papers[1].from + lift, 1e6] : [0, papers[1].from + lift]) }));
        // 見せないときは、書いた順を逆にたどって、線が引いていく
        CHAPTERS.forEach((_id, i) => {
          const far = shown(i);
          if (far <= 0 || !notes[i]) return;
          const own = up(lookAt(i, view)), base = view.wide ? home(i).unit : FLOW, drawn = far < 1 ? slots[i].map(t => t * far) : slots[i], { dial, whirl: gale, letter } = pages[i].boxes;
          leaves.push({ lines: notes[i], view: own, drawn, base });
          // 章の中で、ひとりでに動くもの：作品の輪と、連絡先の風
          if (dial) leaves.push(round(own, dial, titles, drawn, base));
          if (gale) leaves.push(...storm(own, gale, letter, drawn, base, moment.clock));
        });
        const seen: Seen[] = HUNG.filter(([i, kind]) => shown(i) > 0.5 && pages[i].boxes[kind])
          .map(([i]) => ({ i, view: up(lookAt(i, view)) })), dt = now_.dt, calm = CALM.matches;
        const boxOf = (i: number) => pages[i].boxes[HUNG.find(([k]) => k === i)![1]], insight = (i: number) => { const box = boxOf(i); return view.wide || !box || lookAt(i, view).y + box.y * FLOW < innerHeight * 0.86; };
        const painting = plates.step(dt, calm, i => slots[i][0] > 0.3 && insight(i), boxOf), key = plates.key();
        const turning = stepDial(dt, calm), blowing = stepWind(dt, calm);
        stepSplashes();
        now_.away = wind.away;
        now_.busy = turning || blowing || painting || brushing() !== null;
        return { ink: ink.draw(leaves, size, scale, seen.length ? { key, draw: () => plates.lines(seen, size, scale) } : undefined), plates: plates.paint(seen, size, scale, key) };
      },
    };
  },
  uniforms: (put, gl) => {
    const { view, scale, size, wet, flood, aside, spots, lift } = now_, front = brushing();
    if (!view) return;
    const papers = split(view), [over, under = over] = papers, freed = smooth(flood), here = Math.round(view.at), lie = ({ x, y, turn, unit }: View) => [x * scale, (y + lift) * scale, turn, unit * scale] as const;
    gl.uniform2f(put('extent'), size[0], size[1]);
    gl.uniform4f(put('over'), ...lie(over));
    gl.uniform4f(put('under'), ...lie(under));
    gl.uniform3f(put('seam'), papers[1] ? (under.from + lift) * scale : 1e6, over.core, under.core);
    gl.uniform2f(put('flood'), over.of === 5 ? freed : 0, under.of === 5 ? freed : 0);
    // 縦に流れる画面では、紙の地のむらを、章ごとに分けず、ページぜんたいで 1 枚につなぐ
    gl.uniform3f(put('grained'), scrollY - lift, 1 / scale / FLOW, view.wide ? 0 : 1);
    gl.uniform2f(put('pane'), lift * scale, innerHeight * scale);
    // 絵の具は、はじめは早く、だんだんゆっくり広がる
    gl.uniform1fv(put('wet'), wet.map(t => 1 - (1 - t) ** 2.2));
    gl.uniform1f(put('fade'), aside * (view.wide ? 1 : 0.6));
    gl.uniform2f(put('sweep'), front ?? 0, front === null ? -1 : here >= 1 && here <= 4 ? here - 1 : 4);
    gl.uniform4f(put('mail'), wind.mail.x * scale, wind.mail.y * scale, wind.mail.w * scale, wind.mail.h * scale);
    gl.uniform2f(put('kept'), wind.mail.turn, wind.mail.grown);
    gl.uniform1i(put('spots'), spots.length);
    if (!spots.length) return;
    gl.uniform4fv(put('spot'), spots.flatMap(s => [s.x * scale, (s.y + lift) * scale, s.w * scale, s.h * scale]));
    gl.uniform4fv(put('stain'), spots.flatMap(s => [s.dye + s.faint * 0.98, s.turn, s.seed, s.grown]));
  },
  scene: `${SCENE_HEAD}
uniform sampler2D ink, plates;
uniform vec2 extent;
/** 紙の見え方（真ん中の x・y と、向き、1 の長さ）。縦に流れる画面では、seam.x より下が、次の章の紙になる。seam の残りは、それぞれの、内側の濃さ */
uniform vec4 over, under; uniform vec3 seam, grained; uniform vec2 flood, pane;
uniform float wet[5], fade;
uniform int spots;
/** 手紙の場所と、向き・見えている濃さ。ここには、にじみをかけず、紙の白を残す */
uniform vec4 mail; uniform vec2 kept;
uniform vec4 spot[${SPOTS}], stain[${SPOTS}];
${WASH}${SWEEP}
/** 墨の色：墨・（金）・火・水・雷・風・青緑 */
const vec3 INK[7] = vec3[7](vec3(0.145, 0.180, 0.182), vec3(0.0), vec3(0.545, 0.150, 0.095), vec3(0.150, 0.300, 0.440), vec3(0.335, 0.215, 0.490), vec3(0.165, 0.365, 0.280), vec3(0.090, 0.300, 0.345));

/** 章の部品の下のにじみ。stain は、絵の具の番号（小数の所は、乾いて薄くなった度合い）・向き・形の癖・広がり */
vec3 stains(vec2 p) {
  vec3 all = vec3(0.0);
  for (int i = 0; i < spots; i++) {
    vec4 s = spot[i], k = stain[i];
    vec2 d = turn(k.y) * (p - s.xy), e = d / s.zw;
    if (dot(e, e) > 3.2) continue;
    // 縁のゆれは、短いほうの幅に合わせる
    vec2 m = d / min(s.z, s.w);
    float grain = fbm(m * 0.9 + k.z), edge = 1.02 * sqrt(min(1.0, k.w * 1.25)) - length(e) - (fbm(m * 1.35 + k.z + 20.0) - 0.45) * 0.62 - (noise(m * 5.0 + k.z) - 0.5) * 0.07;
    all += dye(int(k.x), grain) * pool(edge, 0.022, smoothstep(0.2, 0.8, grain)) * 0.30 * min(1.0, 0.35 + k.w) * (1.0 - fract(k.x) / 0.98);
  }
  return all;
}

void main() {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * extent;
  bool low = p.y > seam.x;
  vec4 lie = low ? under : over;
  float core = low ? seam.z : seam.y, freed = low ? flood.y : flood.x;
  vec2 q = turn(lie.z) * (p - lie.xy) / lie.w, g = grained.z > 0.5 ? p * grained.y + vec2(0.0, grained.x / ${FLOW}.0) : q;
  // 紙の地。大きくゆるやかな、すき込みのむらだけ
  float slow = fbm(g * 0.55 + 3.0), cloud = fbm(g * 2.1 + 17.0);
  vec3 sheet_ = PAPER * (1.0 + 0.030 * (cloud - 0.5)) * mix(vec3(1.0), vec3(0.985, 0.962, 0.922), smoothstep(0.45, 0.80, slow));
  // 左上からの、やわらかな光
  sheet_ *= 1.012 - 0.050 * smoothstep(0.1, 1.5, uv.x * 0.7 + (1.0 - uv.y) * 0.8);

  vec2 m = abs(turn(kept.x) * (p - mail.xy)) / max(mail.zw, vec2(1.0));
  float white = kept.y * smoothstep(1.006, 0.994, max(m.x, m.y));
  vec3 c = sheet_ * (1.0 + 0.025 * white) * exp(-washes(q, wet, freed, core, smoothstep(-0.5, 0.0, (p.y - lie.y) / lie.w)) - stains(p) * (1.0 - 0.94 * white));
  vec4 mark = texture(ink, uv), laid = texture(plates, uv);
  float r = length(q), wax = smoothstep(0.0, 0.25, freed * 3.0 - r + 0.1) * smoothstep(0.575, 0.62, r), uneven = noise(q * 26.0);
  // 章に掛けた絵。線の上に、濃く置いた絵の具。放つときは、流れ出した色にのまれて、下書きの線だけが残る
  laid *= 1.0 - wax;
  c = c * (1.0 - laid.a) + laid.rgb;
  mark.rgb *= 1.0 - laid.a;
  // 墨の線。放ったあとは、ろうをはじいて白く残る
  vec3 pale = mix(vec3(1.0, 0.985, 0.945), sheet_, 0.2);
  c = mix(c, mix(INK[0], pale, wax), mark.r * (0.88 + 0.12 * uneven));
  c = mix(c, mix(INK[clamp(int(mark.a * 8.0 + 0.5), 0, 6)], pale, wax), mark.b * (0.86 + 0.14 * uneven));
  // 金泥。紙を回すと、照る所が動く
  float shine = 0.5 + 0.5 * sin(q.x * 6.0 + q.y * 4.6 + lie.z * 5.0 + noise(q * 3.0) * 3.0);
  c = mix(c, mix(vec3(0.62, 0.45, 0.17), vec3(0.87, 0.71, 0.38), shine * shine), mark.g * 0.95);
  // 専用ページの文章のうしろでは、薄くする
  c = mix(c, sheet_, 0.78 * fade);
  c *= exp(-swept(p - vec2(0.0, pane.x), vec2(extent.x, pane.y)));
  color = vec4(c, 1.0);
}`,
  finish: finishOf({}),
};
