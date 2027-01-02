import { link, SCREEN_VERTEX, type Program } from '../finale/gl';
import { soundFX } from '../sound';
import type { Place } from '../worlds';
import { CYBER } from './cyber';
import { SKY } from './granblue';
import { HOME } from './home';
import { landing, seatCanvas, seatOn } from './landing';
import { KRATOS } from './kratos';
import { LAST } from './last';
import { OUTER } from './outer';
import { PAIR } from './pair';
import { PORTAL } from './portal';
import { sky } from './sky';
import { STRAND } from './strand';
import { REBIRTH } from './rebirth';
import { RESCUE } from './rescue';
import { RIFT } from './rift';
import { RING } from './ring';
import type { Passage } from './types';
import { WELL } from './well';
import { GHOST } from './ghost';
import { ASTRO } from './astro';
import { PERSONA } from './persona';
import { NIER } from './nier';
import { ZELDA } from './zelda';
import { XVI } from './xvi';
import { DIVE } from './dive';
import { ARC } from './arc';
import { SCARLET } from './scarlet';
import { RYZA } from './ryza';
import { WALK } from './walk';
import { GTA6 } from './gta6';
import { RDR2 } from './rdr2';
import { WILDS } from './wilds';
import { SIEGE } from './siege';
import { SIFU } from './sifu';
import { ORI } from './ori';
import { DOCTOR } from './doctor';
import { DMC } from './dmc';
import { ARCANE } from './arcane';
import { CONTROL } from './control';
import { FALLOUT } from './fallout';
import { MISIDE } from './miside';
import { MGS } from './mgs';
import { SPLAT } from './splat';
import { HIFI } from './hifi';
import { MARIO } from './mario';
import { KIRBY } from './kirby';
import { FOREST } from './forest';
import { PT } from './pt';

/** 入る世界ごとの道のり。世界のページを足したら、ここにも、その世界らしい入り方を足す */
const PASSAGES: Record<Place, Passage> = {
  sora: HOME,
  strand: STRAND,
  cyber: CYBER,
  portal: PORTAL,
  outer: OUTER,
  well: WELL,
  ring: RING,
  sky: SKY,
  kratos: KRATOS,
  pair: PAIR,
  rift: RIFT,
  rebirth: REBIRTH,
  rescue: RESCUE,
  last: LAST,
  ghost: GHOST,
  astro: ASTRO,
  persona: PERSONA,
  nier: NIER,
  zelda: ZELDA,
  xvi: XVI,
  dive: DIVE,
  arc: ARC,
  scarlet: SCARLET,
  ryza: RYZA,
  walk: WALK,
  gta6: GTA6,
  rdr2: RDR2,
  wilds: WILDS,
  siege: SIEGE,
  sifu: SIFU,
  ori: ORI,
  doctor: DOCTOR,
  dmc: DMC,
  arcane: ARCANE,
  control: CONTROL,
  fallout: FALLOUT,
  miside: MISIDE,
  mgs: MGS,
  splat: SPLAT,
  hifi: HIFI,
  mario: MARIO,
  kirby: KIRBY,
  forest: FOREST,
  pt: PT,
};

/** 押した標志：いま動いている画布・整った形の絵・流れを止めておく口（次の標志の組み立てで、画面が引っかかるため）。bare は、絵が間に合わず、画布に別の標志が残っているとき */
export interface Emblem { live: HTMLCanvasElement; portrait: HTMLCanvasElement; hold: (still: boolean) => void; bare?: boolean }
export interface Trip {
  place: Place;
  /** 表紙から入るときの標志。ページから表紙へ戻るときは null */
  emblem: Emblem | null;
  /** 画面がすっかり覆われた。うしろのページを入れ替える。まだ読みこみ終わっていなければ false を返し、次のコマでまた呼ばれる */
  swap: () => boolean;
  /** 入れ替えたページの用意ができたか */
  ready: () => boolean;
}

/** 描く画素数の上限。大きな画面では、少し粗く描いて広げる */
const PIXELS = 2_100_000;
/** 1 コマで進める、いちばん長い時間（秒）。ページを入れ替えるときの引っかかりで、場面が飛ばないようにする */
const STRIDE = 0.05;
/** 現れる途中や離れる途中の標志を押したとき、整った形へ移るまで（秒） */
const SETTLE = 0.28;
/** ページから戻るとき、画面を覆うまで（秒） */
const CLOSES = 1;
/** 用意ができなくても、これだけ待ったら開く（秒） */
const PATIENCE = 4;
/** 入れ替えた直後は、新しいページの下ごしらえで画面がつかえる。着く動きの途中で止まらないよう、なめらかなコマが続くまで待つ（コマ数と、待つ上限の秒数） */
const CALM = { frames: 8, length: 40, patience: 1.2 };
/** 世界から戻るときは、着くときと同じ音を、これだけ小さく鳴らす */
const LEAVES = 0.7;
/** 待ちきれない人が押すと、この速さで進む */
const HURRY = 5;

