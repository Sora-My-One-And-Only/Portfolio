import { DRAWS, type Box } from './arcane-draws';
import { SLOTS } from './arcane-ink';
import { HUE, Pen } from './arcane-pen';
import { CHAPTERS, SPARE, inside, lookAt, toScreen, type Sheet, type View } from './arcane-sheet';
import { splashes } from './arcane-splash';
import { SPOTS } from './arcane-wash';

/**
 * 章の部品が、紙に頼む線とにじみ。題名の下の線・小さな陣・絵の囲みは、画面の部品ではなく、うしろの紙に、同じペンと絵の具で描く。
 * だから、紙を回しても、最後に遠ざかっても、文章と一緒に動く。
 * 部品には、data-ink（引く線の種類。形は arcane-draws.ts）・data-wash（ふだんのにじみの濃さ）・data-slot（指したときに動く組。1〜15）を付ける。
 * data-kept を付けた部品は、指していなくても、指したときのままになる（見た作品の番号など）
 */

const { min, max, exp } = Math;
interface Spot { x: number; y: number; w: number; h: number; dye: number; rest: number; slot: number; seed: number }
interface Page { pen: Pen; spots: Spot[]; /** 種類ごとの、1 つ目の部品の場所。紙のほうで、絵や輪を置くのに使う */ boxes: Record<string, Box | undefined> }
/** 章ごとの、書いた線と、にじませる所 */
export const pages: Page[] = CHAPTERS.map(() => ({ pen: new Pen(), spots: [], boxes: {} }));
/** 章ごとの、組の進み具合。0 番目は章に着いてから、1〜7 番目は指しているもの */
export const slots = CHAPTERS.map(() => new Float32Array(SLOTS));
const goals = CHAPTERS.map(() => new Float32Array(SLOTS));
/** 線を引き直すたびに増える */
export const drawnTimes = { count: 0 };

/** 章の左上から見た、部品の四角を測る。紙を回していても同じ値になるよう、測る間だけ、章の変形を外す */
function measured(stage: HTMLElement, all: readonly HTMLElement[]) {
  const pose = stage.style.transform;
  stage.style.transform = '';
  const own = stage.getBoundingClientRect(), boxes = all.map(el => { const r = el.getBoundingClientRect(); return { x: r.left - own.left, y: r.top - own.top, w: r.width, h: r.height }; });
  stage.style.transform = pose;
  return boxes;
}

/** 章の絵の具。4 つの章のほかは、表紙の青緑 */
const dyeOf = (id: string) => { const i = (CHAPTERS as readonly string[]).indexOf(id); return i >= 1 && i <= 4 ? i - 1 : 4; };
const BUTTON = '.btn-3d-primary, .btn-3d-secondary', MARKED = `[data-ink], [data-wash], ${BUTTON}`;
/** 前に測ったときの、部品の置き方。変わっていない章は、引き直さない（引き直すと、紙を回している途中で、動きがつかえる） */
const measuredAs: string[] = CHAPTERS.map(() => '');

/** 章の中の印を集めて、線を引き直す */
export function collect() {
  let fresh = false;
  CHAPTERS.forEach((id, i) => {
    const stage = document.getElementById(id)?.querySelector<HTMLElement>(':scope > .ac-stage'), marked = stage ? [...stage.querySelectorAll<HTMLElement>(MARKED)] : [];
    const boxes = stage ? measured(stage, marked) : [], own = inside(i), [ox, oy] = own.from(0, 0);
    const key = [own.size, ox, oy, ...boxes.map(({ x, y, w, h }, n) => `${marked[n].dataset.ink}${[x, y, w, h].map(v => v.toFixed(1))}`)].join('|');
    if (key === measuredAs[i]) return;
    measuredAs[i] = key;
    fresh = true;
    const page: Page = pages[i] = { pen: new Pen(), spots: [], boxes: {} }, hue = i >= 1 && i <= 4 ? HUE.fire + i - 1 : HUE.teal, counts: Record<string, number> = {};
    // どの世界でも同じボタンには、印がないので、空いている組をここで割り当てる
    let free = max(0, ...marked.filter(el => !el.matches(BUTTON)).map(el => Number(el.dataset.slot ?? 0)));
    const parts = marked.flatMap((el, n) => {
      const pushed = el.matches(BUTTON);
      if (pushed) { el.dataset.slot = String(min(SLOTS - 1, ++free)); el.dataset.wash = el.matches('.btn-3d-primary') ? '0.42' : '0'; }
      const { w, h, ...at } = boxes[n], [x, y] = own.from(at.x, at.y), box = { x, y, w: w * own.size, h: h * own.size }, kind = pushed ? 'button' : el.dataset.ink;
      if (kind && w && h) page.boxes[kind] ??= box;
      return w && h ? [{ el, box, kind, slot: Number(el.dataset.slot ?? 0) }] : [];
    });
    for (const { el, box, kind, slot } of parts) {
      if (kind) DRAWS[kind]?.(page.pen, box, own.size, hue, slot, counts[kind] = (counts[kind] ?? -1) + 1, page.boxes);
      if (el.dataset.wash !== undefined) page.spots.push({ x: box.x + box.w / 2, y: box.y + box.h / 2, w: box.w / 2, h: box.h / 2, dye: dyeOf(el.dataset.chapter ?? id), rest: Number(el.dataset.wash), slot, seed: page.spots.length * 7.7 + i * 3.1 });
    }
  });
  if (fresh) drawnTimes.count++;
}

