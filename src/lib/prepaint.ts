import { FLAT, LIFTED, PLAIN } from './swatches';

/** 見本を出しておくコマ数。描く命令が、GPU へ届ききるまで */
const HOLD = 4;
/** タッチの端末で、1 度に出す見本の数。力の弱い端末は、1 つずつしか組み立てられず、まとめて頼むと、何秒も、押しても動かなくなる */
const PORTION = 8;
/** 手が止まったとみなすまで（ミリ秒） */
const REST_MS = 3000;
const MOVES = ['pointermove', 'pointerdown', 'wheel', 'scroll', 'keydown'];

/** 見本を並べた紙。大きさは、どの画面でも 1 画面に収まる（画面の外にはみ出した見本は、描かれない） */
const SHEET = 'position:absolute;inset:0;display:grid;grid-template-columns:repeat(auto-fill,28px);grid-auto-rows:28px;align-content:start;gap:4px;overflow:hidden;';

async function frames(count: number) {
  for (let i = 0; i < count; i++) await new Promise(done => requestAnimationFrame(done));
}

/** 手が止まるまで待つ */
const rested = () => new Promise<void>(done => {
  let timer = 0;
  const again = () => { clearTimeout(timer); timer = window.setTimeout(end, REST_MS); };
  const end = () => { MOVES.forEach(kind => removeEventListener(kind, again)); done(); };
  MOVES.forEach(kind => addEventListener(kind, again, { passive: true }));
  again();
});

/**
 * 絵の具の見本（lib/swatches.ts）を 1 度だけ描いて、使う描き方を、ひととおりブラウザに組み立てさせておく。サイトを開いたとき、1 回だけ呼ぶ。
 * まとめて頼むと、いくつも同時に組み立ててくれるので、合わせて 0.5 秒ほどで済む。その間は画面が止まるが、開いた直後
 * （表版の白い注意書き・宇宙の入口の暗転・世界のページが届く前の、何もない間）なので、動きは途切れない。
 * 組み立てたものはブラウザが覚えているので、2 度目からは、ほとんど時間がかからない。
 * 作品や記事への直接リンクで来た人（reading）は、開いてすぐに読み始めるので、手が止まるのを待つ。
 * meanwhile は、画面が止まっているうちに、一緒に済ませておくこと（音の出口を開く）
 */
export async function prepaint(reading: boolean, meanwhile: () => void) {
  const touch = matchMedia('(pointer: coarse)').matches;
  // つかえるのは Chromium の描き方のため。ほかのブラウザは、確かめていないので、何もしない
  if (!('userAgentData' in navigator) || (reading && touch)) return;
  // 先に、開いた画面そのものを見せる
  await (reading ? rested() : frames(2));
  const table = Object.assign(document.createElement('div'), { inert: true });
  table.setAttribute('aria-hidden', 'true');
  // いちばん手前に置く（うしろに隠れると、描かれない）。色は、どれも見えないほど薄い
  table.style.cssText = `--dot:${1 / devicePixelRatio}px;position:fixed;inset:0;z-index:2147483647;pointer-events:none;contain:strict;color:rgb(128 128 128 / 0.01)`;
  const papers = [[FLAT, 'opacity:0.004'], [PLAIN, 'opacity:0.004'], [LIFTED, '']] as const;
  const all = papers.flatMap(([samples], paper) => samples.map(sample => ({ sample, paper })));
  const size = touch ? PORTION : all.length;
  let moving = false;
  const pause = () => { moving = true; };
  if (touch) addEventListener('scroll', pause, { passive: true });
  for (let from = 0; from < all.length; from += size) {
    // 画面を動かしている間は、次の見本を描かない。1 回目の音の用意は待たせない。
    if (from && moving) {
      table.replaceChildren();
      await rested();
      moving = false;
    }
    const now = all.slice(from, from + size);
    table.innerHTML = papers.map(([, look], paper) => `<div style="${SHEET}${look}">${now.filter(one => one.paper === paper).map(one => one.sample).join('')}</div>`).join('');
    await Promise.all([...table.querySelectorAll('img')].map(image => image.decode().catch(() => {})));
    if (!from) document.body.append(table);
    await frames(HOLD / 2);
    if (!from) meanwhile();
    await frames(HOLD / 2);
  }
  if (touch) removeEventListener('scroll', pause);
  table.remove();
}
