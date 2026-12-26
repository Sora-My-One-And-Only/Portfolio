/** 専用ページへ移るときの絵：左右から石の扉が閉じ、彫られた星の線が、橙から青に変わって、また開く */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, AMBER = '#ffae5c', BLUE = '#7fe3f7';
/** 閉じきって、線が青くなるまで。この時刻に、下のページを入れ替える */
export const SHUT_MS = 660;
const OPEN_MS = 620;

type Spot = [number, number];
/** 右の扉の、星の線（左は、その鏡写し）。閉じると、真ん中に、うさぎの顔がつながる。長さは、画面の短い辺の半分を 1 とする */
const LINES: Spot[][] = [
  [[0, -0.13], [0.11, -0.15], [0.12, -0.46], [0.29, -0.80], [0.40, -0.56], [0.27, -0.13], [0.33, 0.08], [0.25, 0.29], [0, 0.38]],
  [[0.40, -0.56], [0.72, -0.66], [0.98, -0.42], [1.36, -0.58], [1.72, -0.34], [2.2, -0.44]], [[0.98, -0.42], [1.10, -0.10], [1.52, 0.04], [1.9, -0.08], [2.3, 0.10]],
  [[0.33, 0.08], [0.66, 0.05], [1.10, -0.10]], [[0.25, 0.29], [0.46, 0.60], [0.86, 0.52], [1.18, 0.78], [1.60, 0.62], [2.2, 0.82]], [[0.86, 0.52], [1.02, 0.26], [1.52, 0.04]],
  [[0.72, -0.66], [0.86, -1.1]], [[1.36, -0.58], [1.50, -1.1]], [[0.46, 0.60], [0.36, 1.1]], [[1.60, 0.62], [1.68, 1.1]],
];
const EYE: Spot[][] = [[[0.10, 0.02], [0.18, 0.12]], [[0.18, 0.02], [0.10, 0.12]]];

let set: { size: string; leaves: HTMLElement[] } | null = null, sheet: HTMLElement | null = null;
const layer = (w: number, h: number, name: string) => { const one = document.createElement('canvas'); one.width = w; one.height = h; one.className = name; return one; };

/** 扉 1 枚分の絵を作る。大きさが同じなら、使い回す */
function make() {
  const scale = Math.min(1.5, devicePixelRatio || 1), w = Math.ceil(innerWidth / 2 * scale) + 1, h = Math.ceil(innerHeight * scale), size = `${w}x${h}`;
  if (set?.size === size) return set.leaves;
  const unit = Math.min(w, h / 2), leaves = [-1, 1].map(side => {
    const leaf = document.createElement('div'), stone = layer(w, h, ''), lit = [layer(w, h, ''), layer(w, h, 'ze-lit')], g = stone.getContext('2d')!;
    const at = ([x, y]: Spot): Spot => [side < 0 ? w - x * unit : x * unit, h / 2 + y * unit];
    const base = g.createLinearGradient(0, 0, 0, h); base.addColorStop(0, '#2c3a43'); base.addColorStop(0.55, '#1e2930'); base.addColorStop(1, '#141c21');
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    // 彫りこんだ、何重もの輪。暗い線のすぐ下に、明るい縁を引くと、彫って見える
    const groove = (r: number, from: number, to: number, wide: number) => { for (const [tone, move] of [['rgb(8 13 16 / 0.75)', 0], ['rgb(150 178 186 / 0.16)', wide * 0.62]] as const) { g.beginPath(); g.strokeStyle = tone; g.lineWidth = wide; const [x, y] = at([0, 0]); g.arc(x, y + move, r * unit, side < 0 ? Math.PI - to : from, side < 0 ? Math.PI - from : to); g.stroke(); } };
    const thick = unit * 0.012;
    for (const [r, a, b] of [[0.98, -1.57, 1.57], [1.05, -1.57, -0.35], [1.05, 0.10, 1.57], [1.12, -1.2, 0.6], [1.46, -1.57, 0.2], [1.53, -0.9, 1.57], [1.60, -0.3, 0.5], [1.96, -1.2, 1.2], [2.03, -0.4, 0.9]]) groove(r, a, b, thick);
    // 合わせ目の、面取り
    const rim = unit * 0.05, bevel = g.createLinearGradient(side < 0 ? w - rim : rim, 0, side < 0 ? w : 0, 0); bevel.addColorStop(0, 'rgb(8 13 16 / 0)'); bevel.addColorStop(0.3, 'rgb(150 178 186 / 0.20)'); bevel.addColorStop(0.55, 'rgb(8 13 16 / 0.55)'); bevel.addColorStop(1, 'rgb(4 8 10 / 0.95)');
    g.fillStyle = bevel; g.fillRect(side < 0 ? w - rim : 0, 0, rim, h);
    [AMBER, BLUE].forEach((tone, i) => {
      const c = lit[i].getContext('2d')!; c.strokeStyle = c.fillStyle = tone; c.lineCap = c.lineJoin = 'round'; c.shadowColor = tone;
      for (const line of [...LINES, ...EYE]) { c.shadowBlur = unit * 0.035; c.lineWidth = unit * (EYE.includes(line) ? 0.020 : 0.011); c.beginPath(); line.forEach((spot, n) => (n ? c.lineTo(...at(spot)) : c.moveTo(...at(spot)))); c.stroke(); }
      LINES.forEach((line, n) => line.forEach((spot, k) => { if (!spot[0]) return; c.beginPath(); c.arc(...at(spot), unit * [0.026, 0.017, 0.021][(n + k) % 3], 0, 7); c.fill(); }));
    });
    leaf.className = 'ze-door'; leaf.append(stone, ...lit);
    return leaf;
  });
  set = { size, leaves };
  return leaves;
}
const slide = (leaf: HTMLElement, i: number, from: number, to: number, ms: number, easing: string) => leaf.animate([{ transform: `translateX(${(i ? 1 : -1) * from}%)` }, { transform: `translateX(${(i ? 1 : -1) * to}%)` }], { duration: ms, easing, fill: 'both' });

export const doors = {
  /** はじめて閉じるときに引っかからないよう、手の空いたときに作っておく */
  ready() { if (!calm) make(); },
  shut() {
    if (calm) return;
    const leaves = make();
    if (!sheet) { sheet = document.createElement('div'); sheet.className = 'ze-doors'; sheet.setAttribute('aria-hidden', 'true'); }
    sheet.replaceChildren(...leaves); document.body.append(sheet);
    leaves.forEach((leaf, i) => {
      slide(leaf, i, 101, 0, 400, 'cubic-bezier(0.55, 0, 0.25, 1)');
      const mid = `${i ? 0 : 100}% 50%`; leaf.querySelector('.ze-lit')!.animate([{ clipPath: `circle(0% at ${mid})` }, { clipPath: `circle(150% at ${mid})` }], { duration: 420, delay: 330, easing: 'cubic-bezier(0.3, 0, 0.5, 1)', fill: 'both' });
    });
  },
  open() { if (!sheet) return; const moves = set!.leaves.map((leaf, i) => slide(leaf, i, 0, 101, OPEN_MS, 'cubic-bezier(0.6, 0, 0.2, 1)')); const mine = sheet; moves[1].finished.then(() => { if (sheet === mine) doors.drop(); }, () => {}); },
  drop() { sheet?.remove(); sheet = null; },
};