/** 部品の大きさが変わるたびに引き直し、指しているものを覚える。章が画面にある間、ずっと見張る */
export function watchNotes(root: HTMLElement) {
  let asked = 0;
  const ask = () => { cancelAnimationFrame(asked); asked = requestAnimationFrame(collect); };
  const size = new ResizeObserver(ask);
  /** 指しているものと、指したままにするもの */
  let pointed: HTMLElement | null = null;
  const aim = () => {
    goals.forEach(goal => goal.fill(0, 1));
    for (const one of [pointed, ...root.querySelectorAll<HTMLElement>('[data-kept]')]) {
      const i = (CHAPTERS as readonly string[]).indexOf(one?.closest('section')?.id ?? '');
      if (one?.isConnected && i >= 0) goals[i][Number(one.dataset.slot)] = 1;
    }
  };
  const watch = () => { for (const el of root.querySelectorAll(`.ac-stage, .ac-stage :is(${MARKED})`)) size.observe(el); };
  const change = new MutationObserver(() => { watch(); aim(); ask(); });
  watch();
  aim();
  change.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-kept'] });
  void document.fonts.ready.then(ask);
  const point = (event: Event) => { pointed = event.type === 'pointerleave' || event.type === 'focusout' ? null : (event.target as Element | null)?.closest?.<HTMLElement>('[data-slot]') ?? null; aim(); };
  root.addEventListener('pointerover', point);
  root.addEventListener('focusin', point);
  root.addEventListener('pointerleave', point);
  root.addEventListener('focusout', point);
  return () => {
    cancelAnimationFrame(asked);
    size.disconnect();
    change.disconnect();
    root.removeEventListener('pointerover', point);
    root.removeEventListener('focusin', point);
    root.removeEventListener('pointerleave', point);
    root.removeEventListener('focusout', point);
  };
}

/** 時計を進める。arrived は、着いたことのある章か。すばやく書き、離れるとゆっくり引く */
export function stepNotes(dt: number, arrived: (i: number) => boolean, calm: boolean) {
  slots.forEach((slot, i) => {
    if (arrived(i)) goals[i][0] = 1;
    for (let k = 0; k < SLOTS; k++) {
      const goal = goals[i][k], now = slot[k];
      if (goal === now) continue;
      slot[k] = calm ? goal : goal > now ? min(1, now + dt / (k ? 0.7 : 2.2)) : max(0, now - dt / (k ? 0.5 : 0.01));
    }
  });
}

/** まだ動いている途中の組があるか。動きを減らす設定では、景色は、何か変わったときだけ描き直すので、それを知らせる */
export const restless = () => goals.some((goal, i) => goal.some((v, k) => v !== slots[i][k]));

/** いま画面にかかっている、にじみ。場所と大きさは画面の px、向きはラジアン */
export function spotsNow(now: Sheet, shown: (i: number) => number) {
  const out: { x: number; y: number; w: number; h: number; dye: number; turn: number; seed: number; grown: number; faint: number }[] = [];
  for (let i = 0; i < CHAPTERS.length; i++) {
    const far = shown(i), spilt = far ? splashes(i) : [];
    if (!far || !(pages[i].spots.length + spilt.length)) continue;
    const view: View = lookAt(i, now);
    const put = (at: { x: number; y: number }, w: number, h: number, dye: number, turn: number, seed: number, grown: number, faint = 0) => {
      const [x, y] = toScreen([at.x, at.y], view), reach = max(w, h) * 1.6;
      if (grown < 0.004 || x < -reach || y < -reach - SPARE || x > innerWidth + reach || y > innerHeight + reach + SPARE) return;
      out.push({ x, y, w, h, dye, turn: view.turn + turn, seed, grown, faint });
    };
    for (const spot of pages[i].spots) {
      const came = 1 - (1 - slots[i][0]) ** 2, on = spot.slot ? 1 - exp(-slots[i][spot.slot] * 3.2) : 0;
      put(spot, spot.w * view.unit, spot.h * view.unit, spot.dye, 0, spot.seed, max(spot.rest * came, on) * far);
    }
    for (const one of spilt) put(one, one.r * view.unit, one.r * view.unit, one.dye, one.turn, one.seed, one.grown * far, one.faint);
  }
  // 数が多いときは、薄いものから省く
  return out.sort((a, b) => b.grown - a.grown).slice(0, SPOTS);
}
