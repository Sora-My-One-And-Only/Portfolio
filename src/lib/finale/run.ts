import handsUrl from '../../assets/illustrations/finale-hands.webp';
import rabbitUrl from '../../assets/illustrations/finale-rabbit.webp';
import shellUrl from '../../assets/illustrations/finale-shell.webp';
import skyUrl from '../../assets/illustrations/finale-sky.webp';
import worldsUrl from '../../assets/illustrations/finale-worlds.webp';
import type { FinaleSounds } from '../audio/finale-sounds';
import { curtain } from '../curtain';
import { modest } from '../ident/device.js';
import { finest, load, projector } from '../ident/studio.js';
import { read, write } from '../reader-storage';
import { takeChapterPictures } from './chapter-picture';
import { takePagePicture } from './page-picture';
import { FACE } from './reel';
import { ARRIVES, BANG, BREAK, CLOSING, COOLING, CRACKS, END, FIRST_HAND, flips, LAUGH_AT, LOGO, MOST_FLIPS, OPEN, PRESS, REVEAL, RUSH, STRAIN, SUCK, VOICE } from './score';
import { createStage } from './stage';

/** 一度最後まで見た人は、押すととばせる（Esc は、はじめての人でもとばせる） */
const SEEN = 'omote-finale';
/** 描く細かさ。長いほうの辺が、この画素数を超えないようにする。追いつかない端末では、さらに粗くする */
const LONGEST = 2200;
const COARSER = [1, 0.75, 0.55];
const SLOW_MS = 27;
/** いちばん粗くしても、これより遅い端末では、紙芝居のようになるので、やめて、ふつうに開く */
const HOPELESS_MS = 100;
/** この数のコマか、この長さ（ミリ秒）の平均で、追いついているかを見る。1 度だけのつかえは数えない */
const FRAMES = 24;
const WINDOW_MS = 1200;
/** 遅い端末でも、音とずれないよう、過ぎた分だけ進める。これより長いつかえと、ほかのタブにいた間（秒）は、進めない */
const MOST_PASSED = 0.3;
/** 里版の表紙の宇宙は、見え始めるより、これだけ先に描き始める（秒）。組み立て直後のつかえと、画布の浮かび上がりを、幕の裏で済ませる */
const WAKES = 0.9;
/** 標志の組み立てを待つ、いちばん長い時間（ミリ秒） */
const WARM_MS = 2500;
/** 飛び散るものの動きは、1 コマに大きく進めると乱れる */
const MOST_STEP = 0.05;

async function open(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}
/** 標志の絵（scripts/shoot-emblems.mjs）。はじめの 1 枚が SORA STUDIO で、ほかは、めくりきれる数だけを、開くたびに選び直す。このあと着く入口と、同じ組の絵にする */
const emblems = import.meta.glob<string>('../../assets/emblems/{large,flat/large}/*.webp', { eager: true, query: '?url', import: 'default' });
const folder = `../../assets/emblems/${modest() ? 'flat/' : ''}large/`;
const { [`${folder}sora.webp`]: ownUrl, ...others } = Object.fromEntries(Object.entries(emblems).filter(([path]) => path.startsWith(folder)));
const rest = Object.values(others);
for (let i = rest.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [rest[i], rest[j]] = [rest[j], rest[i]];
}
const emblemUrls = [ownUrl, ...rest.slice(0, MOST_FLIPS)];

async function openAll() {
  const [[hands, rabbit, shell, sky, worlds], [own, ...marks]] = await Promise.all([Promise.all([handsUrl, rabbitUrl, shellUrl, skyUrl, worldsUrl].map(open)), Promise.all(emblemUrls.map(open))]);
  return { hands, rabbit, shell, sky, worlds, own, marks };
}
/** 名前を探し始めた人のために、先に読み込んでおく */
let art: ReturnType<typeof openAll> | undefined;
export const prepareFinale = () => art ??= openAll();
prepareFinale().catch(() => { art = undefined; });

