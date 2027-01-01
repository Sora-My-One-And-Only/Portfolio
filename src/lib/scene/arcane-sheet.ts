/**
 * ARCANE CHRONICLE の世界の、1 枚の大きな紙。真ん中に標志があり、4 つの章は、まわりの 4 つの区画（火・水・雷・風）に、それぞれの向きで書いてある。
 * 画面は、その紙のどこかを見ている。章を読み進めるたびに、輪に字を書く人がするように、紙を 90 度回す。お礼で遠ざかると、読んできたものが 1 つの魔法陣だったと分かる。
 * うしろの絵（arcane-paper.ts）と、章の部品（components/worlds/arcane/useSheet.ts）が、同じ場所を見る。
 * 縦に流れる画面（スマホ・タブレット・動きを減らす設定）では、下へ続く長い紙になる：章の頭ごとに、その章の呪文を書いた帯が、アーチになってかかる
 */

/** 章の並び。1〜4 番目が、火・水・雷・風の区画 */
export const CHAPTERS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'] as const;

/** 広い画面では、紙を回して読む。styles/world-arcane-sections.css と world-arcane-flow.css（こちらは裏返し）の @media と、同じ条件にする */
export const WIDE = matchMedia('(min-width: 1240px) and (min-height: 600px) and (min-aspect-ratio: 8/5) and (prefers-reduced-motion: no-preference)');
export const CALM = matchMedia('(prefers-reduced-motion: reduce)');

/** 紙を 90 度回しきるまでと、最後に遠ざかりきるまでの、スクロールの長さ（画面の高さに対する割合）。CSS の --turn・--leave とそろえる */
export const TURN = 1.3;
export const LEAVE = 1.7;

/** 紙の上の長さは、章を読む大きさでの、画面の高さを 1 とする。大きな輪の内側・字の列・外側と、いちばん外の金の線 */
export const RING = { inner: 2.052, verse: 2.153, outer: 2.254, rim: 2.41 };
/** 章を読んでいるとき、画面の右の端に来る所 */
const EDGE = 2.33;
/** 表紙の縮尺 */
const COVER = 0.8;
/** 縦に流れる画面で、章の中の線を描くときの、紙の 1 の長さ（px） */
export const FLOW = 900;
/** 縦に流れる画面での、画布の上下の余り（px）。指で勢いよく送っても、画布の外が見えないようにする。CSS の .world-scene の高さとそろえる */
export const SPARE = 120;
/** 標志の幅は、紙の 1 の、どれだけにあたるか。標志の真ん中と、陣の真ん中のずれも、同じ目もりで */
const MARK = { wide: 0.825, down: 0.0275 };

