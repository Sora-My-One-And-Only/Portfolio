import { EYES, EYE_RADIUS, MARK, STITCH } from '../mark-shape';
import { heights } from '../rabbit-fx/ridges';
import { setTabIcon } from '../tab-icon';
import { createBulge } from './bulge';
import { clamp, createPane, ease, type PageFx, type PageKit, type Spot } from './kit';

/** 押し上がるまで・見つめている長さ・見つかってから動かない間・引っこむまで（ミリ秒） */
const RISE_MS = 4600;
const STARE_MS = 9000;
const CAUGHT_MS = 420;
const SINK_MS = 360;
/** 回を重ねるほど、大きく、近くなる（画面の高さに対する、頭の大きさ） */
const SIZES = [0.72, 0.95, 1.25] as const;
/** 持ち上がる高さ（頭の大きさに対する割合） */
const LIFT = 0.085;
/** 毎コマ描くと重いので、間引く */
const FRAME_MS = 1000 / 30;

/** 影の細かさ（画面の何分の 1 か）。ぼかして引きのばすので、粗いほうが、ふちがやわらかい */
const COARSE = 5;

/**
 * 盛り上がった形の、影絵。線のうしろに敷いて、下の文章と写真を沈ませる。
 * 線ごとに四角く塗ると、ふちが段々に見えるので、1 枚の絵にしておく。
 */
function shadeOf(high: (x: number, y: number) => number, lift: number, colour: string) {
  const sheet = document.createElement('canvas');
  [sheet.width, sheet.height] = [Math.ceil(window.innerWidth / COARSE), Math.ceil(window.innerHeight / COARSE)];
  const pen = sheet.getContext('2d')!;
  pen.fillStyle = colour;
  for (let i = 0; i < sheet.width; i++) {
    let above = 0;
    for (let j = 0; j <= sheet.height + 1; j++) {
      const body = high(i * COARSE, j * COARSE);
      const at = j - (body * lift) / COARSE;
      if (body > 0.02) {
        pen.globalAlpha = clamp(body * 2.4);
        pen.fillRect(i, Math.min(above, at), 1, Math.max(1, Math.abs(at - above)));
      }
      above = at;
    }
  }
  return sheet;
}

/**
 * 手を止めている人のページの裏から、何かが押してくる。文字も写真もヘッダーも、その形に盛り上がり、上を横線が這う。
 * 顔はマウスのあった所を向き、息をしながら、じっとこちらを見ている。動くと、目だけがマウスを追ってから、音もなく引っこむ。
 * 飛びかかってはこない。気づくのが遅いほど、長く見られていたことになる。
 */
