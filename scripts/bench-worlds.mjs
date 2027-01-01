// npm run build → node scripts/bench-worlds.mjs <Chrome> [dist] [desk,mid,low] [world ...]
// 1 つずつ開く。数値は実機の FPS ではなく、この端末での、同じ動きの比較用。結果は 1 行に 1 ページの JSON。
// BENCH_BEFORE に元のビルド先を渡すと、同じ世界の前後を続けて測る。先に測る側を世界ごとに交替する。
// 同じ一覧を BENCH_REVERSE=1 でもう 1 周すると、シェーダーなどの初回の待ちを両方で測れる。
// BENCH_SETTLE=4 なら、次のページを開く前に最大約 4 秒、ホストの負荷が落ち着くのを待つ。
import { pathToFileURL } from 'node:url';
import { cpus, freemem } from 'node:os';
import { preview } from 'vite';
import { openChrome, sleep } from './lib/chrome.mjs';
import { WORLD_IDS } from '../src/lib/worlds.ts';

export const profiles = {
  desk: { width: 1440, height: 900, dpr: 1, cpu: 1, mbps: 100, latency: 15, memory: 8 },
  mid: { width: 412, height: 892, dpr: 2.625, cpu: 3, mbps: 20, latency: 55, memory: 8 },
  low: { width: 360, height: 800, dpr: 2, cpu: 6, mbps: 8, latency: 120, memory: 4 },
};
// 新しい文書ができた時点で観測を始める。表示したいページは、開封済みの読者のもの。
export function observe(memory) {
  if (window !== top || location.hostname !== '127.0.0.1') return;
  localStorage.clear();
  sessionStorage.clear();
  sessionStorage.setItem('sora-reader-v1:omote-warned', '1');
  localStorage.setItem('sora-reader-v1:unsealed', '1');
  Object.defineProperty(navigator, 'deviceMemory', { value: memory });
  performance.setResourceTimingBufferSize(1500);
  const id = new URL(location.href).searchParams.get('world');
  const stats = window.bench = { id, content: null, ready: null, errors: [], tasks: [] };
  // ワーカーから届いた背景だけを計測。ロゴやスクロールの更新回数とは分ける。
  if (typeof ImageBitmapRenderingContext !== 'undefined') {
    const proto = ImageBitmapRenderingContext.prototype, transfer = proto.transferFromImageBitmap;
    proto.transferFromImageBitmap = function (frame) {
      const out = transfer.call(this, frame);
      if (this.canvas.classList?.contains('world-scene')) (stats.presents ??= []).push(performance.now());
      return out;
    };
  }
  if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined') {
    const send = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (message, ...rest) {
      if (message?.init instanceof OffscreenCanvas) this.addEventListener('message', ({ data }) => {
        if (data.presented !== undefined) (stats.presents ??= []).push(data.presented);
      });
      return send.call(this, message, ...rest);
    };
  }
  const tasks = new PerformanceObserver(list => {
    for (const task of list.getEntries()) stats.tasks.push([Math.round(task.startTime), Math.round(task.duration)]);
  });
  tasks.observe({ type: 'longtask', buffered: true });
  addEventListener('error', e => stats.errors.push(e.message));
  addEventListener('unhandledrejection', e => stats.errors.push(String(e.reason)));
  function check() {
    const scene = id === 'sora' ? document.querySelector('#logo-stage canvas') && 'on' : document.documentElement?.dataset.scene;
    const now = Math.round(performance.now());
    if (!stats.content && document.getElementById('about')) stats.content = now;
    if (scene === 'off') stats.errors.push('scene off');
    if (scene === 'on' && stats.content) stats.ready = now;
    else if (!stats.errors.length && now < 120000) return requestAnimationFrame(check);
    if (id !== 'sora' && document.documentElement?.dataset.world !== id) stats.errors.push('Wrong world');
    stats.done = true;
  }
  requestAnimationFrame(check);
}

