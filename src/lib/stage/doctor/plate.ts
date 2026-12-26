/** 明かりの段の数。どの材質も、暗い順に、この数だけ色を持つ */
export const TONES = 8;
/** 材質ごとの色。暗い所は青紫へ、明るい所は、その材質の色へ寄る */
export const RAMPS = {
  wall: ['#0c0a2a', '#14123e', '#1d1c56', '#292c72', '#384490', '#4f62ae', '#7690d0', '#b4c8f2'],
  tile: ['#09102c', '#0e1b43', '#13295a', '#1b3c74', '#28548f', '#3f76ac', '#69a4cd', '#b4e0ee'],
  steel: ['#0f0f30', '#1b1e4a', '#2b3369', '#42508e', '#6474b2', '#8f9fd2', '#bfcdee', '#f2f6ff'],
  case: ['#131040', '#1f1c66', '#2d3096', '#4150c4', '#5f77e6', '#86a0fa', '#b3c6ff', '#e9f0ff'],
  cloth: ['#1b1a4a', '#2b2e6d', '#434c94', '#6675ba', '#92a5da', '#bdcdf0', '#dfe9fc', '#ffffff'],
  wood: ['#1a0c26', '#2e1434', '#491f40', '#6d3046', '#94484a', '#bb6a50', '#dd9761', '#f8cc92'],
  leaf: ['#07122b', '#0a2239', '#0e3b48', '#15594e', '#237b50', '#47a352', '#8bcc5c', '#d3f190'],
  red: ['#1c0626', '#3b0a37', '#690d42', '#9d1244', '#d61c49', '#ff3b5e', '#ff808a', '#ffc9c4'],
  rose: ['#1b0a35', '#34104f', '#571a6b', '#842a85', '#b9429a', '#e965aa', '#ff9ac0', '#ffd4e0'],
  gold: ['#1d0e29', '#3a1a33', '#66303a', '#99523c', '#cc7f3e', '#f2b048', '#ffd86e', '#fff3b8'],
  mint: ['#0a1533', '#0f2a48', '#17485e', '#23706f', '#3b9d84', '#6cc7a0', '#a9e6c4', '#e2fbe9'],
  sky: ['#080720', '#0f0c33', '#191349', '#2a1a63', '#42227c', '#652c92', '#96409f', '#cf62a4'],
  dawn: ['#3a2a74', '#5a3a90', '#8a4fa4', '#bd66ac', '#e985a8', '#ffac9f', '#ffd0a2', '#fff0c2'],
  brick: ['#0e0a30', '#181344', '#241c5b', '#332874', '#47388f', '#6350ac', '#8a76cc', '#c0b0ee'],
  ink: ['#060516', '#08071c', '#0a0923', '#0d0c2b', '#111036', '#171643', '#201f55', '#2d2d6d'],
  fur: ['#3b3f86', '#5560a8', '#7785c8', '#9fafe2', '#c8d5f6', '#e6eefe', '#f8fbff', '#ffffff'],
  day: ['#24407e', '#35609e', '#4d86bc', '#6eabd4', '#97cde6', '#c0e6f0', '#e2f6f4', '#ffffff'],
} as const;
export type Mat = keyof typeof RAMPS;
type Dot = [number, number];
type Tint = readonly [number, number, number];

const NAMES = Object.keys(RAMPS) as Mat[], ID = Object.fromEntries(NAMES.map((name, i) => [name, i + 1])) as Record<Mat, number>;
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const TABLE = new Uint8Array((NAMES.length + 1) * TONES * 3); NAMES.forEach((name, m) => RAMPS[name].forEach((hex, t) => TABLE.set(rgb(hex), ((m + 1) * TONES + t) * 3)));
/** 画像の 1 画素に、そのまま書ける色 */
export const tone = (m: Mat, t: number) => RAMPS[m][Math.max(0, Math.min(TONES - 1, Math.round(t)))];

/**
 * ドット絵を 1 枚描く板。物は、色ではなく「材質」と「明るさの段」で描いておき、明かり（light・cone・beam）をあとから足して、最後に色へ直す。
 * 明かりは段で区切られるので、手で塗り分けたドット絵のように、縁のそろった影になる
 */
