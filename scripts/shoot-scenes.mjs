// 世界のページの背景を、文字も部品もない 1 枚の絵にする（src/assets/emblems/scenes/）。入口の銀河（components/cover/starmap/）で、行き先の球の中に見せる。
// piece を付けた世界は、入口の宇宙を流れるかけらの絵（src/assets/worlds/）も、同じ景色から作る。
// ゲームの画像は使わず、このサイトのために作った景色だけを写す。世界のページの景色を変えたり、世界を足したりしたら、もう一度動かす。
// 使い方: npm run dev を動かしたまま、node scripts/shoot-scenes.mjs <Chrome の場所> <ffmpeg の場所> [世界の名前...]
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openChrome, sleep } from './lib/chrome.mjs';

const [bin, ffmpeg, ...only] = process.argv.slice(2);
if (!bin || !ffmpeg) throw Error('Chrome と ffmpeg の場所を渡してください');
const SITE = process.env.SITE ?? 'http://localhost:3000/';
const out = fileURLToPath(new URL('../src/assets/emblems/scenes/', import.meta.url));
const pieces = fileURLToPath(new URL('../src/assets/worlds/', import.meta.url));
const VIEW = { width: 1280, height: 720 };
/** 絵の大きさ。球の中では、まわりを回ると景色が横へずれるので、少し横に長くしておく */
const SIZE = { width: 512, height: 384 };
/** かけらの絵の大きさ（ほかのかけらと同じ。scripts/make-cover-worlds.py） */
const PIECE = { width: 960, height: 540 };

/** どの景色を写すか：at はページのどこまで送るか（0〜1）、x は絵の真ん中にする所（画面の幅を 1 とする）、wait は待つ長さ（ミリ秒）、when は、ページに信じさせる日時（訪問者の時計で空や季節が変わる世界は、いつ動かしても同じ絵になるように決めておく） */
const SHOTS = {
  // いつものサイトは、夜の配色の設計図にする（昼のままだと、白い球になって、白い標志が見えない）
  sora: { at: 0, x: 0.5, scene: '#cover canvas, main canvas', first: `document.querySelector('[aria-label="Toggle Light/Dark Theme"]').click()` },
  strand: { at: 0, x: 0.5, wait: 9000 }, cyber: { at: 0, x: 0.55 }, portal: { at: 0, x: 0.55 }, outer: { at: 0.16, x: 0.7 },
  ring: { at: 0.86, x: 0.55 }, kratos: { at: 0, x: 0.62 }, rift: { at: 0, x: 0.5 },
  sky: { at: 0, x: 0.66 }, rebirth: { at: 0.86, x: 0.5 }, pair: { at: 0, x: 0.5 },
  rescue: { at: 0.16, x: 0.66 }, last: { at: 0.16, x: 0.5 }, well: { at: 0.5, x: 0.5 },
  ghost: { at: 0, x: 0.7 }, astro: { at: 0.16, x: 0.67 }, persona: { at: 0, x: 0.34, piece: true }, nier: { at: 0, x: 0.62, piece: true },
  zelda: { at: 0, x: 0.62, piece: true }, xvi: { at: 0, x: 0.65 }, dive: { at: 0, x: 0.7 }, arc: { at: 0.84, x: 0.6 },
  scarlet: { at: 0, x: 0.68 }, ryza: { at: 0, x: 0.64 }, walk: { at: 1, x: 0.5 }, gta6: { at: 1, x: 0.54, piece: true },
  rdr2: { at: 1, x: 0.56, piece: true }, wilds: { at: 0, x: 0.66, piece: true }, siege: { at: 0.16, x: 0.4 }, sifu: { at: 0, x: 0.7 },
  ori: { at: 0, x: 0.58, piece: true }, doctor: { at: 0, x: 0.62, piece: true }, dmc: { at: 0, x: 0.7, piece: true }, arcane: { at: 1, x: 0.67, wait: 7000, piece: true },
  control: { at: 0, x: 0.73, piece: true }, fallout: { at: 0, x: 0.72, piece: true }, miside: { at: 0, x: 0.8, piece: true }, mgs: { at: 0, x: 0.55, piece: true },
  splat: { at: 0, x: 0.5, piece: true }, hifi: { at: 0, x: 0.6, piece: true },
  // 街は、紙に刷った写真として、画面の要素で敷いてある
  mario: { at: 1, x: 0.56, wait: 7000, scene: '.world-scene, .mo-photo-evening, .mo-photo-evening *', piece: true },
  kirby: { at: 0, x: 0.69, piece: true },
  forest: { at: 0, x: 0.62, wait: 4000, when: '2026-07-10T11:00', piece: true },
  pt: { at: 0, x: 0.49, wait: 3000, piece: true },
};
mkdirSync(out, { recursive: true });
const { work, send, run, close } = await openChrome(bin);
try {
  await send('Page.enable'); // これがないと、下の when の仕掛けが動かない
  await send('Emulation.setDeviceMetricsOverride', { ...VIEW, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  await send('Page.navigate', { url: SITE });
  await sleep(1500);
  await run("sessionStorage.setItem('sora-reader-v1:omote-warned','1');localStorage.setItem('sora-reader-v1:unsealed','1')");
  for (const [id, { at, x, wait = 1500, scene = '.world-scene', first, piece, when }] of Object.entries(SHOTS)) {
    if (only.length && !only.includes(id)) continue;
    // 時計はふつうに進めたまま、はじまりの日時だけをずらす
    const watch = when && await send('Page.addScriptToEvaluateOnNewDocument', { source: `{ const Real = Date, off = +new Real('${when}') - Real.now(); globalThis.Date = class extends Real { constructor(...all) { if (all.length) super(...all); else super(Real.now() + off); } static now() { return Real.now() + off; } }; }` });
    await send('Page.navigate', { url: `${SITE}?world=${id}` });
    await sleep(1500);
    // 初回の読み込みが長引いても、空白や一つ前の世界で写真を置き換えない。
    const ready = () => run(`new URL(location.href).searchParams.get('world') === '${id}' &&
      (s => !!s && s.width && s.height && getComputedStyle(s).opacity === '1')(document.querySelector('${scene}'))`);
    for (let i = 0; i < 180 && !await ready(); i++) await sleep(250);
    if (!await ready()) throw Error(`景色を撮れませんでした: ${id}`);
    if (first) await run(first);
    // 文字のうしろに霧や暗がりを集める世界があるので、その印も外す
    await run(`document.querySelectorAll('.st-fog').forEach(one => one.classList.remove('st-fog'));
      document.head.insertAdjacentHTML('beforeend', '<style>body *{visibility:hidden!important}:is(${scene}){visibility:visible!important}html{scroll-behavior:auto!important;scrollbar-width:none}</style>');
      scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * ${at}, behavior: 'instant' })`);
    await sleep(wait);
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    const png = join(work, `${id}.png`);
    writeFileSync(png, Buffer.from(data, 'base64'));
    const width = Math.round((VIEW.height * SIZE.width) / SIZE.height);
    const left = Math.round(Math.min(VIEW.width - width, Math.max(0, x * VIEW.width - width / 2)));
    const save = (filter, { width: w, height: h }, folder) => execFileSync(ffmpeg, ['-v', 'error', '-y', '-i', png, '-vf', `${filter}scale=${w}:${h}:flags=lanczos`, '-c:v', 'libwebp', '-quality', '82', join(folder, `${id}.webp`)]);
    save(`crop=${width}:${VIEW.height}:${left}:0,`, SIZE, out);
    if (piece) save('', PIECE, pieces);
    if (watch) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: watch.identifier });
    console.log(id);
  }
} finally {
  await close();
}
