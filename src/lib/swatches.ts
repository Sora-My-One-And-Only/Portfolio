/**
 * 絵の具の見本（lib/prepaint.ts が、画面が動き出す前に、1 度だけ描く）。
 *
 * ブラウザ（Chromium）は、新しい種類の絵をはじめて描く瞬間に、GPU のプログラムを組み立てる。1 つに 0.1 秒ほどかかることがあり、
 * その間は、背景の景色も、文字も、ぜんぶ止まる。世界のページでは、章に着くたびに、その章だけの種類（角の丸い円錐グラデーション・
 * ぼかした影・色を変えた写真など）がまとめて出てくるので、はじめて着いた章のたびに、つかえていた。
 *
 * 種類は、おおよそ「形（四角・角丸・線・文字）× 塗り（色・グラデーションと色の数・絵・色を変えた絵・ぼかし）× 切り抜きの有無」で決まり、
 * 色・大きさ・数値は関係ない。だから、小さな見本で足りる。
 * 新しい種類を使ったら、ここに足す。足りないものは、Chrome の記録（disabled-by-default-gpu.dawn の CreatePipelineAsyncEvent）で分かる。
 */

/** 透ける絵（色はほとんど見えない）と、写真のように圧縮した絵。この 2 つは、描き方が違う */
const GLASS = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAIklEQVR42mNkYGhgFGBgYCAXszAIMFAERg0YNWDUgMFiAAAitAKfQQqdHgAAAABJRU5ErkJggg==';
const PHOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDACgcHiMeGSgjISMtKygwPGRBPDc3PHtYXUlkkYCZlo+AjIqgtObDoKrarYqMyP/L2u71////m8H////6/+b9//j/2wBDASstLTw1PHZBQXb4pYyl+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj/wAARCAAQABADASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAAAf/EABUQAQEAAAAAAAAAAAAAAAAAAAAR/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAH/xAAWEQEBAQAAAAAAAAAAAAAAAAAAARH/2gAMAwEAAhEDEQA/AGGGGGpK/9k=';

const box = (style: string, inner = '') => `<div style="width:28px;height:28px;${style}">${inner}</div>`;
const pic = (source: string, style = '') => `<img src="${source}" alt="" style="display:block;width:28px;height:28px;${style}">`;
const svg = (inner: string, style = '') => `<svg viewBox="0 0 28 28" style="display:block;width:28px;height:28px;${style}">${inner}</svg>`;

/** 色の数。4 つまで・8 つまで・それより多いもので、描き方が替わる */
const FEW = '#f001,#0000 50%,#00f1';
const MANY = '#f001,#0000 20%,#00f1 40%,#0000 60%,#0f01 80%,#0000';
const LOTS = '#f001,#0f01 10%,#00f1 20%,#0000 30%,#ff01 40%,#0ff1 50%,#f0f1 60%,#0000 70%,#fff1 80%,#0001 90%,#0f01';
/** 色を混ぜて作った色（color-mix）は、色の空間の変換が入る */
const MIXED = 'color(srgb 1 0 0 / 0.1),#0000';
const BLEND = 'color(srgb 1 0 0 / 0.1),#0000 20%,#00f1 40%,#0000 60%,#0f01';
const ROUND = 'border-radius:9px;';
const CLIP = 'overflow:hidden;border-radius:9px;';
const TURN = 'transform:rotate(7deg);';
/** まわりの枠から、片側だけはみ出す置き方。枠をすっかり覆うと、枠の形をそのまま塗るだけになり、描き方が替わる */
const OVER = 'margin:-5px;width:24px;height:24px;';
/** 枠に合わせて切った絵 */
const COVER = 'object-fit:cover;height:17px;';
const HUGE = 'font:200px/28px serif;overflow:hidden;';
const INK = 'rgb(255 0 0 / 0.02)';
/** 包む枠を透けさせられない見本のための、見えない濃さの色 */
const FAINT = 'rgb(0 255 0 / 0.01)';
/** 絵の具を置く板と、同じ大きさになる見本（端数が出ると、描き方が替わる）。--dot は、画面の 1 ドット（lib/prepaint.ts） */
const full = (size: number) => `width:calc(${size} * var(--dot));height:calc(${size} * var(--dot));background:linear-gradient(${FAINT},#0000);`;

