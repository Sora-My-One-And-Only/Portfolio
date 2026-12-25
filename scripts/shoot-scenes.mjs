// 世界のページの背景を、文字も部品もない 1 枚の絵にする（src/assets/emblems/scenes/）。入口の銀河（components/cover/starmap/）で、行き先の球の中に見せる。
// ゲームの画像は使わず、このサイトのために作った景色だけを写す。世界のページの景色を変えたり、世界を足したりしたら、もう一度動かす。
// 使い方: npm run dev を動かしたまま、node scripts/shoot-scenes.mjs <Chrome の場所> <ffmpeg の場所> [世界の名前...]
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [chrome, ffmpeg, ...only] = process.argv.slice(2);
if (!chrome || !ffmpeg) throw Error('Chrome と ffmpeg の場所を渡してください');
const SITE = process.env.SITE ?? 'http://localhost:3000/';
const PORT = Number(process.env.CDP_PORT ?? 9449);
const out = fileURLToPath(new URL('../src/assets/emblems/scenes/', import.meta.url));
const VIEW = { width: 1280, height: 720 };
/** 絵の大きさ。球の中では、まわりを回ると景色が横へずれるので、少し横に長くしておく */
const SIZE = { width: 512, height: 384 };

/** どの景色を写すか：at はページのどこまで送るか（0〜1）、x は絵の真ん中にする所（画面の幅を 1 とする）、wait は待つ長さ（ミリ秒） */
const SHOTS = {
  // いつものサイトは、夜の配色の設計図にする（昼のままだと、白い球になって、白い標志が見えない）
  sora: { at: 0, x: 0.5, scene: '#cover canvas, main canvas', first: `document.querySelector('[aria-label="Toggle Light/Dark Theme"]').click()` },
  strand: { at: 0, x: 0.5, wait: 9000 }, cyber: { at: 0, x: 0.55 }, portal: { at: 0, x: 0.55 }, outer: { at: 0.16, x: 0.7 },
  ring: { at: 0.86, x: 0.55 }, kratos: { at: 0, x: 0.62 }, rift: { at: 0, x: 0.5 },
  sky: { at: 0, x: 0.66 }, rebirth: { at: 0.86, x: 0.5 }, pair: { at: 0, x: 0.5 },
  rescue: { at: 0.16, x: 0.66 }, last: { at: 0.16, x: 0.5 }, well: { at: 0.5, x: 0.5 },
};
const sleep = ms => new Promise(resolve => { setTimeout(resolve, ms); });

async function connect(profile) {
  const running = spawn(chrome, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  let page;
  for (let i = 0; i < 80 && !page; i++) {
    await sleep(120);
    page = await fetch(`http://127.0.0.1:${PORT}/json`).then(r => r.json()).then(all => all.find(one => one.type === 'page'), () => undefined);
  }
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(resolve => { socket.onopen = resolve; });
  const waiting = new Map();
  socket.onmessage = ({ data }) => { const { id, result } = JSON.parse(data); waiting.get(id)?.(result); };
  let count = 0;
  const send = (method, params = {}) => new Promise(resolve => { waiting.set(++count, resolve); socket.send(JSON.stringify({ id: count, method, params })); });
  return { send, run: async expression => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value, close: async () => { await send('Browser.close'); await new Promise(resolve => { running.once('exit', resolve); }); } };
}

const work = mkdtempSync(join(tmpdir(), 'scenes-'));
mkdirSync(out, { recursive: true });
const { send, run, close } = await connect(join(work, 'profile'));
try {
  await send('Emulation.setDeviceMetricsOverride', { ...VIEW, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  await send('Page.navigate', { url: SITE });
  await sleep(1500);
  await run("sessionStorage.setItem('sora-reader-v1:omote-warned','1');localStorage.setItem('sora-reader-v1:unsealed','1')");
  for (const [id, { at, x, wait = 1500, scene = '.world-scene', first }] of Object.entries(SHOTS)) {
    if (only.length && !only.includes(id)) continue;
    await send('Page.navigate', { url: `${SITE}?world=${id}` });
    await sleep(1500);
    // 景色が見え始めるまで待つ
    for (let i = 0; i < 40 && !(await run(`(s => !!s && getComputedStyle(s).opacity === '1')(document.querySelector('${scene}'))`)); i++) await sleep(250);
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
    execFileSync(ffmpeg, ['-v', 'error', '-y', '-i', png, '-vf', `crop=${width}:${VIEW.height}:${left}:0,scale=${SIZE.width}:${SIZE.height}:flags=lanczos`, '-c:v', 'libwebp', '-quality', '82', join(out, `${id}.webp`)]);
    console.log(id);
  }
} finally {
  await close();
  rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