/**
 * 里版の標志は、はじめて組み立てるとき、終わるまで画面を止める。入れ替わる瞬間に止まると、真っ暗なまま長く待たせるので、
 * 笑い声だけの、画面が動かない間に 1 度組み立てて、端末に覚えさせておく。
 */
async function warmEmblem() {
  await load();
  const canvas = document.createElement('canvas');
  // 描き方の用意は、描く大きさによって変わるので、入口で使う大きさにしておく
  canvas.width = canvas.height = finest();
  const project = projector(canvas);
  project.rehearse();
  // 組み立ては、待つのをやめても裏で進む。遅い端末で、笑い声のあとの、何も起きない間を長くしすぎない
  const until = performance.now() + WARM_MS;
  while (!project.ready(0) && performance.now() < until) {
    project.prepare([0]);
    await new Promise(done => { window.setTimeout(done, 60); });
  }
  project.dispose();
}

interface Finale {
  /** 写し取る表紙 */
  cover: HTMLElement;
  sounds: (signal: AbortSignal) => FinaleSounds | null;
  /** 真っ暗になった瞬間。ここで里版へ入れ替える */
  onBlack: () => void;
  /** 描くのが追いつかず、里版へ入れ替える前にやめた */
  onGiveUp: () => void;
}

/**
 * 名前を呼んだあとの幕切れ（進み方は score.ts）。途中で表版の画面ごと里版へ入れ替わるので、React の外の body に描き、最後に自分で片づける。
 * 描けない端末では、エラーを投げる。戻り値を呼ぶと、途中でやめる。
 */
