import { link, type Program } from '../../../lib/finale/gl';
import { makeEcho, type Echo, type Hub } from './echo';
import { FILL_SECONDS, HOME, makeFlow, makePieces } from './pieces';
import { readWorld } from './pictures';
import { PIECE, PIECE_VERTEX } from './piece-shader';
import { gasLoad, makeSpace } from './space';
import { MARKS, WORLDS } from './worlds';

/** 描く画素数の上限。重い端末では、ここからさらに粗くする */
const PIXELS = 3_700_000;
const COARSEST = 0.45;
/** 1 コマがこれより遅い状態が続いたら、粗くする */
const SLOW_MS = 23;
/**
 * とても遅い端末（CPU に付いた小さな GPU など）の見分け方。この長さの間、1 コマ残らず ms より遅ければ、aim に収まる粗さまで一度に下げる。
 * 絵を読みこんでいる間は、ふつうの端末でもつかえるので、loading より遅いコマだけを数える
 */
const HEAVY = { ms: 60, loading: 150, frames: 3, length: 800, aim: 16 };
const FRESH = { frames: 0, length: 0, least: Infinity };
/** 絵を、同時に何枚まで読みこむか */
const AT_ONCE = 3;
/** 標志のない世界の絵を、出番の前に何枚まで用意しておくか。止めた 1 枚を見せるときは、画面に行き渡る分をまとめて用意する */
const AHEAD = 4;
const AHEAD_CALM = 7;
/** 組み立てが終わったかを尋ねる間隔。尋ねるたびに GPU の返事を待つので、毎コマは尋ねない */
const ASK_MS = 120;

/** 幕切れの絵の裏で待つ間に、かけらを、この速さで先に進めておく。見えたときに、もう漂っているように */
const UNSEEN = 2.6;

export type Multiverse = ReturnType<typeof createMultiverse>;

/** とても遅い端末で足りた粗さ。世界のページから戻るたびに、また重い絵から始めないよう、開いている間は覚えておく */
let enough = 1;