function sweep(ms, firstScreen = false) {
  return new Promise(resolve => {
    const frames = [];
    const offset = window.bench.presents?.length ?? 0;
    const start = scrollY;
    const bottom = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const end = firstScreen ? Math.min(innerHeight, bottom) : bottom;
    let first, prev;
    function step(now) {
      first ??= now;
      if (prev !== undefined) frames.push(now - prev);
      prev = now;
      const u = Math.min(1, (now - first) / ms);
      scrollTo({ top: start + u * (end - start), behavior: 'instant' });
      if (u < 1) return requestAnimationFrame(step);
      frames.sort((a, b) => a - b);
      const film = window.bench.presents?.slice(offset);
      const gaps = film?.slice(1).map((t, i) => t - film[i]).sort((a, b) => a - b);
      const round = n => Math.round(n * 10) / 10;
      resolve({
        backgroundHz: film && round(1000 * film.length / (now - first)),
        backgroundP95: gaps?.length ? round(gaps[Math.ceil(gaps.length * .95) - 1]) : undefined,
        hz: round(1000 * frames.length / (now - first)), frames: frames.length,
        p95: round(frames[Math.ceil(frames.length * .95) - 1]), maxGap: round(frames.at(-1)),
        overFrame: frames.filter(n => n > 16.9).length,
        over50: frames.filter(n => n > 50.5).length, start, end, y: scrollY,
      });
    }
    requestAnimationFrame(step);
  });
}

function result() {
  const stats = window.bench;
  const resources = performance.getEntriesByType('resource')
    .filter(e => e.name.startsWith(location.origin + '/'))
    .map(e => [new URL(e.name).pathname.split('/').pop(), e.encodedBodySize, Math.round(e.startTime), Math.round(e.responseEnd)]);
  const js = resources.filter(([name]) => name.endsWith('.js'));
  const total = entries => entries.reduce((sum, [, size]) => sum + size, 0);
  return {
    ...stats, presents: undefined, fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),
    beforeReady: total(resources.filter(r => r[3] <= stats.ready)), jsBytes: total(js), bytes: total(resources),
    hasEnding: !!document.getElementById('ending'), scene: document.documentElement.dataset.scene,
    activeLinks: document.querySelectorAll('nav button[aria-current],header button[aria-current]').length,
    coarse: matchMedia('(pointer: coarse)').matches, connection: navigator.connection?.effectiveType,
    resources,
  };
}

