import { PAGE_FX_WORDS, type RiftFacts } from '../../content/omote/page-fx';
import { arrivedAt } from '../omens';
import { readVisitor } from '../omote-visitor';
import { copyScreen } from './copy';
import { between, createClock, createPane, type PageFx, type PageKit } from './kit';
import { sourceOf, type SourceLine } from './source';

/** 裂け目の広さ（画面の高さに対する割合） */
const GAP = 0.36;
/** 1 文字打つ間・行の間・戻ってきたのに気づくまで・消して打ち直す間（ミリ秒） */
const KEY_MS = 62;
const LINE_MS = 520;
const FREEZE_MS = 720;
const ERASE_MS = 24;
/** 打ち直した言葉を見せてから、閉じるまで */
const READ_MS = 950;
const SLAM_MS = 190;
/** 信号のずれを引き直す間 */
const RETUNE_MS = 1500;
/** 訪問者がいるときに裂けたら、これだけで閉じる */
const SHOWN_MS = 2600;
/** 目の前で裂けたとき、これより早くは閉じない。押しきった人は、勢いでもう何度か押すので、そのたびに閉じると、裂けたことが見えない */
const LEAST_MS = 1500;
/** 裂け目のふちの、段になったぎざぎざ */
const STEPS = 11;

export interface RiftOrder {
  /** 離れている間に裂ける（戻ってくるまで閉じない）か、目の前で裂けるか */
  away: boolean;
  /** 裂ける高さ（px）。なければ画面の真ん中 */
  at?: number;
  /** 離れた時刻（Date.now()）と、合わせて何度目か */
  leftAt: number;
  times: number;
}

const clockOf = (time: number) => new Date(time).toTimeString().slice(0, 8);

function lineOf({ depth, tokens }: SourceLine) {
  const line = document.createElement('p');
  line.style.paddingLeft = `${depth * 1.6}em`;
  for (const [kind, text] of tokens) {
    const part = document.createElement('span');
    part.dataset.kind = kind;
    part.textContent = text;
    line.append(part);
  }
  return line;
}

/**
 * ページが、ヘッダーごと横に裂ける。裏にあるのは、このページのほんとうのソースコードで、だれかが、いまも書き足している。
 * 書いているのは訪問者のこと（窓を離れた時刻・いない秒数・名前）で、どれも事実だけ。
 * 戻ってくると手が止まり、書きかけの行を消して、ひとこと打ってから、ばたんと閉じる。
 */