const BLOB = '<path d="M3 20C8 2 18 30 25 6L20 26Z" fill="#0f01"/>';
const STROKE = '<path d="M3 20C8 2 18 30 25 6" fill="none" stroke="#f001" stroke-width="2"/>';
/** 曲がりの多い、大きな形。小さな形とは、塗り方が違う */
const COAST = `<path d="M0 0${'q1 .2 0 .46q-1 .2 0 .46'.repeat(30)}H28V0Z" fill="#0f01"/>`;
const mask = (id: string) => `<defs><mask id="${id}"><rect width="28" height="28" fill="#888"/></mask></defs><g mask="url(#${id})">${BLOB}${STROKE}</g>`;

/** 1 枚の紙に、まとめて描かれるもの */
export const FLAT = [
  ...['conic', 'radial', 'linear'].flatMap(kind => [FEW, MANY].flatMap(colors => [ROUND, ''].map(shape => box(`${shape}background:${kind}-gradient(${colors})`)))),
  box(`background:linear-gradient(${LOTS})`), box(`background:linear-gradient(${BLEND})`),
  ...['radial', 'linear'].flatMap(kind => [ROUND, ''].map(shape => box(`${shape}background:${kind}-gradient(${MIXED})`))), ...['linear', 'radial'].flatMap(kind => [ROUND, ''].map(shape => box(`${shape}opacity:0.5;background:${kind}-gradient(${FEW})`))),
  // 絵：そのまま・角丸・薄く・傾けて・枠に合わせて切って・角の丸い枠の中で
  pic(PHOTO), pic(PHOTO, ROUND), pic(PHOTO, 'opacity:0.5'), pic(PHOTO, TURN), box(CLIP, pic(PHOTO, TURN)),
  pic(GLASS, ROUND), pic(GLASS, `${COVER}border-radius:5px`), pic(GLASS, `${TURN}opacity:0.5`), pic(GLASS, `${TURN}${COVER}`), box(CLIP, pic(GLASS, 'margin:-5px;width:24px;height:24px;border-radius:4px;opacity:0.5')),
  // 色を変えた絵は、変える数だけ、描き方が替わる
  ...['brightness(0.6)', 'brightness(0.6) saturate(0.5)', 'sepia(1) saturate(0.7) brightness(0.9)', 'sepia(1) saturate(0.7) brightness(0.9) contrast(0.9)', 'grayscale(1) contrast(1.5) brightness(1.1) sepia(1) hue-rotate(165deg) saturate(2.6)',
    'blur(1px)', 'blur(3px)', 'blur(5px)', 'drop-shadow(0 1px 1px #0002)', 'drop-shadow(0 1px 8px #0002)', 'brightness(0.8) drop-shadow(0 4px 6px #0002)'].map(change => pic(GLASS, `filter:${change}`)),
  svg(BLOB, `${TURN}filter:drop-shadow(0 1px 1px #0002)`), pic(GLASS, 'mix-blend-mode:multiply'), pic(GLASS, 'mix-blend-mode:screen'),
  // 途中まで見せる絵と、絵の形に切り抜いた色（設定資料集の、線画から色へ替わるうさぎ）
  pic(PHOTO, 'mask:linear-gradient(90deg,#000 40%,#0000 45%)'), box(`background:#0f01;mask:url(${GLASS}) 0 0/100% 100%,linear-gradient(90deg,#0000 40%,#000 45%);mask-composite:intersect`),
  // 角の丸い枠の中の、角の丸いもの
  box(CLIP, box(`${ROUND}${OVER}background:linear-gradient(${FEW})`)), box(CLIP, pic(GLASS, `${ROUND}${OVER}`)),
  // 文字は、大きくなると、描き方が替わる
  box('', 'A字'), box(CLIP, 'A字'), box(HUGE, '字'), box(`${CLIP}${HUGE}`, '字'),
  svg(STROKE + BLOB), box(CLIP, svg(STROKE + BLOB)), box(CLIP, svg('<path d="M-3 5L30 9L25 35Z" fill="#f001"/>')), svg(mask('swatch-a')), svg(mask('swatch-b'), TURN),
  box('overflow:hidden', svg(COAST, 'width:300px;height:300px')), box(CLIP, box(`${ROUND}margin:5px;background:#f001`)),
  box('border:4px solid #f001;border-left-color:#0f01;border-radius:4px'),
  // 影は、ぼかしの広さで、描き方が替わる。落とす先が離れていて、物に隠れる所がない影も、別の描き方になる
  box(`box-shadow:0 40px 3px ${INK}`),
  // 大きな楕円の内側の影と、角の丸みがそろわない大きな枠の影。小さな見本とは、ぼかす手順が違う
  ...[`border-radius:50%;box-shadow:inset 0 0 34px ${INK}`, `border-radius:5px 9px;box-shadow:0 0 5px ${INK}`].map(shade => box(`width:200px;height:120px;${shade}`)),
  box(`border-radius:4px;box-shadow:0 1px 2px ${INK}`), box(`${ROUND}box-shadow:0 2px 6px ${INK};background:#0001`), box(`${TURN}border-radius:5px;box-shadow:0 0 50px ${INK}`),
  ...[0.6, 1, 2, 3, 6, 14, 18, 40].map(soft => box(`box-shadow:inset 0 0 ${soft}px ${INK}`)), ...[0.6, 1, 3, 9, 30].map(soft => box(`border-radius:5px 9px;box-shadow:0 0 ${soft}px ${INK},inset 0 0 ${soft}px ${INK}`)),
];