export async function playFinale({ cover, sounds, onBlack, onGiveUp }: Finale) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'omote-finale';
  // 描いている間は、スクロールバーの場所まで覆う（styles/omote.css）。その分だけ、下の画面が横へずれないようにする。
  const root = document.documentElement;
  root.style.setProperty('--finale-bar', `${Math.max(0, window.innerWidth - root.getBoundingClientRect().width)}px`);
  document.body.append(canvas);
  const stopping = new AbortController();
  const { signal } = stopping;
  const heard = sounds(signal);
  let stage: Awaited<ReturnType<typeof createStage>> | undefined;
  let swapped = false;
  const swap = () => {
    if (swapped) return;
    swapped = true;
    write(SEEN, '1');
    // 表紙は、この裏で用意だけして待ち、宇宙が溶け合う所から動き出す。標志は、ここで組み上がるので、入れ替わったあとに、もう一度現れ直さない。
    curtain.lower(true);
    onBlack();
  };
  const finish = () => {
    if (signal.aborted) return;
    stopping.abort();
    curtain.raise('space');
    curtain.raise('mark');
    canvas.remove();
    root.style.removeProperty('--finale-bar');
    stage?.dispose();
  };

  /** これ以上描けない。入れ替える前なら、明るくなって開くだけにしてもらう */
  const giveUp = () => {
    finish();
    if (!swapped) onGiveUp();
  };

  /** 宇宙の真ん中と、そこでめくれる標志の大きさを、下で待っている標志に合わせる */
  const aim = () => {
    const mark = document.querySelector<HTMLCanvasElement>('canvas[data-edition]');
    const box = mark?.getBoundingClientRect();
    if (!mark || !box?.height) return;
    stage?.setHome((box.left + box.width / 2) / canvas.clientWidth, (box.top + box.height * FACE) / canvas.clientHeight, box.height / canvas.clientHeight);
    stage?.setOwn(mark);
  };

  let clock = 0;
  const cues: [number, () => void][] = [
    [FIRST_HAND - 0.2, () => {
      void takePagePicture(cover).then(page => { if (!signal.aborted) stage?.setPage(page); });
      heard?.swell(BREAK - FIRST_HAND);
    }],
    ...CRACKS.map(({ at }, i): [number, () => void] => [at, () => heard?.crack(i)]),
    [PRESS, () => heard?.press()], [STRAIN, () => heard?.strain()],
    [BREAK, () => heard?.shatter()], [RUSH, () => heard?.rush()], [VOICE, () => heard?.found()], [SUCK, () => heard?.hole()], [OPEN, swap], [BANG, () => heard?.bang()],
    // 標志が出てくる動きが済んでから測る。
    [BANG + 1.5, aim], [ARRIVES, () => heard?.arrive()],
    ...flips(emblemUrls.length - 1).map(({ at }, i, all): [number, () => void] => [at, () => heard?.flip(i / (all.length - 1), i)]),
  ];
  cues.sort((a, b) => a[0] - b[0]);
  const seen = Boolean(read(SEEN));
  const jump = (to: number) => {
    if (clock >= to) return;
    clock = to;
    // とばした所の音は鳴らさない。
    while (cues[0]?.[0] < to) cues.shift();
  };
  const skip = () => {
    // 1 回目は、穴がつぶれる所へ。爆発が始まってからは、冷め始める所へ（いきなり里版の色へ飛ぶと、つなぎ目が見える）。
    if (stage) jump(clock < CLOSING ? CLOSING : clock > BANG ? COOLING : 0);
  };
  window.addEventListener('keydown', (event) => { if (event.key === 'Escape') skip(); }, { signal });
  if (seen) canvas.addEventListener('pointerdown', skip, { signal });

  window.setTimeout(() => { if (!signal.aborted) heard?.laugh(); }, LAUGH_AT * 1000);
  const began = performance.now();
  try {
    stage = await createStage(canvas, await prepareFinale());
    await warmEmblem().catch(() => {});
    // 用意している間に GPU が切れていると、下の見張りには届かない
    if (canvas.getContext('webgl2')?.isContextLost()) throw Error('finale lost');
  } catch (error) {
    finish();
    throw error;
  }
  if (signal.aborted) {
    stage.dispose();
    return finish;
  }
  // 途中で GPU が切れると、そこで絵が止まったまま、里版が開かなくなる
  canvas.addEventListener('webglcontextlost', giveUp, { signal });

  const { hands, aspect, draw, setChapters } = stage;
  // 笑い声のあとの、画面が止まっている間に写し取る。写せなくても、表紙だけは吸い込まれる。
  takeChapterPictures(cover, signal).then((pictures) => { if (!signal.aborted) setChapters(pictures); }).catch(() => {});
  // 組み立てている間も、笑い声は進んでいる。
  clock = Math.min((performance.now() - began) / 1000, FIRST_HAND - 0.3);
  let before = performance.now();
  let coarse = 0;
  let frames = 0;
  let spent = 0;
  let longest = 0;
  const tick = (time: number) => {
    if (signal.aborted) return;
    const gap = Math.max(0, time - before);
    before = time;
    clock += gap / 1000 > MOST_PASSED ? MOST_STEP : gap / 1000;
    spent += gap;
    longest = Math.max(longest, gap);
    frames++;
    while (cues.length && cues[0][0] <= clock) cues.shift()![1]();
    if (clock >= REVEAL - WAKES) curtain.raise('space');
    if (clock >= LOGO) curtain.raise('mark');
    if (clock >= END) return finish();
    if (frames >= FRAMES || (frames > 2 && spent > WINDOW_MS)) {
      const usual = (spent - longest) / (frames - 1);
      if (usual > SLOW_MS && coarse < COARSER.length - 1) coarse++;
      else if (usual > HOPELESS_MS) {
        if (!swapped || clock >= REVEAL) {
          giveUp();
          return;
        }
        jump(REVEAL);
      }
      [frames, spent, longest] = [0, 0, 0];
    }
    const fine = Math.min(window.devicePixelRatio || 1, LONGEST / Math.max(canvas.clientWidth, canvas.clientHeight));
    for (const index of draw(clock, Math.min(MOST_STEP, gap / 1000), fine * COARSER[coarse])) heard?.hand(hands[index].x / aspect, hands[index].y, index);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return finish;
}