const { min, max, PI, sin, cos, floor, abs } = Math;
export const unit = (v: number) => min(1, max(0, v));
export const smooth = (v: number) => { const t = unit(v); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** スクロールバーを除いた、画面の幅 */
const wide = () => document.body.clientWidth;

/** 紙の見え方。x・y は、陣の真ん中が画面のどこにあるか（px）、turn は紙の向き（ラジアン。時計回り）、unit は紙の 1 が何 px か */
export interface View { x: number; y: number; turn: number; unit: number }

/** 章を読んでいるときの見え方。i は章の番号 */
export function home(i: number, w = wide(), h = innerHeight): View {
  if (i === 0) return { x: w / 2, y: h * 0.5, turn: PI / 2, unit: h * COVER };
  if (i === 5) return { x: w - h * 0.5 - w * 0.035, y: h * 0.5, turn: -1.5 * PI, unit: h * 0.94 / (2 * RING.rim) };
  return { x: w - EDGE * h, y: h / 2, turn: (1 - i) * PI / 2, unit: h };
}

/** 見え方を、a から b へ動かす。大きさが変わるときは、まっすぐ引いていくように、場所も合わせる。回している間は、少しだけ紙から離れる */
function travel(a: View, b: View, e: number, w: number, h: number): View {
  const size = a.unit * (b.unit / a.unit) ** e, k = abs(a.unit - b.unit) < 1 ? e : (a.unit - size) / (a.unit - b.unit);
  const off = 1 - 0.17 * sin(PI * e) * min(1, abs(a.turn - b.turn) / (PI / 2));
  return { x: w / 2 + (mix(a.x, b.x, k) - w / 2) * off, y: h / 2 + (mix(a.y, b.y, k) - h / 2) * off, turn: mix(a.turn, b.turn, e), unit: size * off };
}
/** 2 つの章の間。t は 0〜1 */
const between = (i: number, t: number, w: number, h: number) => travel(home(i, w, h), home(i + 1, w, h), mix(t, smooth(t), 0.6), w, h);

/** 縦に流れる画面での、章 1 つ分の紙。of は章の番号で、from は、その紙が始まる高さ（画面の px） */
export interface Piece extends View { of: number; from: number }
export interface Sheet extends View {
  /** いまの章（表紙が 0、お礼が 5）。章と章の間は、間の数になる */
  at: number;
  wide: boolean;
  /** 離れた章へ、いちどに移っている間：もといた章と、どこまで進んだか（0〜1） */
  leap?: { from: number; done: number };
  /** 縦に流れる画面だけ：いま画面にかかっている章の紙（上から順に、2 枚まで）と、章の頭の高さ */
  pieces?: readonly Piece[];
  tops?: readonly number[];
  lefts?: readonly number[];
}

let measuredAt = -1;
let position = NaN;
let seen: Sheet = { at: 0, wide: WIDE.matches, ...home(0) };
/** 飛び始めた所と時刻 */
let leap: { view: View; at: number; since: number; long: number } | null = null;
/** 1 コマの間は、同じ時刻になる時計。紙の絵と、章の部品を、ずらさないため */
const frameTime = () => Number(document.timeline.currentTime ?? performance.now());

/** いまの見え方。専用ページを開いていて、章がない間は、最後に見ていた所のまま */
export function sheet(): Sheet {
  // 章の配置、絵の具、文字の更新は同じ一組の座標を見る。glue の書き込み後には再測定しない。
  const time = frameTime();
  if (measuredAt === time && position === scrollY) return seen;
  const rects = CHAPTERS.map(id => document.getElementById(id)?.getBoundingClientRect());
  const top = rects.map(r => r?.top), w = wide(), h = innerHeight;
  if (top.some(y => y === undefined)) return seen;
  measuredAt = time;
  position = scrollY;
  const y = top as number[];
  if (!WIDE.matches) { leap = null; return seen = { ...flow(y, w, h), lefts: rects.map(r => r!.left) }; }
  let at = 0;
  for (let i = 1; i < 6; i++) at += unit(1 - y[i] / (h * (i === 5 ? LEAVE : TURN)));
  const i = min(4, floor(at)), view = at === i ? home(i, w, h) : between(i, at - i, w, h);
  // 目次や Tab で、いちどに離れた章へ飛んだとき：間の章をぜんぶ回らず、近いほうへ紙を回して、まっすぐ着く
  if (seen.wide && abs(at - seen.at) > 0.8) {
    const turn = seen.turn - 2 * PI * Math.round((seen.turn - view.turn) / (2 * PI));
    leap = { view: { ...seen, turn }, at: seen.leap ? seen.leap.from : seen.at, since: time, long: 820 + 460 * abs(turn - view.turn) / PI + 330 * abs(Math.log(view.unit / seen.unit)) };
  }
  if (leap && time - leap.since >= leap.long) leap = null;
  if (!leap) return seen = { at, wide: true, ...view };
  const done = smooth((time - leap.since) / leap.long);
  return seen = { at, wide: true, leap: { from: leap.at, done }, ...travel(leap.view, view, done, w, h) };
}

/** 章の書きこみを、いまどれだけ見せるか（0〜1）。表紙の両脇には、作品と連絡先の書きこみがかかるので、読んでいる章ととなりの章だけにする。遠ざかったら、ぜんぶ見せる */
export function strength(i: number, { at, leap, tops }: Sheet) {
  // 縦に流れる画面では、画布にかかっている章だけ
  if (tops) return tops[i] < innerHeight + SPARE && (tops[i + 1] ?? innerHeight) > -SPARE ? 1 : 0;
  if (i === 0) return 1;
  const near = (from: number) => (from > 4 || abs(from - i) < 1.02 ? 1 : 0);
  return leap ? mix(near(leap.from), near(at), smooth(leap.done * 1.5 - 0.35)) : near(at);
}

/** 縦に流れる画面で、章の頭にかかる帯のアーチ。turn は、その章の区画が真上に来る向き。題名をその下から始める余白は、CSS の --arch */
function arch(i: number, top: number, w: number): View {
  const size = w < 700 ? w * 0.72 : min(w * 0.52, 560, max(document.documentElement.clientHeight * 0.56, w * 0.36));
  return { x: w / 2, y: top + 10 + RING.rim * size, turn: (1 - i) * PI / 2 - PI / 2, unit: size };
}

/** 専用ページのうしろの見え方。輪の帯が、画面の右の端に、少しだけかかる（縦に流れる画面では、ページの頭のアーチ）。at は、章の番号（間の数にもなる） */
export function asideAt(at: number): View {
  const w = wide(), h = innerHeight, i = min(4, floor(at));
  if (!WIDE.matches) return arch(Math.round(at), -scrollY, w);
  const it = at === i ? home(i, w, h) : between(i, at - i, w, h);
  // 横に長い窓では、左に表紙の陣まで見えて、文章のうしろがうるさくなる。帯の内側の線は動かさずに、紙を大きくして、陣を窓の外へ出す
  const line = w - h * 0.158, size = max(1, line / h / (RING.inner - 0.45));
  return { ...it, x: line + (it.x + h * 0.12 - line) * size, y: h / 2 + (it.y - h / 2) * size, unit: it.unit * size };
}
/** 2 つの見え方の間 */
export const blend = (a: View, b: View, t: number): View => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), turn: mix(a.turn, b.turn, t), unit: mix(a.unit, b.unit, t) });