export function rise({ root, round, pointer, thump, done }: PageKit): PageFx {
  const { pane, remove: unpane } = createPane('rise');
  const [wide, tall] = [window.innerWidth, window.innerHeight];
  const canvas = document.createElement('canvas');
  const ratio = Math.min(1.5, window.devicePixelRatio || 1);
  [canvas.width, canvas.height] = [Math.round(wide * ratio), Math.round(tall * ratio)];
  pane.append(canvas);
  const ctx = canvas.getContext('2d')!;
  const style = getComputedStyle(pane);
  const [ink, paper] = [style.getPropertyValue('--c-ink').trim(), style.getPropertyValue('--c-bg').trim()];

  const land = heights(true);
  const unit = Math.min(tall * SIZES[Math.min(round, SIZES.length) - 1], wide * 0.92) / 78;
  // マウスのあった所の近くから出てくる。真下に出すと、見ていた文章が読めなくなるので、画面の真ん中へ寄せる。
  const rest = pointer() ?? { x: wide * 0.62, y: tall * 0.5 };
  const centre: Spot = { x: wide / 2 + (rest.x - wide / 2) * 0.55, y: tall / 2 + (rest.y - tall / 2) * 0.3 };
  const [left, top] = [centre.x - (MARK / 2) * unit, centre.y - 62 * unit];
  const high = (x: number, y: number) => land((x - left) / unit, (y - top) / unit);
  const bulge = createBulge(pane, root, high);

  // 高さは毎コマ変わらないので、線の折れ目ごとに、1 度だけ調べておく。
  const row = Math.max(11, tall / 78);
  const column = Math.max(6, wide / 240);
  const rows = Array.from({ length: Math.ceil(tall / row) + 4 }, (_, j) => {
    const y = j * row;
    return { y, body: Float32Array.from({ length: Math.ceil(wide / column) + 1 }, (__, i) => high(i * column, y)) };
  });
  const highest = LIFT * 78 * unit;
  const shade = shadeOf(high, highest, paper);
  const from = performance.now();
  let [frame, drawnAt, caughtAt, gazeAt] = [0, 0, 0, rest];
  let [over, seen] = [false, false];

  function eyes(lift: number, open: number) {
    for (const eye of EYES) {
      const at = { x: left + eye.x * unit, y: top + eye.y * unit - lift };
      const [dx, dy] = [gazeAt.x - at.x, gazeAt.y - at.y];
      const far = Math.hypot(dx, dy) || 1;
      const slide = Math.min(1, far / (unit * 16)) * unit * 1.6;
      const [x, y] = [at.x + (dx / far) * slide, at.y + (dy / far) * slide];
      ctx.globalAlpha = open;
      ctx.fillStyle = paper;
      ctx.strokeStyle = ink;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x, y, EYE_RADIUS * unit, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = unit * 0.95;
      ctx.stroke();
      ctx.beginPath();
      const arm = STITCH * unit;
      ctx.moveTo(x - arm, y - arm); ctx.lineTo(x + arm, y + arm);
      ctx.moveTo(x + arm, y - arm); ctx.lineTo(x - arm, y + arm);
      ctx.stroke();
    }
  }

  function paint(now: number) {
    frame = requestAnimationFrame(paint);
    if (now - drawnAt < FRAME_MS) return;
    drawnAt = now;
    const age = now - from;
    if (!caughtAt && age > RISE_MS + STARE_MS) noticed();
    const sunk = caughtAt ? clamp((now - caughtAt - CAUGHT_MS) / SINK_MS) : 0;
    if (sunk >= 1) { remove(); done(seen); return; }
    const up = ease(0, RISE_MS, age);
    // 見つかった間は、息も止める。
    const breath = caughtAt ? 1 : 1 + 0.06 * Math.sin(age / 620) * up;
    const share = up * breath * (1 - sunk * sunk);
    const lift = share * highest;
    bulge.lift(lift);

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, wide, tall);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'butt';
    const crawl = now / 900;
    for (const { y, body } of rows) {
      const point = (i: number) => {
        const x = i * column;
        return [x, y - body[i] * lift - (caughtAt ? 0 : 0.7 * share * Math.sin(x * 0.02 + crawl + y))] as const;
      };
      // 手前の盛り上がりが、奥の線を隠す。
      let start = -1;
      for (let i = 0; i <= body.length; i++) {
        const raised = i < body.length && body[i] > 0.05;
        if (raised && start < 0) start = i;
        if (raised || start < 0) continue;
        const span = Array.from({ length: i - start }, (_, n) => point(start + n));
        ctx.beginPath();
        span.forEach(([x, up2], n) => (n ? ctx.lineTo(x, up2) : ctx.moveTo(x, up2)));
        ctx.lineTo(span[span.length - 1][0], y + row);
        ctx.lineTo(span[0][0], y + row);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1;
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.beginPath();
        span.forEach(([x, up2], n) => (n ? ctx.lineTo(x, up2) : ctx.moveTo(x, up2)));
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = Math.min(1, 0.95 * share);
        ctx.stroke();
        start = -1;
      }
      ctx.beginPath();
      for (let i = 0; i < body.length; i++) { const [x, at] = point(i); if (i) ctx.lineTo(x, at); else ctx.moveTo(x, at); }
      ctx.strokeStyle = ink;
      ctx.lineWidth = 0.8;
      ctx.globalAlpha = 0.13 * share;
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'destination-over';
    ctx.globalAlpha = 0.9 * share;
    ctx.drawImage(shade, 0, highest - lift, wide, tall);
    ctx.globalCompositeOperation = 'source-over';
    eyes(lift, ease(RISE_MS * 0.55, RISE_MS * 0.85, age) * (1 - sunk));
  }
  function noticed() {
    if (caughtAt) return;
    // まだ出てきていないうちに動いた人には、目を合わせずに、すぐ引っこめる。
    seen = performance.now() - from > RISE_MS * 0.5;
    caughtAt = performance.now() - (seen ? 0 : CAUGHT_MS);
    if (seen) thump(0.42);
    setTabIcon('usual');
  }
  function remove() {
    if (over) return;
    over = true;
    cancelAnimationFrame(frame);
    bulge.remove();
    unpane();
    setTabIcon('usual');
  }

  setTabIcon('near');
  frame = requestAnimationFrame(paint);
  return { remove, noticed, move(at) { gazeAt = at; noticed(); } };
}
