/**
 * 表版の表紙で、うさぎの台詞が 1 文字ずつ出るときの音。古いタイプライターを、小さく叩く。
 * その場で合成する（音声ファイルは使わない）。
 */

const random = (low: number, high: number) => low + Math.random() * (high - low);

/** 活字が紙を打つ短い音に、台の低い響きを重ねる。1 文字ずつ数えられるよう短く切り、高さだけを少しずつ変える */
export function strikeKey(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode, erasing: boolean) {
  const at = ctx.currentTime + 0.003;
  const level = random(0.92, 1) * (erasing ? 0.6 : 1);
  const type = ctx.createBufferSource();
  type.buffer = noise;
  const edge = ctx.createBiquadFilter();
  edge.type = 'bandpass';
  // 消すときは、紙をこするようなこもった音にする。
  edge.frequency.value = (erasing ? 900 : 2100) * random(0.88, 1.12);
  edge.Q.value = 1.1;
  const hit = ctx.createGain();
  hit.gain.setValueAtTime(level * 0.17, at);
  hit.gain.exponentialRampToValueAtTime(level * 0.0005, at + 0.022);
  type.connect(edge).connect(hit).connect(out);
  type.start(at, Math.random() * 0.9, 0.025);

  const base = ctx.createOscillator();
  base.frequency.value = (erasing ? 130 : 190) * random(0.94, 1.06);
  const body = ctx.createGain();
  body.gain.setValueAtTime(0, at);
  body.gain.linearRampToValueAtTime(level * 0.04, at + 0.002);
  body.gain.exponentialRampToValueAtTime(level * 0.0002, at + 0.04);
  base.connect(body).connect(out);
  base.start(at);
  base.stop(at + 0.045);
}
