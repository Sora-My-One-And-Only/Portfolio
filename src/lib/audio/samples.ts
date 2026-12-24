import { assetUrl } from '../asset-url';
import { placeAround, type Place } from './space';

/**
 * 録音した音（public/audio/omote/ の mp3。向きを付けるためモノラル）を読み込んで鳴らす。
 * 読み込めない環境では、その音だけが鳴らない。
 */
const files = new Map<string, Promise<ArrayBuffer>>();
const sounds = new Map<string, Promise<AudioBuffer>>();

function fetchFile(name: string) {
  let file = files.get(name);
  if (!file) {
    file = fetch(assetUrl(`audio/omote/${name}.mp3`)).then((response) => {
      if (!response.ok) throw Error(`${name}: ${response.status}`);
      return response.arrayBuffer();
    });
    // 通信が切れていただけなら、次に鳴らすときに読み直す。
    file.catch(() => files.delete(name));
    files.set(name, file);
  }
  return file;
}

/** 押した瞬間に鳴らす音は、先に読み込んでおく */
export const preload = (names: readonly string[]) => names.forEach((name) => { fetchFile(name).catch(() => {}); });

export function loadSample(ctx: BaseAudioContext, name: string) {
  let sound = sounds.get(name);
  if (!sound) {
    sound = fetchFile(name).then(data => ctx.decodeAudioData(data));
    // 展開すると元のデータは空になるので、手放しておく。
    sound.then(() => files.delete(name), () => { files.delete(name); sounds.delete(name); });
    sounds.set(name, sound);
  }
  return sound;
}

export interface Playing {
  level: number;
  angle: number;
  height?: number;
  /** 鳴らし始めるまでの間（秒） */
  after?: number;
  /** 鳴らす速さ。小さいほど、低く重くなる */
  rate?: number;
  /** 鳴っている間の動き。start から end（秒）まで */
  move?: (place: Place, start: number, end: number) => void;
  /** 途中で止めたくなったら使う。ぷつりと切れないよう、短く絞る */
  signal?: AbortSignal;
}

/** 決まった向きから鳴らす。耳に届くまでの遅れ（秒）を返すので、画面の動きを音に合わせられる */
export async function playSample(ctx: BaseAudioContext, out: AudioNode, name: string, { level, angle, height, after = 0, rate = 1, move, signal }: Playing): Promise<number> {
  try {
    const source = ctx.createBufferSource();
    source.buffer = await loadSample(ctx, name);
    source.playbackRate.value = rate;
    if (signal?.aborted) return 0;
    const gain = ctx.createGain();
    gain.gain.value = level;
    const place = placeAround(ctx, out, angle, height);
    source.connect(gain).connect(place.input);
    const start = ctx.currentTime + 0.01 + after;
    move?.(place, start, start + source.buffer.duration / rate);
    source.start(start);
    signal?.addEventListener('abort', () => {
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      source.stop(ctx.currentTime + 0.4);
    }, { once: true });
    // Bluetooth のイヤホンなどでは、これが大きくなる。測れないブラウザでは 0 とみなす。
    return start - ctx.currentTime + ((ctx as AudioContext).outputLatency || 0);
  } catch {
    // 音が出せない環境でも、ページの操作は続ける。
    return 0;
  }
}
