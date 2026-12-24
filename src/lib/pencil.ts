import { EAR, EYE_RADIUS, EYES, HEAD, MARK, STITCH } from './mark-shape';

/** 鉛筆の線を引くための形。どれも点の並びで返す */
export type Point = readonly [number, number];
const random = (low: number, high: number) => low + Math.random() * (high - low);

/** 手でぐるぐると囲んだ輪。始まりと終わりは重ならない */
export function ring(x: number, y: number, rx: number, ry = rx, laps = 2.3): Point[] {
  const [from, grow] = [random(-2.4, -1.2), random(0.05, 0.14)];
  const count = Math.round(laps * 22);
  return Array.from({ length: count + 1 }, (_, i) => {
    const turn = from + (i / 22) * Math.PI * 2;
    const wide = 1 - grow + grow * 2 * (i / count) + random(-0.03, 0.03);
    return [x + Math.cos(turn) * rx * wide, y + Math.sin(turn) * ry * wide] as const;
  });
}

/** 行ったり来たりの塗りつぶし。gap は線の間、lean は傾き（px） */
export function scrawl({ x, y, width, height }: { x: number; y: number; width: number; height: number }, gap: number, lean = Math.min(width, height) * 0.3): Point[] {
  // 隅まで塗れるよう、傾きの分だけ外から始めて外で終わり、箱から出た所で折り返す。
  const [from, long] = [-Math.abs(lean) / 2, width + Math.abs(lean)];
  const count = Math.max(3, Math.round(long / gap));
  const over = Math.min(5, height * 0.12);
  return Array.from({ length: count * 2 }, (_, i) => {
    const down = i % 2;
    const along = from + (i / (count * 2 - 1)) * long + (down ? -lean : lean) / 2 + random(-gap, gap) * 0.6;
    const px = x + Math.min(width + random(-over, over), Math.max(random(-over, over), along));
    const py = y + (down ? height : 0) + random(-over, over);
    // 折り返しは 2 点に分ける。線は点と点の間を通るので、1 点だと、端まで届かずに丸まってしまう。
    return [[px, py], [px + gap * 0.25, py]] as const;
  }).flat();
}

/** 数を数えた跡。漢字の国では「正」、ほかでは縦棒 4 本と斜めの 1 本。1 画ずつ返す */
export function tally(count: number, size: number, kanji: boolean): Point[][] {
  const strokes: Point[][] = kanji
    ? [[[0.08, 0.1], [0.92, 0.07]], [[0.5, 0.1], [0.52, 0.94]], [[0.52, 0.48], [0.88, 0.46]], [[0.22, 0.45], [0.2, 0.94]], [[0, 0.95], [1, 0.93]]]
    : [[[0.12, 0], [0.1, 1]], [[0.37, 0.03], [0.36, 0.97]], [[0.62, 0], [0.63, 1]], [[0.87, 0.02], [0.86, 0.98]], [[-0.08, 0.82], [1.08, 0.16]]];
  return Array.from({ length: count }, (_, i) => {
    const left = Math.floor(i / 5) * size * 1.5;
    return strokes[i % 5].map(([x, y]) => [left + (x + random(-0.04, 0.04)) * size, (y + random(-0.04, 0.04)) * size] as const);
  });
}

/** 曲がった線の上の点（表紙のうさぎの耳を、同じ形でなぞる） */
let earline: Point[] | undefined;
function ear() {
  if (earline) return earline;
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', EAR);
  const long = path.getTotalLength();
  return earline = Array.from({ length: 34 }, (_, i) => { const { x, y } = path.getPointAtLength((i / 32) * long); return [x, y] as const; });
}
const oval = (x: number, y: number, rx: number, ry: number, laps = 1.08): Point[] => Array.from({ length: Math.round(26 * laps) }, (_, i) => {
  const turn = -1.9 + (i / 25) * Math.PI * 2;
  return [x + Math.cos(turn) * rx, y + Math.sin(turn) * ry] as const;
});

/** 子どもが描いたうさぎの顔。真ん中が (x, y)、頭の幅がおよそ size。輪郭と目を分けて返す（目だけを動かすため） */
export function doodle(x: number, y: number, size: number) {
  const scale = size / 60;
  const put = (points: readonly Point[]) => points.map(([px, py]) => [x + (px - HEAD.x + random(-0.7, 0.7)) * scale, y + (py - HEAD.y + random(-0.7, 0.7)) * scale] as const);
  const flip = (points: readonly Point[]) => points.map(([px, py]) => [MARK - px, py] as const);
  const eye = (at: { x: number; y: number }) => [
    oval(at.x, at.y, EYE_RADIUS, EYE_RADIUS, 1.5),
    [[at.x - STITCH, at.y - STITCH], [at.x + STITCH, at.y + STITCH]] as const,
    [[at.x + STITCH, at.y - STITCH], [at.x - STITCH, at.y + STITCH]] as const,
  ];
  return {
    body: [ear(), flip(ear()), oval(HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, 1.25)].map(put),
    eyes: EYES.flatMap(eye).map(put),
  };
}
