/**
 * 2077 の街の割り付け：建物の大きさ・広告・縦の看板・道の灯りの色を、1 枚の表（横 40 × 奥 96 区画）に書いておく。
 * シェーダー（cyber-air.ts の plan）も、画面の側（指した広告を探す cyber-street.ts・看板を掛ける cyber-hang.ts）も、同じ表を読むので、置き場所がずれない。
 * 街は、この表をくり返して、どこまでも続く（奥への 1 周は 1632 m。止まって見ていると 12 分ほど）
 */
export const CELL = 17, COLS = 40, ROWS = 96;
/** 1 区画に書くもの。それぞれ 4 つの数：大きさ・道の灯り・（面 2 つ × 上下 2 つの、場所と色） */
export const FIELDS = 10;

/** 建物の大きさ（m）。下の箱の高さと幅の半分、その上に立つ塔の高さ。who は、その建物だけの数（0〜1） */
export interface House { tall: number; wide: number; top: number; who: number }
/** 壁に掛けたもの。場所は、面の真ん中からの右と、地面からの高さ。size は広告の大きさの半分で、マイナスなら縦の看板（高さの半分）、0 なら何もない */
export interface Hung { x: number; y: number; size: number; pick: number; k: number }

export type Tone = readonly [number, number, number];
const YELLOW: Tone = [1, 0.86, 0.02], CYAN: Tone = [0.1, 0.92, 1], RED: Tone = [1, 0.1, 0.2], PINK: Tone = [1, 0.08, 0.55];
/** 広告 6 枚と、縦の看板 8 枚（scripts/scenes/cyber_signs.py の並び）の、まわりを照らす色 */
const ADS: Tone[] = [YELLOW, RED, YELLOW, CYAN, PINK, RED];
export const SIGNS: Tone[] = [[1, 0.42, 0.1], [1, 0.12, 0.5], [1, 0.12, 0.08], [1, 0.8, 0.05], [0.35, 0.75, 1], [1, 0.2, 0.06], [0.12, 1, 0.45], [0.5, 0.3, 1]];
/** 縦の看板の、高さに対する幅 */
export const SLIM = 0.25;

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mod = (v: number, by: number) => v - by * Math.floor(v / by);
/** いつ開いても同じ街になる乱数 */
export const rand = (i: number, j: number, n: number) => { const v = Math.sin(i * 127.1 + j * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };

/** 縦の看板の、奥に掛けたもう 1 枚の絵 */
const second = new Map<string, number>();
const table = new Float32Array(COLS * ROWS * FIELDS * 4);
const at = (i: number, j: number, field: number) => (mod(j, ROWS) * COLS * FIELDS + mod(i, COLS) * FIELDS + field) * 4;
let built = false;

function build() {
  built = true;
  /** 大通りの、それぞれの側で、いちばん近くに掛けた広告と看板。同じ絵を、続けて出さないため */
  const last: Record<string, number> = {};
  const fresh = (many: number, avoid: (number | undefined)[], k: number) => {
    let pick = Math.floor(k * many);
    for (let turn = 0; turn < many && avoid.includes(pick); turn++) pick = (pick + 1) % many;
    return pick;
  };
  /** 縦の看板を、札を配るように選ぶ。続く 5 枚の中では、同じ看板を出さない */
  const dealt: number[] = [];
  const deal = (k: number) => {
    const free = SIGNS.map((_, n) => n).filter(n => !dealt.slice(-5).includes(n)), pick = free[Math.floor(k * free.length)];
    dealt.push(pick);
    return pick;
  };
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const seed = rand(i, j, 0), edge = i % 5 === 1 || i % 5 === 4, avenue = i === 1 || i === COLS - 1;
      const tall = 15 + 62 * seed * seed + (edge ? 9 : 24 * rand(i, j, 1)), wide = CELL * mix(0.43, 0.485, rand(i, j, 2));
      table.set([tall, wide, tall * mix(1.25, 1.75, rand(i, j, 3)), rand(i, j, 4)], at(i, j, 0));
      const lamp = rand(i, j, 5), tone = lamp < 0.3 ? CYAN : lamp < 0.55 ? YELLOW : lamp < 0.8 ? RED : PINK;
      table.set(tone.map(v => mix(v, 1, 0.15)), at(i, j, 1));
      for (let face = 0; face < 2; face++) {
        for (let slot = 0; slot < 2; slot++) {
          const [a, b, c, d, k] = [6, 7, 8, 9, 10].map(n => rand(i + face * 0.37, j + slot * 0.53, n));
          const size = mix(3.4, 5.9, a), y = slot * 14 + mix(7.5, 12, b), fits = y + size < tall - 0.5;
          // 大通りに向いた面では、広告のない所に、縦の看板を張り出させる。手前の端に寄せて、壁をなるべく隠さない
          const sign = avenue && face === 1 && (d < 0.4 || !fits), long = mix(2.7, 3.5, a), high = slot * 14 + mix(8.2, 11, b);
          let one: number[] = [0, 0, 0, 0], shine: Tone = [0, 0, 0];
          if (sign && high + long < tall - 0.5) {
            const pick = deal(c);
            one = [(i === 1 ? 1 : -1) * (wide - mix(0.7, 3, k)), high, -long, pick + k * 0.98];
            shine = SIGNS[pick];
            if (k > 0.35) second.set(`${i} ${j} ${slot}`, deal(rand(i, j, 11 + slot)));
          } else if (fits && !sign && d > 0.34) {
            const pick = avenue && face ? fresh(6, [last.ad, last[`ad${i}`], last[`ad${i}${slot}`]], c) : Math.floor(c * 6);
            if (avenue && face) last.ad = last[`ad${i}`] = last[`ad${i}${slot}`] = pick;
            one = [(k - 0.5) * 2 * Math.min(1.5, wide - 0.25 - size), y, size, pick + k * 0.98];
            shine = ADS[pick];
          }
          table.set(one, at(i, j, 2 + face * 4 + slot * 2));
          table.set(shine, at(i, j, 3 + face * 4 + slot * 2));
        }
      }
    }
  }
}

function field(i: number, j: number, n: number) {
  if (!built) build();
  const from = at(i, j, n);
  return table.subarray(from, from + 4);
}

export function house(i: number, j: number): House {
  const [tall, wide, top, who] = field(i, j, 0);
  return { tall, wide, top, who };
}

/** 面に掛けたもの。face は、手前と奥の面が 0、左右の面が 1。slot は、下が 0、上が 1 */
export function hung(i: number, j: number, face: number, slot: number): Hung {
  const [x, y, size, w] = field(i, j, 2 + face * 4 + slot * 2), pick = Math.floor(w);
  return { x, y, size, pick, k: w - pick };
}

/** 縦の看板の奥の、もう 1 枚。なければ undefined */
export function behind(i: number, j: number, slot: number) {
  if (!built) build();
  return second.get(`${mod(i, COLS)} ${mod(j, ROWS)} ${slot}`);
}

/** 道の灯りの色。その区画の、手前の端に立つ街灯の分 */
export function lampOf(i: number, j: number): Tone {
  const [r, g, b] = field(i, j, 1);
  return [r, g, b];
}

/** 建物の立っていない所（大通りと、横の通り） */
export const isStreet = (i: number, j: number) => mod(i, 5) === 0 || mod(j, 6) === 0;

/** 表を、シェーダーから読める絵にする */
export function townTexture(gl: WebGL2RenderingContext) {
  if (!built) build();
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, COLS * FIELDS, ROWS, 0, gl.RGBA, gl.FLOAT, table);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  return texture;
}