export const host = () => cpus().reduce(({ idle, total }, { times: t }) => ({
  idle: idle + t.idle, total: total + t.idle + t.user + t.nice + t.sys,
}), { idle: 0, total: 0 });

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [bin, outDir = 'dist', pick = 'desk,mid,low', ...only] = process.argv.slice(2);
  const worlds = only.length ? only : ['sora', ...WORLD_IDS];
  if (!bin || !pick.split(',').every(key => Object.hasOwn(profiles, key)) || !worlds.every(id => /^[a-z0-9]+$/.test(id))) {
    throw Error('node scripts/bench-worlds.mjs <Chrome> [dist] [desk,mid,low] [world ...]');
  }

  const servers = [];
  let turn = process.env.BENCH_REVERSE === '1' ? 1 : 0;
  let browser;
  try {
    for (const [version, dir] of [['before', process.env.BENCH_BEFORE], ['after', outDir]]) {
      if (!dir) continue;
      const server = await preview({ configFile: false, envDir: false, logLevel: 'error', build: { outDir: dir }, preview: { port: 0, host: '127.0.0.1' } });
      // Window の ResourceTiming に載らない Worker 内の取得も含め、HTTP ヘッダ込みで別に数える。
      const live = new Set();
      let sent = 0;
      server.httpServer.on('connection', socket => {
        live.add(socket);
        socket.once('close', () => { sent += socket.bytesWritten; live.delete(socket); });
      });
      const bytesSent = () => sent + [...live].reduce((n, socket) => n + socket.bytesWritten, 0);
      servers.push({ server, version, port: server.httpServer.address().port, bytesSent });
    }
    browser = await openChrome(bin);
    const { send, run } = browser;
    async function command(method, params) {
      const result = await send(method, params);
      if (!result) throw Error('CDP: ' + method);
      return result;
    }
    await command('Page.enable');
    await command('Network.enable');
    await command('Network.setBlockedURLs', { urls: ['https://*'] });
    await command('Network.setCacheDisabled', { cacheDisabled: true });
    await command('Performance.enable');
    const metrics = async () => Object.fromEntries((await command('Performance.getMetrics')).metrics.map(({ name, value }) => [name, value]));
    for (const profile of pick.split(',')) {
      const { width, height, dpr, cpu, mbps, latency, memory } = profiles[profile];
      const mobile = profile !== 'desk';
      await command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile });
      await command('Emulation.setTouchEmulationEnabled', { enabled: mobile });
      await command('Emulation.setCPUThrottlingRate', { rate: cpu });
      await command('Network.emulateNetworkConditions', { offline: false, latency, downloadThroughput: mbps * 125000, uploadThroughput: mbps * 62500 });
      const { identifier } = await command('Page.addScriptToEvaluateOnNewDocument', { source: '(' + observe + ')(' + memory + ')' });
      for (const id of worlds) for (const { version, port, bytesSent } of (turn++ % 2 ? [...servers].reverse() : servers)) {
        // 長時間の連続測定で、前のページの描画や別の作業と重なったかも記録する。
        let hostBefore;
        if (process.env.BENCH_SETTLE) {
          await command('Page.navigate', { url: 'about:blank' });
          const until = Date.now() + Number(process.env.BENCH_SETTLE) * 1000;
          do {
            const a = host();
            await sleep(750);
            const b = host();
            hostBefore = Math.round(100 * (1 - (b.idle - a.idle) / (b.total - a.total)));
          } while (hostBefore > 22 && Date.now() < until);
        }
        const load = host(), before = bytesSent();
        await command('Page.navigate', { url: 'http://127.0.0.1:' + port + '/?world=' + id });
        const start = Date.now();
        for (;;) {
          await sleep(80);
          if (await run('location.port === "' + port + '" && window.bench?.done && bench.id === "' + id + '"')) break;
          if (Date.now() - start > 127000) throw Error('Navigation timeout: ' + id);
        }
        const failed = await run('!bench.ready && bench.errors');
        if (failed) throw Error(profile + '/' + id + ': ' + (failed.join(', ') || 'Scene timeout'));
        const wireReady = bytesSent() - before;
        await sleep(350);
        const a = await metrics();
        // 最初の 1 画面はゆっくり。その先は、章をまたぐ速い操作も別に数える。
        const read = await run('(' + sweep + ')(2000,true)');
        const scroll = await run('(' + sweep + ')(2000)');
        const b = await metrics();
        const span = key => Math.round(1000 * (b[key] - a[key]));
        const data = await run('(' + result + ')()');
        const finish = host();
        const cpuBusy = Math.round(100 * (1 - (finish.idle - load.idle) / (finish.total - load.total)));
        const wireBytes = bytesSent() - before;
        // 測定区間を延ばさず、部屋の切り替えが間に合わなかったときの待ち時間を別記する。
        let recoveredMs;
        if (id !== 'sora' && data.scene !== 'on') {
          const at = Date.now();
          while (Date.now() - at < 30000) {
            const state = await run('document.documentElement.dataset.scene');
            if (state === 'on') { recoveredMs = Date.now() - at; break; }
            if (state === 'off') break;
            await sleep(50);
          }
          if (recoveredMs == null) { data.errors.push('Scene did not recover'); recoveredMs = null; }
          else data.errors = await run('bench.errors');
        }
        console.log(JSON.stringify({ version, profile, ...data, ...scroll, read, hostBefore, wireReady, wireBytes, recoveredMs, cpuBusy, freeMB: Math.round(freemem() / 1e6),
          layout: span('LayoutDuration'), style: span('RecalcStyleDuration'), script: span('ScriptDuration'), layouts: b.LayoutCount - a.LayoutCount }));
        if (!data.ready || data.errors.length) process.exitCode = 1;
      }
      await command('Page.removeScriptToEvaluateOnNewDocument', { identifier });
    }
  } finally {
    await browser?.close();
    for (const { server } of servers) await server.close();
  }
}
