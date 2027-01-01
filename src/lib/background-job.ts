/**
 * 同じ種類の仕事を 1 本の Worker へ送る。最後の受け取りから 5 秒で手放す。
 * 元の入力は渡し切らない。オフライン版、起動失敗、途中のエラーは呼び出し元で同じ計算をやり直す。
 */
export function backgroundJob<Input, Output>(start: () => Worker) {
  let worker: Worker | undefined, serial = 0, timer = 0, failed = false;
  const pending = new Map<number, (result?: Output) => void>();
  function stop() {
    worker?.terminate();
    worker = undefined;
    clearTimeout(timer);
    for (const finish of pending.values()) finish();
    pending.clear();
  }
  function fail() { failed = true; stop(); }
  return async (input: Input): Promise<Output | undefined> => {
    if (failed || typeof window === 'undefined' || typeof Worker === 'undefined' || location.protocol === 'file:') return;
    try {
      clearTimeout(timer);
      if (!worker) {
        const current = worker = start();
        current.onmessage = ({ data: { id, result } }: MessageEvent<{ id: number; result?: Output }>) => {
          if (current !== worker) return;
          pending.get(id)?.(result);
          pending.delete(id);
          if (!pending.size) timer = window.setTimeout(stop, 5000);
        };
        current.onerror = current.onmessageerror = () => { if (current === worker) fail(); };
      }
      const id = ++serial;
      worker.postMessage({ id, input });
      return new Promise(resolve => pending.set(id, resolve));
    } catch { fail(); }
  };
}