function build() {
  const canvas = document.createElement('canvas');
  canvas.className = 'world-passage';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) throw Error('webgl2');
  gl.bindVertexArray(gl.createVertexArray());
  const programs = new Map<Place, { program: Program; textures: Record<string, WebGLTexture> }>();
  const blank = (wrap: number, mips: boolean) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    return texture;
  };
  return {
    canvas, gl,
    // 水面に映る宇宙が、画面の外まで続いて見えるよう、端で折り返す
    sky: blank(gl.MIRRORED_REPEAT, false),
    mark: blank(gl.CLAMP_TO_EDGE, false),
    has: (place: Place) => programs.has(place),
    program(place: Place) {
      let made = programs.get(place);
      if (!made) {
        const { fragment, load } = PASSAGES[place];
        programs.set(place, made = { program: link(gl, SCREEN_VERTEX, fragment), textures: load?.(gl) ?? {} });
      }
      return made;
    },
  };
}
type Rig = ReturnType<typeof build>;
let rig: Rig | null = null;
let broken = false;

/** 1 つ組み立て終わるのを待って、次を頼むまで（ミリ秒） */
const NEXT_MS = 80;

/** 組み立てを待っている道のり */
let line: Place[] = [];
let busy = false;

/** 道のりを 1 つずつ組み立てる。まとめて頼むと、同じころに組み立てている標志や、流れている宇宙が引っかかる */
function assemble(made: Rig) {
  const place = rig === made ? line.shift() : undefined;
  busy = !!place;
  if (!place) return;
  const { program } = made.program(place);
  const wait = () => {
    if (rig !== made || program.ready()) assemble(made);
    else window.setTimeout(wait, NEXT_MS);
  };
  window.setTimeout(wait, NEXT_MS);
}

/**
 * 押してから組み立てると引っかかるので、これから通りそうな所の道のりを、先に裏で組み立てておく。前に渡したものほど早く要る。
 * 世界は 30 を超えるので、ぜんぶは用意せず、もう通り過ぎた分も待たせない。押された道のりは、順番を待たずに組み立てる
 */
export function warm(...near: Place[]) {
  if (broken) return null;
  try {
    if (!rig) {
      rig = build();
      rig.canvas.addEventListener('webglcontextlost', () => { rig = null; }, { once: true });
    }
    const made = rig;
    line = near.filter(place => !made.has(place));
    if (!busy) assemble(made);
  } catch (error) {
    broken = true;
    console.warn('Passage unavailable', error);
  }
  return rig;
}

const frame = () => new Promise<number>(done => requestAnimationFrame(done));

/** 描けない端末と、動きを減らす設定の人には、暗くして、入れ替えて、明るくするだけにする */
async function plain({ place, swap: change, ready }: Trip) {
  soundFX.playPassage(place, 'arrive', LEAVES);
  let swapped = false;
  const swap = () => (swapped ||= change());
  const veil = Object.assign(document.createElement('div'), { className: 'world-passage world-passage-plain' });
  document.body.append(veil);
  const fade = (from: number, to: number) => veil.animate({ opacity: [from, to] }, { duration: 320, easing: 'ease', fill: 'both' }).finished;
  try {
    await fade(0, 1);
    for (const start = await frame(); !(swap() && ready()) && await frame() - start < PATIENCE * 1000;);
    await fade(1, 0);
  } finally {
    veil.remove();
  }
}