/** 曲がった形（パス）が 1 つもない紙。縁をなめらかにするための下描きを使わないので、同じものでも、上の紙とは描き方が違う */
export const PLAIN = [
  // 色のたくさんあるグラデーション（網目や、細かい縞）
  box(`${ROUND}background:linear-gradient(${LOTS})`), box(CLIP, box(`${ROUND}${OVER}background:linear-gradient(${LOTS})`)),
  // 角の丸い枠の中の絵と、濃い色
  box(CLIP, pic(GLASS, TURN)), box(CLIP, pic(GLASS, `${TURN}${COVER}`)), box(CLIP, pic(PHOTO, OVER)), box(CLIP, box(`${OVER}background:#888`)),
];

/** 1 枚ずつ別の板になって、重ねるときに描かれるもの。包む枠を透けさせると、描き方が替わるので、色のほうを薄くしておく */
export const LIFTED = [
  box('', 'A字'), box(HUGE, '字'), box(CLIP, 'A字'),
  ...['brightness(0.6)', 'brightness(0.6) saturate(0.5)'].flatMap(change => [...['', TURN, `${TURN}opacity:0.5;`].map(way => box(`will-change:filter;filter:${change};${way}`, pic(GLASS))), box(`${full(64)}will-change:filter;filter:${change};${TURN}`)]),
  // ぼけた文字が、くっきりしていく間は、ぼかしの広さごとに、描き方が替わる
  ...[1.2, 0.9, 0.5, 0.3].map(soft => box(`will-change:filter;filter:blur(${soft}px)`, 'A字')),
  ...[0.5, 3].map(soft => box(`will-change:filter;filter:blur(${soft}px)`, pic(GLASS))), box(`will-change:transform;${TURN}filter:drop-shadow(0 2px 6px #0001)`, `A${pic(GLASS)}`),
  // 端数のある場所に動いた板の、ぼけない影。62 は、影のためにまわりへ足される 1 ドットずつを引いた分
  ...[full(62), ''].map(size => box(`${size}will-change:transform;transform:scale(1.03) translate(0.3px,0.4px);filter:drop-shadow(0 2px 0 #0001)`, size ? '' : `A${pic(GLASS)}`)),
  ...['opacity:0.5;', 'mask:linear-gradient(#000,#0000);', 'mix-blend-mode:multiply;', 'mix-blend-mode:screen;', 'mix-blend-mode:hard-light;'].flatMap(kind => ['', TURN].map(way => box(`will-change:transform;${way}${kind}`, `A${pic(GLASS)}`))),
  box(`will-change:transform;${TURN}background:${FAINT}`), ...['', `A${pic(GLASS)}`].map(inner => box(`will-change:transform;${CLIP}`, box(`will-change:transform;${TURN}background:${FAINT}`, inner))),
  box(`will-change:transform;${CLIP}`, box('will-change:filter;filter:grayscale(1) contrast(1.15) brightness(1.18)', pic(GLASS))),
  box('backdrop-filter:blur(4px)'), box('backdrop-filter:blur(10px) brightness(0.99)'),
];
