// 絵を写すスクリプト（shoot-emblems と shoot-scenes）が使う、窓を出さない Chrome。
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const sleep = ms => new Promise(resolve => { setTimeout(resolve, ms); });

/** bin は Chrome の場所。send は DevTools の命令をそのまま送り、run はページの中で式を 1 つ動かして、答えを待つ。work は、終わると消える、作業用のフォルダ */
export async function openChrome(bin, port = Number(process.env.CDP_PORT ?? 9449)) {
  const work = mkdtempSync(join(tmpdir(), 'shoot-'));
  const running = spawn(bin, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${join(work, 'profile')}`, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  let page;
  for (let i = 0; i < 80 && !page; i++) {
    await sleep(120);
    page = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).then(all => all.find(one => one.type === 'page'), () => undefined);
  }
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(resolve => { socket.onopen = resolve; });
  const waiting = new Map();
  socket.onmessage = ({ data }) => { const { id, result } = JSON.parse(data); waiting.get(id)?.(result); };
  let count = 0;
  const send = (method, params = {}) => new Promise(resolve => { waiting.set(++count, resolve); socket.send(JSON.stringify({ id: count, method, params })); });
  return {
    work, send,
    async run(expression) {
      const answer = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }), wrong = answer?.exceptionDetails;
      if (wrong) throw Error(wrong.exception?.description ?? wrong.text);
      return answer?.result.value; // ページを移っている最中は、答えがない
    },
    async close() {
      await send('Browser.close');
      await new Promise(resolve => { running.once('exit', resolve); });
      rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
    },
  };
}
