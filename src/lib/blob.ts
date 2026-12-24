/**
 * 落ちてくるかけら（lib/debris.ts）の輪郭。カードや写真を四角いまま落とすと、板が落ちてきたように見えるので、
 * 丸く崩れて、下へ糸を引く、液体のかたまりの形に切り抜く。垂れるほど細長くなり、下に小さな滴がちぎれる。
 */

/** 切り抜く大きさの上限（px）。大きなカードは、上のほう（写真や見出しのある所）だけがはがれたことにする */
const MOST = { width: 340, height: 250 };
/** 輪郭をたどる間隔（px） */
const EVERY = 7;
/** 溶けるフィルターの、いちばん遅い列がずれる割合（lib/melt.ts の tableValues の上限）。輪郭も、同じだけ下げる */
const SLOWEST = 0.32;

const between = (from: number, to: number, random: () => number) => from + random() * (to - from);

/** 周期の違う波を重ねた、なめらかなでこぼこ（0〜1） */
function lumps(random: () => number) {
  const waves = [150, 67, 31].map((length, i) => ({ length, phase: random() * 7, weight: [0.55, 0.3, 0.15][i] }));
  return (x: number) => 0.5 + 0.5 * waves.reduce((sum, { length, phase, weight }) => sum + weight * Math.sin((x / length) * Math.PI * 2 + phase), 0);
}

type Point = readonly [number, number];
/** 点の間を、角のない曲線でつなぐ */
function smooth(points: readonly Point[]) {
  const middle = ([ax, ay]: Point, [bx, by]: Point) => `${((ax + bx) / 2).toFixed(1)} ${((ay + by) / 2).toFixed(1)}`;
  const next = (i: number) => points[(i + 1) % points.length];
  return `M${middle(points.at(-1)!, points[0])}${points.map((point, i) => `Q${point[0].toFixed(1)} ${point[1].toFixed(1)} ${middle(point, next(i))}`).join('')}Z`;
}

/** width × height の箱から切り抜く形を、1 つ決める。返す関数に垂れた長さ（px）を渡すと、そのときの輪郭（clip-path の path）になる */
export function createBlob(width: number, height: number, random: () => number = Math.random) {
  const w = Math.min(width, MOST.width);
  const h = Math.min(height, MOST.height);
  const left = (width - w) * random();
  /** 両端を丸める幅。文字の行は端だけ、カードや写真は、まっすぐな辺が残らないように全体を丸める */
  const round = h < 70 ? Math.min(w / 2, 46) : w / 2;
  const upper = lumps(random);
  const lower = lumps(random);
  const strings = Array.from({ length: Math.max(2, Math.round(w / 62)) }, () => ({
    x: between(w * 0.12, w * 0.88, random), thick: between(5, 12, random), long: between(0.35, 1.25, random),
  }));
  const drops = strings.slice(0, 3).map(({ x }) => ({ x: x + between(-6, 6, random), size: between(3, 7, random), below: between(12, 40, random) }));

  return (drop: number) => {
    // 垂れるほど、両脇から痩せていく。
    const thin = Math.min(0.13, drop / 900) * w;
    const across = w - thin * 2;
    const reach = Math.min(round, across / 2);
    const sunk = SLOWEST * drop;
    const middle = sunk + h * 0.46;
    const bottomAt = (x: number) => {
      const edge = Math.min(x - thin, w - thin - x);
      const swell = edge >= reach ? 1 : Math.sqrt(Math.max(0, 1 - (1 - edge / reach) ** 2));
      const pulled = strings.reduce((most, { x: at, thick, long }) => Math.max(most, long * Math.exp(-(((x - at) / thick) ** 2))), 0);
      return { swell, bottom: middle + (h * 0.54) * swell * (0.5 + 0.5 * lower(x)) + drop * swell * (0.12 + pulled) };
    };
    const top: Point[] = [];
    const bottom: Point[] = [];
    const steps = Math.max(8, Math.round(across / EVERY));
    for (let i = 0; i <= steps; i += 1) {
      const x = thin + (across * i) / steps;
      const { swell, bottom: y } = bottomAt(x);
      top.push([left + x, middle - h * 0.46 * swell * (0.48 + 0.5 * upper(x))]);
      bottom.push([left + x, y]);
    }
    const torn = drops.map(({ x, size, below }) => {
      const y = bottomAt(x).bottom + below * Math.min(1, drop / 70);
      const r = size * (0.7 + drop / 300);
      return `M${(left + x).toFixed(1)} ${(y - r * 1.9).toFixed(1)}q${r.toFixed(1)} ${(r * 1.4).toFixed(1)} ${r.toFixed(1)} ${(r * 1.9).toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 ${(-2 * r).toFixed(1)} 0q0 ${(-r * 0.5).toFixed(1)} ${r.toFixed(1)} ${(-r * 1.9).toFixed(1)}Z`;
    });
    return smooth([...top, ...bottom.reverse()]) + torn.join('');
  };
}
