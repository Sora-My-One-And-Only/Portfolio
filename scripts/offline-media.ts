import { readFileSync, readdirSync } from 'node:fs';
import type { OutputBundle } from 'rolldown';

const types: Record<string, string> = {
  webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', avif: 'image/avif',
  pack: 'application/octet-stream', hdr: 'application/octet-stream',
};

// インラインのプレビューモジュールの中だけで使う。ウィンドウの fetch や外部の通信には触れない。
function mediaReader(files: [string, string][]) {
  const normal = globalThis.fetch.bind(globalThis);
  if (location.protocol !== 'file:') return normal;
  const media = new Map(files.map(([path, type]) => [new URL(path, document.baseURI).href, type]));
  const waiting = new Map<string, Promise<Blob>>();
  return async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = input instanceof Request ? input : null;
    const address = request?.url ?? new URL(String(input), document.baseURI).href;
    const type = media.get(address);
    if (!type || (init?.method ?? request?.method ?? 'GET') !== 'GET') return normal(input, init);
    let work = waiting.get(address);
    if (!work) {
      work = new Promise<Blob>((resolve, reject) => {
        const script: HTMLScriptElement & { mediaBytes?: string } = document.createElement('script');
        script.src = address + '.js';
        script.onload = () => {
          try {
            if (!script.mediaBytes) throw Error('Empty preview asset');
            const binary = atob(script.mediaBytes);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
            resolve(new Blob([bytes], { type }));
          } catch (error) { reject(error); }
          finally { script.remove(); }
        };
        script.onerror = () => { script.remove(); reject(Error('Missing preview asset')); };
        document.head.append(script);
      }).finally(() => waiting.delete(address));
      waiting.set(address, work);
    }
    return new Response(await work);
  };
}

/** file: では隣のファイルを fetch で読めない。使う絵と模型だけを普通のスクリプトとして読み込み、
 * 読み終えたら解放する。バイナリ本体を全世界ぶん index.html に詰め込まない。 */
export function offlineMedia(bundle: OutputBundle, emit: (fileName: string, source: string) => void) {
  const files: [string, string][] = [];
  const add = (path: string, data: Uint8Array | string) => {
    const type = types[path.split('.').pop()!];
    if (!type) return;
    const fileName = path + '.js';
    const source = `document.currentScript.mediaBytes="${Buffer.from(data).toString('base64')}";`;
    emit(fileName, source);
    files.push([path, type]);
  };
  for (const chunk of Object.values(bundle)) {
    if (chunk.type === 'asset' && chunk.fileName.startsWith('assets/')) add(chunk.fileName, chunk.source);
  }
  for (const dir of ['analysis', 'analysis/thumbs']) {
    for (const name of readdirSync('public/' + dir)) {
      if (!/^hero-[a-z0-9-]+\.webp$/.test(name)) continue;
      const path = dir + '/' + name;
      add(path, readFileSync('public/' + path));
    }
  }
  return `const fetch=(${mediaReader.toString()})(${JSON.stringify(files)});\n`;
}