export function plate(w: number, h: number) {
  const size = w * h, mat = new Uint8Array(size), level = new Float32Array(size), lamp = new Float32Array(size), hue = new Float32Array(size * 3), own = new Uint8Array(size); let cut = [0, 0, w, h];
  const put = (x: number, y: number, m: number, t: number) => { x = Math.floor(x); y = Math.floor(y); if (x < cut[0] || y < cut[1] || x >= cut[2] || y >= cut[3]) return; const i = y * w + x; mat[i] = m; level[i] = t; own[i] = 0; };
  const each = (x: number, y: number, a: number, b: number, act: (i: number, u: number, v: number) => void) => { const [x0, y0, x1, y1] = [Math.max(cut[0], Math.round(x)), Math.max(cut[1], Math.round(y)), Math.min(cut[2], Math.round(x + a)), Math.min(cut[3], Math.round(y + b))]; for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) act(j * w + i, i, j); };
  const plot = {
    w, h,
    /** 描ける所を、四角の中だけにする。引数がなければ、もとに戻す */
    clip: (x = 0, y = 0, a = w, b = h) => { cut = [Math.max(0, Math.round(x)), Math.max(0, Math.round(y)), Math.min(w, Math.round(x + a)), Math.min(h, Math.round(y + b))]; },
    /** 点 1 つ */
    dot: (x: number, y: number, m: Mat, t: number) => put(Math.round(x), Math.round(y), ID[m], t),
    box: (x: number, y: number, a: number, b: number, m: Mat, t: number) => { const id = ID[m]; each(x, y, a, b, i => { mat[i] = id; level[i] = t; own[i] = 0; }); },
    /** 角のとがった箱。上と左の縁が明るく、下と右の縁が暗い */
    slab: (x: number, y: number, a: number, b: number, m: Mat, t: number, rim = 1.2) => { plot.box(x, y, a, b, m, t); plot.box(x, y, a, 1, m, t + rim); plot.box(x, y, 1, b, m, t + rim * 0.6); plot.box(x, y + b - 1, a, 1, m, t - rim); plot.box(x + a - 1, y, 1, b, m, t - rim * 0.7); },
    /** 角の丸い箱 */
    card: (x: number, y: number, a: number, b: number, r: number, m: Mat, t: number) => { const id = ID[m]; for (let j = Math.round(y); j < Math.round(y + b); j++) for (let i = Math.round(x); i < Math.round(x + a); i++) { const u = Math.max(x + r - i - 0.5, i + 0.5 - (x + a - r), 0), v = Math.max(y + r - j - 0.5, j + 0.5 - (y + b - r), 0); if (u * u + v * v <= r * r) put(i, j, id, t); } },
    /** 楕円。round を付けると、左上から光が当たった丸みになる */
    oval: (cx: number, cy: number, rx: number, ry: number, m: Mat, t: number, round = 0) => { const id = ID[m]; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry; if (u * u + v * v <= 1) put(x, y, id, t - round * (u * 0.5 + v * 0.85)); } },
    /** 多角形。穴は開けられない */
    poly: (dots: Dot[], m: Mat, t: number, slope = 0) => { const id = ID[m], ys = dots.map(d => d[1]), top = Math.floor(Math.min(...ys)), end = Math.ceil(Math.max(...ys)); for (let y = top; y < end; y++) { const at = y + 0.5, cuts: number[] = []; dots.forEach(([x0, y0], k) => { const [x1, y1] = dots[(k + 1) % dots.length]; if (y0 <= at !== y1 <= at) cuts.push(x0 + (at - y0) / (y1 - y0) * (x1 - x0)); }); cuts.sort((a, b) => a - b); for (let k = 0; k + 1 < cuts.length; k += 2) for (let x = Math.round(cuts[k]); x < Math.round(cuts[k + 1]); x++) put(x, y, id, t - slope * (y - top) / Math.max(1, end - top)); } },
    /** 太さのある線。r は半分の太さ */
    seg: (x0: number, y0: number, x1: number, y1: number, r: number, m: Mat, t: number, round = 0) => { const id = ID[m], [dx, dy] = [x1 - x0, y1 - y0], far = dx * dx + dy * dy || 1; for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) { const k = Math.max(0, Math.min(1, ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / far)), a = x + 0.5 - x0 - dx * k, b = y + 0.5 - y0 - dy * k; if (a * a + b * b <= r * r) put(x, y, id, t - round * (a * 0.5 + b * 0.85) / Math.max(1, r)); } },
    /** すでに描いてある所の、明るさだけを足し引きする */
    add: (x: number, y: number, a: number, b: number, by: number | ((u: number, v: number) => number)) => each(x, y, a, b, (i, u, v) => { level[i] += typeof by === 'number' ? by : by(u, v); }),
    /** 決まった材質の所だけを、染め直す（袖の柄） */
    dye: (from: Mat, act: (x: number, y: number) => readonly [Mat, number] | null) => { const id = ID[from]; for (let i = 0; i < size; i++) { if (mat[i] !== id) continue; const next = act(i % w, Math.floor(i / w)); if (next) { mat[i] = ID[next[0]]; level[i] += next[1]; } } },
    /** 自分で光る所（明かりの影響を受けない） */
    lit: (x: number, y: number, a: number, b: number, m: Mat, t: number) => { const id = ID[m]; each(x, y, a, b, i => { mat[i] = id; level[i] = t; own[i] = 1; }); },
    lamp: (x: number, y: number, a: number, b: number) => each(x, y, a, b, i => { own[i] = 1; }),
    /** 丸い明かり。tint を付けると、その色に染まる */
    light: (cx: number, cy: number, rx: number, ry: number, by: number, tint?: Tint) => each(cx - rx, cy - ry, rx * 2, ry * 2, (i, x, y) => { const k = Math.max(0, 1 - Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry)), s = k * k * (3 - 2 * k); lamp[i] += by * s; if (tint) for (let c = 0; c < 3; c++) hue[i * 3 + c] += tint[c] * s; }),
    /** 上から落ちる明かり。x・y は灯りの口、half は口の半分の幅、open は下へ行くほど広がる割合 */
    cone: (x: number, y: number, half: number, open: number, long: number, by: number, tint?: Tint) => each(x - half - open * long, y, (half + open * long) * 2, long, (i, u, v) => { const wide = half + open * (v - y), k = Math.max(0, 1 - Math.abs(u + 0.5 - x) / wide), s = Math.min(1, k * 2.2) * (1 - (v - y) / long * 0.7); lamp[i] += by * s; if (tint) for (let c = 0; c < 3; c++) hue[i * 3 + c] += tint[c] * s; }),
    /** 窓から斜めに差す光。四角を、下へ行くほど slide だけ横へずらす */
    beam: (x: number, y: number, a: number, long: number, slide: number, by: number, tint?: Tint) => each(Math.min(x, x + slide), y, a + Math.abs(slide), long, (i, u, v) => { const from = x + slide * (v - y) / long; if (u < from || u >= from + a) return; const s = 1 - (v - y) / long * 0.75; lamp[i] += by * s; if (tint) for (let c = 0; c < 3; c++) hue[i * 3 + c] += tint[c] * s; }),
    /** 透けたままの所か */
    bare: (x: number, y: number) => x < 0 || y < 0 || x >= w || y >= h || !mat[y * w + x],
    /**
     * 色に直して、画布にする。floor：床の始まる行。磨いた床に、上の景色を映す（shine は強さ）。edge：透けた所との境に付ける、輪郭の色
     */
    paint: ({ floor, shine = 0.3, edge }: { floor?: number; shine?: number; edge?: string } = {}) => {
      const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; const pen = canvas.getContext('2d')!, image = pen.createImageData(w, h), out = image.data, line = edge ? rgb(edge) : null;
      for (let i = 0; i < size; i++) {
        const m = mat[i], o = i * 4; if (!m) { if (line) { const x = i % w; if ((x > 0 && mat[i - 1]) || (x < w - 1 && mat[i + 1]) || mat[i - w] || mat[i + w]) { out[o] = line[0]; out[o + 1] = line[1]; out[o + 2] = line[2]; out[o + 3] = 255; } } continue; }
        const t = Math.max(0, Math.min(TONES - 1, Math.round(level[i] + (own[i] ? 0 : lamp[i])))), at = (m * TONES + t) * 3; for (let c = 0; c < 3; c++) out[o + c] = TABLE[at + c] + (own[i] ? 0 : Math.round(hue[i * 3 + c] * 5) / 5 * (30 + TABLE[at + c] * 0.55)); out[o + 3] = 255;
      }
      if (floor) for (let y = floor; y < h; y++) { const from = floor * 2 - y - 1, k = shine * Math.max(0, 1 - (y - floor) / (h - floor) * 0.75); if (from < 0) break; for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, s = (from * w + Math.min(w - 1, Math.max(0, x + (y % 3 === 0 ? 1 : 0)))) * 4; if (NAMES[mat[y * w + x] - 1] !== 'tile') continue; for (let c = 0; c < 3; c++) out[o + c] += (out[s + c] - out[o + c]) * k; } }
      pen.putImageData(image, 0, 0); return canvas;
    },
  };
  return plot;
}
export type Plate = ReturnType<typeof plate>;

/** 決まった順で出てくる、ばらつき（0〜1）。同じ番号なら、いつも同じ値 */
export const dice = (n: number, salt = 0) => { const s = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453; return s - Math.floor(s); };