export function rift({ root, locale, round, crackle, thump, done }: PageKit, order: RiftOrder): PageFx {
  const { pane, remove: unpane } = createPane('rift');
  const clock = createClock();
  const words = PAGE_FX_WORDS[locale].rift;
  const tall = window.innerHeight;
  const gap = tall * GAP;
  const split = Math.min(tall * 0.68, Math.max(tall * 0.34, order.at ?? tall * 0.5));
  const facts: RiftFacts = {
    left: clockOf(order.leftAt), came: arrivedAt(), times: order.times, name: readVisitor().name,
    minutes: Math.max(1, Math.round((Date.now() - performance.timeOrigin) / 60_000)),
  };
  const script = order.away ? words.away[(round - 1) % words.away.length](facts) : words.touched;
  let [over, closing, slammed] = [false, false, false];
  const from = performance.now();

  // ---- 裏にあるもの ----
  const code = document.createElement('div');
  code.className = 'omote-page-fx__code';
  const source = sourceOf(root).map(lineOf);
  const half = Math.floor(source.length / 2);
  const above = document.createElement('div');
  above.append(...source.slice(Math.max(0, half - 24), half));
  // 書き足された行の分だけ、続きのソースコードが下へ押されていく。
  const below = document.createElement('div');
  const written = document.createElement('div');
  written.className = 'omote-page-fx__written';
  const away = document.createElement('p');
  written.append(away);
  below.append(written, ...source.slice(half, half + 40));
  code.append(above, below);
  code.style.setProperty('--split', `${split}px`);
  pane.append(code);
  const count = () => {
    if (!order.away) { away.remove(); return; }
    away.textContent = `<visitor name="${facts.name || '?'}" away="${Math.floor((Date.now() - order.leftAt) / 1000)}s">`;
  };
  count();
  const counting = window.setInterval(count, 1000);

  // ---- 打ちこむ ----
  let [row, typed, line] = [0, 0, document.createElement('p')];
  const type = () => {
    if (closing || row >= script.length) return;
    if (!typed) { line = document.createElement('p'); written.append(line); }
    const text = [...script[row]];
    // 見えていないタブでは、時計が 1 秒に 1 回しか進まない。
    typed += document.hidden ? Math.round(1000 / KEY_MS) : 1;
    line.textContent = text.slice(0, typed).join('');
    if (typed < text.length) return clock.later(KEY_MS * between(0.5, 1.7), type);
    row += 1;
    typed = 0;
    // 最後の行は、書きかけのまま止まっている。
    if (row < script.length) clock.later(LINE_MS, type);
  };
  clock.later(order.away ? 900 : 260, type);

  // ---- 裂けた画面 ----
  /** ふちの形。上と下が、同じぎざぎざでかみ合う */
  const edge = Array.from({ length: STEPS + 1 }, (_, i) => ({ x: (i / STEPS) * 100, y: split + between(-1, 1) * tall * 0.022 }));
  const teeth = edge.flatMap(({ x, y }, i) => (i ? [`${x}% ${edge[i - 1].y}px`, `${x}% ${y}px`] : [`0% ${y}px`]));
  const cuts = [`polygon(0 0, 100% 0, ${[...teeth].reverse().join(', ')})`, `polygon(0 100%, 100% 100%, ${[...teeth].reverse().join(', ')})`];
  const halves = [...cuts, ''].flatMap((clip, i) => {
    const { copy, settle, empty } = copyScreen(root, i < 2 ? 'body' : 'header');
    if (empty && i > 1) return [];
    const shard = document.createElement('div');
    shard.className = 'omote-page-fx__shard';
    // ヘッダーは、上下に分かれずに、横へずれるだけにする。上へ流すと、画面から出ていって、裂けたことが分からない。
    shard.dataset.side = ['over', 'under', 'header'][i];
    const skin = document.createElement('div');
    skin.style.clipPath = clip;
    skin.append(copy);
    shard.append(skin);
    pane.append(shard);
    settle();
    return [shard];
  });
  // 走査線の膜も、写しの上にかける。ないと、裂けている間だけ明るく見える。
  const film = root.querySelector('.omote-screen');
  if (film) pane.append(film.cloneNode());
  const spread = (share: number, ms: number, jolt = 0) => halves.forEach((shard, i) => {
    // 隠れている間は動きが進まず、戻ってきたときに開くところから見えてしまう。はじめから開けておく。
    shard.style.transition = ms && !document.hidden ? `transform ${ms}ms cubic-bezier(.2, .9, .25, 1)` : 'none';
    shard.style.transform = `translate(${jolt * [1, -1, -1.7][i]}px, ${[-1, 1, 0][i] * gap * share * 0.5}px)`;
  });
  spread(0, 0);
  void pane.offsetHeight;
  spread(1, order.away ? 900 : 260, 9);
  const retune = window.setInterval(() => { if (!closing) spread(between(0.94, 1.03), 90, between(-14, 14)); }, RETUNE_MS);
  if (!order.away) { crackle(0.7); clock.later(SHOWN_MS, slam); }

  function slam() {
    if (over || slammed) return;
    slammed = true;
    closing = true;
    spread(0, SLAM_MS);
    clock.later(SLAM_MS * 0.7, () => { crackle(0.85); thump(0.5); pane.dataset.shut = ''; });
    clock.later(SLAM_MS + 260, () => { remove(); done(); });
  }
  function noticed() {
    if (closing) return;
    // 目の前で裂けたときは、読み進めたい人を待たせない。
    if (!order.away) return clock.later(Math.max(0, LEAST_MS - (performance.now() - from)), slam);
    closing = true;
    window.clearInterval(counting);
    clock.stop();
    const caught = typed || (row && row >= script.length) ? line : written.appendChild(document.createElement('p'));
    clock.later(FREEZE_MS, function erase() {
      const text = [...(caught.textContent ?? '')];
      if (text.length) {
        caught.textContent = text.slice(0, -2).join('');
        return clock.later(ERASE_MS, erase);
      }
      const back = [...words.back];
      let shown = 0;
      const greet = () => {
        shown += 1;
        caught.textContent = back.slice(0, shown).join('');
        if (shown < back.length) clock.later(KEY_MS * 1.3, greet);
        else clock.later(READ_MS, slam);
      };
      clock.later(260, greet);
    });
  }
  function remove() {
    if (over) return;
    over = true;
    clock.stop();
    window.clearInterval(counting);
    window.clearInterval(retune);
    unpane();
  }
  return { remove, noticed };
}
