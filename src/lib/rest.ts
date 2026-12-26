let port: MessagePort | null = null;
const waiting: (() => void)[] = [];

/** 重い仕事の合間に、画面を描く間を空ける。setTimeout は、続けて使うと 1 回ごとに 4 ms 以上待たされ、100 回を超えて譲る世界では、それだけで 1 秒遅くなるので、待たされない知らせで譲る */
export function rest() {
  if (!port) {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => waiting.shift()?.();
    port = port2;
  }
  return new Promise<void>(done => { waiting.push(done); port!.postMessage(null); });
}
