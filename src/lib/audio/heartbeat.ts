/**
 * 1 拍ぶんの心臓の音（ドッ・クン）。その場で合成する（音声ファイルは使わない）。
 */
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** いちばん遠いときと、いちばん近いときの大きさ。低い音に埋もれず、かといって耳につかない範囲にとどめる */
const FAR = 0.04;
const NEAR = 0.12;

/** closeness（0〜1）はサイトの奥までどれだけ知ったか、rage（0〜1）は最後の問いで問い詰められている度合い */
export const heartLevels = (closeness: number, rage: number) => ({
  /** 1 拍の長さ（秒）。毎分 50 回から始まり、奥まで知ると 92 回、問い詰められると 122 回まで速まる */
  period: 60 / (50 + 42 * clamp(closeness) + 30 * clamp(rage)),
  level: FAR * (NEAR / FAR) ** clamp(closeness) * (1 + 0.3 * clamp(rage)),
});

/** 「ドッ」から「クン」までの間（秒）。速くなると、ここも詰まる */
export const secondThump = (period: number) => 0.3 * Math.sqrt(period);

function thump(ctx: BaseAudioContext, out: AudioNode, at: number, level: number, pitch: number, length: number) {
  // 胸の奥の低い音。小さなスピーカーでは鳴らないので、倍の高さも薄く重ねる。
  for (const [frequency, share] of [[58, 1], [116, 0.42], [174, 0.12]]) {
    const body = ctx.createOscillator();
    body.frequency.setValueAtTime(frequency * pitch, at);
    body.frequency.exponentialRampToValueAtTime(frequency * pitch * 0.62, at + length);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level * share, at + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    body.connect(gain).connect(out);
    body.start(at);
    body.stop(at + length + 0.02);
  }
}

export function heartbeat(ctx: BaseAudioContext, out: AudioNode, at: number, level: number, period: number) {
  // 機械のように聞こえないよう、強さと高さをわずかに揺らす。
  const human = () => 0.94 + Math.random() * 0.12;
  thump(ctx, out, at, level * human(), human(), 0.2);
  thump(ctx, out, at + secondThump(period), level * 0.62 * human(), 1.24 * human(), 0.14);
}