/** 章 1 つ分の紙の見え方。表紙とお礼では、CSS が置いた場所（標志と、陣の場所取り）に合わせる */
function pieceOf(i: number, top: number, w: number): Piece {
  const kept = (view: View) => ({ ...view, of: i, from: top }), box = i === 0 || i === 5 ? document.querySelector(i ? '.ac-disc' : '.ac-mark')?.getBoundingClientRect() : null;
  if (!box) return kept(arch(i, top, w));
  const size = i ? box.width / (2 * RING.rim) : box.width / MARK.wide;
  return kept({ x: box.left + box.width / 2, y: box.top + box.height / 2 + (i ? 0 : MARK.down * size), turn: i ? -1.5 * PI : PI / 2, unit: size });
}
/** 縦に流れる画面の、いまの見え方。章は、頭が画面の真ん中あたりまで来たら、着いたことにする */
function flow(y: number[], w: number, h: number): Sheet {
  const line = h * 0.55;
  let i = 0, first = 0;
  for (let k = 1; k < 6; k++) { if (y[k] <= line) i = k; if (y[k] <= -SPARE) first = k; }
  const at = i === 5 ? 5 : i + unit(i ? (line - y[i]) / max(1, y[i + 1] - y[i]) : -y[0] / max(1, y[1] - y[0] - line));
  const pieces = [first, first + 1].filter(k => k < 6 && (k === first || y[k] < h + SPARE)).map(k => pieceOf(k, y[k], w)), { x, y: down, turn, unit: size } = pieces[0];
  return { at, wide: false, pieces, tops: y, x, y: down, turn, unit: size };
}
/** 縦に流れる画面では、画布を、いま見えている所の紙に貼っておく：送っている途中で、文字と線がずれないようにするため（端末は、描き直しを待たずに画面を送る）。
    返すのは、画布の上の端から、画面の上の端までの長さ（px） */
export function glue(canvas: HTMLElement): number {
  const top = WIDE.matches ? 0 : max(0, Math.round(scrollY) - SPARE), place = top ? `0 ${top}px` : '';
  if (canvas.style.translate !== place) canvas.style.translate = place;
  return WIDE.matches ? 0 : scrollY - top;
}

/** 章の部品を、紙の上の場所へ置く CSS。i は章の番号 */
export function poseOf(i: number, now: View) {
  const own = home(i), turn = now.turn - own.turn, size = now.unit / own.unit;
  return `translate(${now.x.toFixed(2)}px, ${now.y.toFixed(2)}px) rotate(${turn.toFixed(5)}rad) scale(${size.toFixed(5)}) translate(${(-own.x).toFixed(2)}px, ${(-own.y).toFixed(2)}px)`;
}

/** 章の中に描く線の座標。章の左上からの px を、線の座標へ直す（いつも、紙の 1 と同じ長さの目もり） */
export function inside(i: number): { from: (x: number, y: number) => [number, number]; size: number } {
  if (!WIDE.matches) return { from: (x, y) => [x / FLOW, y / FLOW], size: 1 / FLOW };
  const own = home(i);
  return { from: (x, y) => [(x - own.x) / own.unit, (y - own.y) / own.unit], size: 1 / own.unit };
}
/** その座標が、いま画面のどこにあるか */
export function lookAt(i: number, now: Sheet): View {
  if (now.wide) return { x: now.x, y: now.y, turn: now.turn - home(i).turn, unit: now.unit };
  return { x: now.lefts?.[i] ?? 0, y: now.tops?.[i] ?? 0, turn: 0, unit: FLOW };
}
/** 線の座標の点を、画面の px へ */
export function toScreen([x, y]: readonly number[], view: View): [number, number] {
  const c = cos(view.turn) * view.unit, s = sin(view.turn) * view.unit;
  return [view.x + x * c - y * s, view.y + x * s + y * c];
}
