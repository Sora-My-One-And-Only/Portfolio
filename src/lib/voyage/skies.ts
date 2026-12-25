type Tone = [number, number, number];
/** 1 つの時刻の色。雲は、影・中ほど・光の 3 色を、素材の明るさで混ぜる */
export interface Sky {
  zenith: Tone; horizon: Tone;
  shade: Tone; mid: Tone; glow: Tone;
  /** 遠いものが沈んでいく色 */
  haze: Tone;
  /** 船と島に当たる光の色 */
  tint: Tone;
  /** 太陽のにじみの色と、場所（画面の幅・高さに対する割合。真ん中が 0） */
  sun: Tone; sunAt: [number, number];
  /** 文章のうしろにかける、薄い雲の色。白い文字を置くお礼の章だけは、暗い空の色 */
  veil: Tone;
}

const tone = (hex: string): Tone => [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as Tone;
const sky = (zenith: string, horizon: string, shade: string, mid: string, glow: string, haze: string, tint: string, sun: string, sunAt: [number, number], veil: string): Sky => ({
  zenith: tone(zenith), horizon: tone(horizon), shade: tone(shade), mid: tone(mid), glow: tone(glow), haze: tone(haze), tint: tone(tint), sun: tone(sun), sunAt, veil: tone(veil),
});

/** 章ごとの空：朝・昼・午後・金色の夕方・日没・残照 */
const SKIES: Sky[] = [
  sky('2266cc', 'bfe6fb', '7fa6dc', 'd3e4f7', 'fffef8', 'c4e2f8', 'ffffff', '4a463c', [0.36, 0.40], 'f4faff'),
  sky('2a70d4', 'c8ebfc', '86aede', 'dbe9f9', 'fffef9', 'cfe8f9', 'ffffff', '3c3a34', [0.44, 0.52], 'f6fbff'),
  sky('3a79cc', 'f3ead2', '8d9fd0', 'e6e0e6', 'fffaea', 'e4e4e8', 'fff6e4', '5a4a30', [0.40, 0.30], 'fdf8ec'),
  sky('4a78bd', 'ffdca2', '9a90c0', 'f3cfb0', 'fff2cf', 'f6d9b4', 'ffe6bd', '7a5626', [0.34, 0.12], 'fff4dc'),
  sky('46549f', 'ffb07c', '7a6cae', 'eea292', 'ffe0ae', 'f2ab8e', 'ffc9a0', '8a4c26', [0.30, -0.02], 'ffeedd'),
  sky('27337a', 'ff9c6c', '51509a', 'c97b94', 'ffcf9c', 'd98a88', 'e8a898', 'a05a30', [0.0, -0.10], '3b3a7c'),
];

const blend = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);

/** 章の番号（間も含む）から、その時刻の空を作る */
export function skyAt(chapter: number): Sky {
  const i = Math.min(SKIES.length - 2, Math.max(0, Math.floor(chapter)));
  const t = Math.min(1, Math.max(0, chapter - i));
  const [a, b] = [SKIES[i], SKIES[i + 1]];
  return Object.fromEntries((Object.keys(a) as (keyof Sky)[]).map(key => [key, blend(a[key], b[key], t)])) as unknown as Sky;
}
