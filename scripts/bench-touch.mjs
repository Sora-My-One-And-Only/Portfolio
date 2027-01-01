// node scripts/bench-touch.mjs <Chrome> [dist] [world ...]
// ローカル配信で、低速 CPU のスクロールを検証する。読み込み中の時間は bench-worlds で別に測る。
import { freemem } from 'node:os';
import { preview } from 'vite';
import { WORLD_IDS } from '../src/lib/worlds.ts';
import { host, observe, profiles } from './bench-worlds.mjs';
import { openChrome, sleep } from './lib/chrome.mjs';

const [bin, outDir = 'dist', ...ids] = process.argv.slice(2);
const worlds = ids.length ? ids : ['sora', ...WORLD_IDS];
if (!bin || !worlds.every(id => ['sora', ...WORLD_IDS].includes(id))) throw Error('node scripts/bench-touch.mjs <Chrome> [dist] [world ...]');
const debug = Number(process.env.CDP_PORT ?? 18449);

function rate(stamps = [], units = 1) {
  const gaps = stamps.slice(1).map((t, i) => (t - stamps[i]) / units).sort((a, b) => a - b);
  if (!gaps.length) return { hz: null, p95: null, max: null };
  const round = n => Math.round(10 * n) / 10;
  return {
    hz: round(1000 * gaps.length * units / (stamps.at(-1) - stamps[0])),
    p95: round(gaps[Math.ceil(gaps.length * 0.95) - 1]), max: round(gaps.at(-1)),
  };
}

/** Chrome の表示側の時刻。ページ側の rAF とは別に、2 つの目印の間だけ数える。 */
async function compositor(port) {
  const info = await fetch('http://127.0.0.1:' + port + '/json/version').then(r => r.json());
  const socket = new WebSocket(info.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  const pending = new Map(), swaps = [];
  let next = 0, start, end, finish;
  socket.onmessage = ({ data }) => {
    const { id, method, params, result, error } = JSON.parse(data);
    if (id) { pending.get(id)?.(result, error); pending.delete(id); }
    if (method === 'Tracing.tracingComplete') finish(params.dataLossOccurred);
    if (method === 'Tracing.dataCollected') for (const e of params.value) {
      if (e.name === 'perf-touch-start') start = e.ts;
      if (e.name === 'perf-touch-end') end = e.ts;
      if (e.name === 'Display::DrawAndSwap' && (e.ph === 'B' || e.ph === 'X')) swaps.push(e.ts);
    }
  };
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++next;
    pending.set(id, (result, error) => error ? reject(Error(error.message)) : resolve(result));
    socket.send(JSON.stringify({ id, method, params }));
  });
  return {
    begin() {
      start = end = undefined;
      swaps.length = 0;
      return call('Tracing.start', { categories: 'viz,blink.user_timing', options: 'record-until-full', transferMode: 'ReportEvents' });
    },
    async end() {
      const finished = new Promise(resolve => { finish = resolve; });
      await call('Tracing.end');
      if (await finished || !start || !end) throw Error('Incomplete trace');
      const list = swaps.filter(ts => ts >= start && ts <= end).sort((a, b) => a - b);
      const full = rate([start, ...list, end], 1000);
      return { ...rate(list, 1000), count: list.length, wall: Math.round(list.length * 1e7 / (end - start)) / 10, max: full.max };
    },
    close: () => socket.close(),
  };
}

function begin() {
  performance.mark('perf-touch-start');
  const frame = window.bench.t = [];
  window.bench.startBg = window.bench.presents?.length ?? 0;
  requestAnimationFrame(function tick(t) {
    frame.push(t);
    if (frame.length < 1500) requestAnimationFrame(tick);
  });
  return [scrollY, performance.now()];
}
function end() {
  performance.mark('perf-touch-end');
  return [scrollY, performance.now(), bench.t, bench.errors, document.documentElement.dataset.scene, bench.presents?.slice(bench.startBg)];
}

const server = await preview({ configFile: false, envDir: false, logLevel: 'error', build: { outDir }, preview: { host: '127.0.0.1', port: 0 } });
let browser, trace;
try {
  browser = await openChrome(bin, debug);
  const { send, run } = browser;
  const { width, height, memory, dpr, cpu } = profiles.low;
  await send('Page.enable');
  await send('Network.enable');
  await send('Network.setBlockedURLs', { urls: ['https://*'] });
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  if (!await send('Emulation.setCPUThrottlingRate', { rate: cpu })) throw Error('CPU throttling failed');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: '(' + observe + ')(' + memory + ')' });
  trace = await compositor(debug);
  const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/?world=';
  for (const id of worlds) {
    await send('Page.navigate', { url: 'about:blank' });
    await sleep(420);
    await send('Page.navigate', { url: base + id });
    const deadline = Date.now() + 90000;
    while (!await run('window.bench?.done && bench.id === "' + id + '"') && Date.now() < deadline) await sleep(100);
    if (!await run('window.bench?.ready && bench.id === "' + id + '"')) {
      console.log(JSON.stringify({ id, failed: true, errors: await run('window.bench?.errors') }));
      process.exitCode = 1;
      continue;
    }
    await sleep(2300);
    await trace.begin();
    await sleep(120);
    const load = host();
    const [from, t0] = await run('(' + begin + ')()'), positions = [];
    const point = y => [{ x: 119, y, radiusX: 6, radiusY: 6, id: 1 }];
    for (const distance of [440, 440, 370]) {
      const touch = async (type, touchPoints) => {
        if (!await send('Input.dispatchTouchEvent', { type, touchPoints })) throw Error('Touch failed');
      };
      await touch('touchStart', point(602));
      const t = performance.now();
      let pixels = 0;
      do {
        await sleep(15);
        pixels = Math.min(distance, (performance.now() - t) * 0.475);
        await touch('touchMove', point(602 - pixels));
      } while (pixels < distance);
      await sleep(120);
      await touch('touchEnd', []);
      await sleep(140);
      positions.push(await run('scrollY'));
    }
    const [to, t1, stamps, errors, scene, background] = await run('(' + end + ')()');
    const finish = host();
    await sleep(120);
    const swap = await trace.end(), bg = rate(background ?? []), ui = rate(stamps);
    const cpuBusy = Math.round(100 * (1 - (finish.idle - load.idle) / (finish.total - load.total)));
    console.log(JSON.stringify({
      id, from, to, ms: Math.round(t1 - t0), positions, scene, errors,
      hz: ui.hz, p95: ui.p95, swapHz: swap.wall, swapP95: swap.p95, swapMax: swap.max, swap: swap.count,
      bg: bg.hz, bg95: bg.p95, cpuBusy, freeMB: Math.round(freemem() / 1e6),
    }));
    if (errors.length || !swap.hz || from >= to || scene === 'off') process.exitCode = 1;
  }
} finally {
  trace?.close();
  await browser?.close();
  await server.close();
}