/** 世界へ入る・世界から戻る。終わるまで待てる。画面は React の外に置く（途中で、うしろのページがまるごと入れ替わるため） */
export async function travel(trip: Trip) {
  soundFX.preparePassage(trip.place);
  const made = matchMedia('(prefers-reduced-motion: reduce)').matches ? null : warm();
  if (!made) return plain(trip);
  const { canvas, gl } = made;
  const { place, emblem, swap, ready } = trip;
  const passage = PASSAGES[place];
  let shown = false;
  let swapped = false;
  let rate = 1;
  const entering = new AbortController();
  const lands = passage.touches !== undefined;
  const change = () => {
    if (lands && !swapped) landing.expect();
    swapped ||= swap();
  };
  const hurry = (event: Event) => {
    if (event instanceof KeyboardEvent && event.key !== 'Escape') return;
    rate = HURRY;
  };

  const [settle, was] = [document.createElement('canvas'), document.createElement('canvas')];
  let hub = [0, 0, 0.6];
  let spot = [0, 0, 1, 1];
  const put = (texture: WebGLTexture, source: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  };
  // ページの標志から飛び立つときは、そこで動いている標志の姿から始める
  const perch = !emblem && lands ? seatCanvas() : null;
  if (perch) put(made.mark, perch);
  let skies = 0;
  const [wide, high] = [document.documentElement.clientWidth, innerHeight];
  if (emblem) {
    const box = emblem.live.getBoundingClientRect();
    hub = [(box.left + box.width / 2 - wide / 2) / (high / 2), (high / 2 - box.top - box.height / 2) / (high / 2), box.width / high];
    was.width = was.height = settle.width = settle.height = emblem.portrait.width;
    sky.tap = source => {
      if (swapped) return;
      const { left, top, width, height } = source.getBoundingClientRect();
      spot = [left / wide, top / high, width / wide, height / high];
      put(made.sky, source);
      skies++;
    };
  }
  const blend = (share: number) => {
    if (!emblem) return;
    const pen = settle.getContext('2d')!;
    pen.clearRect(0, 0, settle.width, settle.height);
    pen.globalCompositeOperation = 'lighter';
    pen.globalAlpha = 1 - share;
    pen.drawImage(was, 0, 0);
    pen.globalAlpha = share;
    pen.drawImage(emblem.portrait, 0, 0);
    put(made.mark, settle);
  };

  try {
    const { program, textures } = made.program(place);
    let last = await frame();
    // 組み立てが済み、宇宙の絵が届くまでは、いまの画面のまま待つ
    for (const start = last; !program.ready() || passage.prepared?.() === false || (emblem && !skies);) {
      last = await frame();
      if (last - start > PATIENCE * 1000) throw Error('passage timed out');
    }
    // 待つ間も標志は流れ続けているので、いま見えている姿から始める
    if (emblem && !emblem.bare) was.getContext('2d')!.drawImage(emblem.live, 0, 0, was.width, was.height);
    document.body.append(canvas);
    emblem?.hold(true);
    shown = true;
    soundFX.playPassage(place, emblem ? 'enter' : 'arrive', emblem ? 1 : LEAVES, entering.signal);
    let time = emblem ? 0 : passage.inside;
    let closing = emblem ? 1 : 0;
    let since: number | null = null;
    let settled = -1;
    let waited = 0;
    let calm = 0;
    let arrive = emblem ? 0 : 1;

    while (arrive < 1 || since === null) {
      const now = await frame();
      calm = swapped && now - last < CALM.length ? calm + 1 : 0;
      const step = Math.min(STRIDE, Math.max(0, now - last) / 1000) * rate;
      last = now;
      time += step;
      if (time > 0.4 && rate === 1) {
        // 押した 1 回目が、そのまま「急ぐ」にならないよう、少し後から受け付ける
        canvas.addEventListener('pointerdown', hurry);
        addEventListener('keydown', hurry);
      }
      if (closing < 1) {
        closing = Math.min(1, closing + step / CLOSES);
        arrive = 1 - closing;
      } else if (since === null) {
        if (time >= passage.inside) {
          change();
          waited += Math.min(step, STRIDE);
        }
        if (time >= (emblem ? passage.soonest : passage.inside + CLOSES + 0.4) && (waited > PATIENCE || (swapped && ready() && (calm >= CALM.frames || waited > CALM.patience)))) {
          since = time;
          if (emblem) {
            entering.abort();
            soundFX.playPassage(place, 'arrive');
          }
        }
      }
      if (since !== null) arrive = Math.min(1, (time - since) / passage.opens);
      if (since !== null && lands && arrive >= passage.touches!) landing.touch();
      if (!swapped && emblem) {
        const share = Math.min(1, time / SETTLE);
        if (share !== settled) blend(settled = share);
      }

      const ratio = Math.min(devicePixelRatio || 1, Math.sqrt(PIXELS / (canvas.clientWidth * canvas.clientHeight || 1)));
      const size = [Math.max(2, Math.round(canvas.clientWidth * ratio)), Math.max(2, Math.round(canvas.clientHeight * ratio))];
      if (canvas.width !== size[0] || canvas.height !== size[1]) [canvas.width, canvas.height] = size;
      gl.viewport(0, 0, size[0], size[1]);
      const at = program.use();
      [['sky', made.sky], ['mark', made.mark], ...Object.entries(textures)].forEach(([name, texture], i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, texture as WebGLTexture);
        gl.uniform1i(at(name as string), i);
      });
      gl.uniform1f(at('flip'), 1);
      gl.uniform4fv(at('frame'), spot);
      gl.uniform3fv(at('hub'), hub);
      gl.uniform1f(at('aspect'), size[0] / size[1]);
      gl.uniform1f(at('pixel'), 2 / size[1]);
      gl.uniform1f(at('time'), time);
      gl.uniform1f(at('arrive'), arrive);
      passage.uniforms?.(at, gl, { time, arrive, since: since ?? (closing < 1 ? time : null), leaving: closing < 1, seat: lands ? seatOn(canvas) : null });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // 標志から飛び立つときは、重ねて描き終えてから、ページの標志を隠す
      if (lands && closing < 1) landing.expect();
      if (gl.isContextLost()) throw Error('passage lost');
    }
  } catch (error) {
    console.warn('Passage stopped', error);
    if (shown) change();
    else await plain(trip);
  } finally {
    sky.tap = null;
    landing.touch();
    emblem?.hold(false);
    canvas.removeEventListener('pointerdown', hurry);
    removeEventListener('keydown', hurry);
    canvas.remove();
    // 次に使うまで、大きな画布を持ち続けない
    canvas.width = canvas.height = 2;
  }
}