/** 宇宙に漂う、世界のかけら。描けない端末では、エラーを投げる */
export function createMultiverse(canvas: HTMLCanvasElement, look: { day: boolean; calm: boolean }) {
  const made = canvas.getContext('webgl2', { alpha: false, depth: false, powerPreference: 'high-performance' });
  if (!made) throw Error('webgl2');
  const gl: WebGL2RenderingContext = made;
  const piece = link(gl, PIECE_VERTEX, PIECE);
  const space = makeSpace(gl);
  const echo = makeEcho(gl);
  const programs = [piece, ...space.programs];
  const pieces = makePieces(WORLDS.length);
  const flow = makeFlow(pieces);
  const empty = gl.createVertexArray();

  const pictures: (WebGLTexture | undefined)[] = WORLDS.map(() => undefined);
  let waiting = 0;
  /** いまの標志と、次の標志の世界。絵は、出番の前にだけ読む。asked は、読んでいる途中か、もう持っているもの */
  let near: number[] = [];
  const asked = new Set<number>();
  /** 標志のない世界の番号。queue は出番待ち（混ぜた順）、coming は読んでいる途中、spare は用意できた物、out は飛んでいる物 */
  const queue = Array.from({ length: WORLDS.length - MARKS }, (_, i) => MARKS + i);
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  let coming = 0;
  const spare: number[] = [];
  const out = new Set<number>();
  let gone = false;
  let shown: number | undefined;
  let edition = '';
  /** 標志の画布。その光と動きを、うしろの宇宙へ伝える */
  let source: HTMLCanvasElement | undefined;
  let clock = 20;
  let quality = enough;
  let slowFor = 0;
  let heavy = FRESH;
  let askedAt = -ASK_MS;
  let full = [2, 2];
  /** 組み立て終わったと分かったもの。二度と尋ねない */
  const done = new Set<Program>();

  /** 次に読む世界。標志の分が先で、ほかの世界はそのあと */
  function wanted() {
    const mark = near.find(at => !asked.has(at));
    if (mark !== undefined) asked.add(mark);
    return mark ?? (coming + spare.length < (look.calm ? AHEAD_CALM : AHEAD) ? queue.shift() : undefined);
  }
  /** 早く要る世界の絵から、少しずつ読みこむ。読めなかった世界は、あきらめて出さない */
  function fetchMore() {
    while (waiting < AT_ONCE) {
      const at = wanted();
      if (at === undefined) return;
      const played = at >= MARKS;
      waiting++;
      if (played) coming++;
      readWorld(gl, WORLDS[at], () => gone)
        .then(made => { pictures[at] = made; if (played) spare.push(at); }, () => {})
        .finally(() => { waiting--; if (played) coming--; });
    }
  }
  /** 用意できた世界を 1 つ渡す */
  function next() {
    const at = spare.shift();
    if (at !== undefined) out.add(at);
    return at;
  }
  function drop(at: number) {
    gl.deleteTexture(pictures[at] ?? null);
    pictures[at] = undefined;
  }
  /** 画面の外へ出た世界の絵を手放す（全部を持つと、端末のメモリを使いすぎる）。標志のない世界は、順番待ちの最後へ戻す */
  function letGo() {
    for (const at of out) {
      if (pieces[at].age >= 0) continue;
      drop(at);
      out.delete(at);
      queue.push(at);
    }
    for (const at of asked) {
      if (!pictures[at] || near.includes(at) || pieces[at].age >= 0) continue;
      drop(at);
      asked.delete(at);
    }
  }

  /** その粗さで描くときの、画面に対する割合 */
  const share = (coarse: number) => Math.min(1, Math.sqrt(PIXELS / (full[0] * full[1]))) * coarse;
  function fit() {
    const scale = share(quality);
    canvas.width = Math.max(2, Math.round(full[0] * scale));
    canvas.height = Math.max(2, Math.round(full[1] * scale));
  }
  /** 1 コマが least ミリ秒かかる端末で、HEAVY.aim に収まる粗さまで下げる */
  function lighten(least: number) {
    const load = (coarse: number) => gasLoad(full[0] * full[1] * share(coarse) ** 2, coarse), now = load(quality);
    while (quality > COARSEST && (least * load(quality)) / now > HEAVY.aim) quality = Math.max(COARSEST, quality - 0.05);
    enough = quality;
    heavy = FRESH;
    slowFor = 0;
    fit();
  }
  /** 遅いコマが続く端末では、少し粗く描く。窓が裏にある間（ブラウザがわざと遅くする）は、数えない */
  function pace(delta: number) {
    if (quality <= COARSEST || !document.hasFocus()) return;
    // 下の 40 コマを待つと、とても遅い端末では、十何秒も紙芝居になる。つかえただけのコマと見分けるため、続けて遅いときだけ、いちばん速かったコマに合わせる
    if (delta >= (waiting ? HEAVY.loading : HEAVY.ms)) heavy = { frames: heavy.frames + 1, length: heavy.length + delta, least: Math.min(heavy.least, delta) };
    else if (!waiting) heavy = FRESH;
    if (heavy.frames >= HEAVY.frames && heavy.length >= HEAVY.length) return lighten(heavy.least);
    if (waiting) return;
    slowFor = delta > SLOW_MS ? slowFor + 1 : Math.max(0, slowFor - 1);
    if (slowFor < 40) return;
    slowFor = 0;
    quality = Math.max(COARSEST, quality * 0.8);
    fit();
  }

  function draw(heard: Echo) {
    const aspect = canvas.width / canvas.height;
    const sway: [number, number] = look.calm ? [0, 0] : [0.03 * Math.sin(clock * 0.17), 0.02 * Math.sin(clock * 0.23 + 1)];
    space.draw({ clock, aspect, sway, day: look.day, quality, echo: heard });
    // 星は光を足して描くので、重ね方を毎回ここで決め直す。
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(empty);
    const put = piece.use();
    gl.uniform1i(put('art'), 0);
    gl.uniform1f(put('aspect'), aspect);
    gl.uniform2fv(put('sway'), sway);
    gl.uniform3fv(put('hub'), heard.hub);
    gl.uniform2fv(put('wave'), heard.wave);
    gl.activeTexture(gl.TEXTURE0);
    // 縁が透けているので、奥のかけらから順に重ねる。
    for (const one of pieces.filter(each => each.age >= 0 && pictures[each.world]).sort((a, b) => a.place[2] - b.place[2])) {
      gl.bindTexture(gl.TEXTURE_2D, pictures[one.world] ?? null);
      gl.uniform3fv(put('at'), one.place);
      gl.uniform4fv(put('turn'), one.turn);
      gl.uniform1f(put('size'), one.size);
      gl.uniform1f(put('age'), one.age);
      gl.uniform1f(put('seed'), one.luck * 50);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND);
  }

  /** その標志の世界。世界のない標志（SORA STUDIO）では HOME */
  function pick(name = edition) {
    const at = WORLDS.indexOf(name);
    return at >= 0 && at < MARKS ? at : HOME;
  }

  /** 絵を読み、組み立てが終わったかを、ときどき尋ねる。全部そろっていれば true */
  function gather() {
    fetchMore();
    if (performance.now() - askedAt >= ASK_MS && done.size < programs.length) {
      askedAt = performance.now();
      for (const one of programs) if (!done.has(one) && one.ready()) done.add(one);
    }
    return done.size === programs.length;
  }
  const viewed = () => ({ aspect: canvas.width / canvas.height, ready: (at: number) => !!pictures[at], next });

  return {
    resize(width: number, height: number) {
      full = [Math.max(2, width), Math.max(2, height)];
      fit();
    },
    /** 標志が切り替わった。ここからは、その世界のかけらが出てくる。next は、その次に出る標志 */
    follow(name: string, next: string, logo?: HTMLCanvasElement) {
      if (logo && name !== edition) echo.strike();
      edition = name;
      near = [name, next].map(pick).filter(at => at !== HOME);
      source = logo;
    },
    /** 標志が、画面のどこに、どの大きさであるか */
    place(hub: Hub) { echo.place(hub); },
    /** 標志が切り替わったときと同じ波を、もう一度広げる */
    burst() { echo.strike(); },
    /** 幕切れの絵の裏で：描かずに、用意と、かけらの流れだけを進める */
    prepare(delta: number) {
      gather();
      if (look.calm) return;
      flow(pick(), (Math.min(delta, 60) / 1000) * UNSEEN, viewed());
      letGo();
    },
    /** 1 コマ進める。描けたら true */
    frame(delta: number) {
      // 止めた 1 枚を見せるときは、絵がそろうまで待つ。
      if (!gather() || (look.calm && waiting)) return false;
      const first = shown === undefined;
      shown = pick();
      const seconds = Math.min(delta, 60) / 1000;
      clock += seconds;
      pace(delta);
      const view = viewed();
      if (!look.calm) flow(shown, seconds, view);
      // 動きを減らす設定では、かけらが行き渡った所で止めた 1 枚を見せる。
      else if (first) for (let t = 0; t < FILL_SECONDS; t += 1 / 30) flow(shown, 1 / 30, view);
      if (!look.calm) letGo();
      draw(echo.take(look.calm ? undefined : source, look.calm ? 60 : seconds));
      return true;
    },
    /** 絵を全部読み終えたか（動きを減らす設定では、ここまで描いたら止める） */
    get settled() { return !waiting; },
    get state() { return { shown, quality, edition, ready: pictures.filter(Boolean).length, clock, flying: pieces.filter(one => one.age >= 0).length }; },
    dispose() {
      gone = true;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
