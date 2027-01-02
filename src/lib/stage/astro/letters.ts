import { BufferAttribute, BufferGeometry, Color, ShapeUtils, Vector2 } from 'three';
import { area, trace, type Loop } from '../../trace';
import { GLOSS, type Make } from './shapes';

const N = 150;
/** 字の側面の仕上げ。つやを抑えないと、上を向いた面が白くとんで、青が薄くなる */
const WALL: Make = [0, 0.6, 0.14];

/** 書体の 1 字を、角のまるい、ふっくらした形にして、輪郭をたどる。どの言語の字も、同じ樹脂の字になる。fat は太らせる幅、pare は、縁を削る量（0〜0.4） */
function outline(char: string, font: string, fat: number, soft = 0.016, pare = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.font = font.replace('$', `${Math.round(N * 0.78)}px`);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.lineWidth = N * fat;
  // 角は、いちど太らせてからぼかし、しきい値で切って、まるくする
  ctx.filter = `blur(${N * soft}px)`;
  ctx.fillText(char, N / 2, N * 0.8);
  if (fat) ctx.strokeText(char, N / 2, N * 0.8);
  const px = ctx.getImageData(0, 0, N, N).data;
  // 輪郭の線で削ると、画の重なりが切れる書体がある。ぼかした縁の、切る高さを上げて削る
  if (pare) for (let i = 3; i < px.length; i += 4) px[i] = Math.max(0, px[i] - pare * 255);
  return trace(px, N).map(loop => even(loop));
}

/** 太らせると画がくっついて、読めない塊になる字（志・望・策など）は、くっつかない所まで細くする：同じ書体の、1 段細い太さ（slim）に替え、それでもだめなら、さらに削る。縁のまるみ（bevel）も、細い画に合わせて小さくする */
function plump(char: string, font: string, fat: number) {
  // くっつくと、かたまりの数が減り、ふさがったすき間が穴になって増える。どちらの数も、もとの字とそろうものだけを使う
  const thin = slim(font), parts = (loops: Loop[]) => { const solid = loops.filter(loop => area(loop) > 0).length; return `${solid} ${loops.length - solid}`; }, goal = parts(outline(char, thin, 0, 0.004, 0.2)), ways: [string, number, number, number][] = [[font, fat, 0.016, 0], [font, fat * 0.3, 0.011, 0], [thin, 0, 0.01, 0], [thin, 0, 0.009, 0.16], [thin, 0, 0.009, 0.3]];
  for (let i = 0; ; i++) { const loops = outline(char, ...ways[i]); if (i === ways.length - 1 || parts(loops) === goal) return { loops, bevel: 0.05 - i * 0.006 }; }
}
/** 画の多い字に使う、1 段細い太さ。字を作る前に、どちらの太さも読みこんでおく */
export const slim = (font: string) => font.replace(/^[89]00/, '700');

/** 点の間を、そろえ直す（細かすぎると、面の数が増え、つやが波うつ） */
function even(loop: Loop, gap = 2.7): Loop {
  const long = loop.reduce((sum, p, i) => sum + Math.hypot(p[0] - loop[(i + 1) % loop.length][0], p[1] - loop[(i + 1) % loop.length][1]), 0);
  const many = Math.max(8, Math.round(long / gap)), step = long / many, out: Loop = [];
  let [i, walked] = [0, 0];
  for (let k = 0; k < many; k++) {
    for (;;) {
      const [p, q] = [loop[i % loop.length], loop[(i + 1) % loop.length]], here = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (walked + here >= k * step || i > loop.length) { const t = here ? (k * step - walked) / here : 0; out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); break; }
      walked += here; i++;
    }
  }
  return out.map((p, k) => { const [a, b] = [out[(k + many - 1) % many], out[(k + 1) % many]]; return [(a[0] + p[0] * 2 + b[0]) / 4, (a[1] + p[1] * 2 + b[1]) / 4]; });
}

const holds = (loop: Loop, [x, y]: [number, number]) => loop.reduce((odd, p, i) => { const q = loop[(i + 1) % loop.length]; return (p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0] ? !odd : odd; }, false);

/** 立体の 1 字。高さ 1 で、下の端が y = 0。正面は白い塗り、側面は青い樹脂で、縁はまるい。wide は、字の幅 */
export function letter(char: string, font: string, { deep = 0.34, fat = 0.035, face = '#ffffff', wall = '#0030cc' }: { deep?: number; fat?: number; face?: string; wall?: string } = {}) {
  const { loops, bevel } = plump(char, font, fat), size = 1 / (N * 0.78);
  const xs = loops.flat().map(p => p[0]), [left, right] = [Math.min(...xs), Math.max(...xs)];
  const at: number[] = [], normal: number[] = [], tint: number[] = [], make: number[] = [], index: number[] = [], [white, blue] = [new Color(face), new Color(wall)];
  const put = (x: number, y: number, z: number, n: [number, number, number], c: Color) => { at.push((x - (left + right) / 2) * size, (N * 0.8 - y) * size, z); normal.push(...n); tint.push(c.r, c.g, c.b); make.push(...(c === blue ? WALL : GLOSS), 0); return at.length / 3 - 1; };
  // 側面は青のまま縁の手前まで立ち、そこから白い縁が、4 段でまるく前へ回る
  const rows: [number, number, number, number, Color][] = [[0, 0, 1, 0, blue], [0, deep - bevel, 1, 0, blue], ...[0, 0.25, 0.5, 0.75, 1].map((k): [number, number, number, number, Color] => { const a = k * Math.PI / 2; return [bevel * (1 - Math.cos(a)), deep - bevel + bevel * Math.sin(a), Math.cos(a), Math.sin(a), white]; })];
  const insets: { loop: Loop; ids: number[]; outer: boolean }[] = [];
  for (const loop of loops) {
    const many = loop.length, out = loop.map((_, i) => { const [a, b] = [loop[(i + many - 1) % many], loop[(i + 1) % many]], [dx, dy] = [b[0] - a[0], b[1] - a[1]], long = Math.hypot(dx, dy) || 1; return [dy / long, -dx / long]; });
    const base = rows.map(([inset, z, side, front, c]) => loop.map((p, i) => put(p[0] - out[i][0] * inset / size, p[1] - out[i][1] * inset / size, z, [out[i][0] * side, -out[i][1] * side, front], c)));
    for (let r = 0; r < rows.length - 1; r++) if (r !== 1) for (let i = 0; i < many; i++) { const j = (i + 1) % many; index.push(base[r][i], base[r + 1][i], base[r][j], base[r][j], base[r + 1][i], base[r + 1][j]); }
    insets.push({ loop: loop.map((p, i) => [p[0] - out[i][0] * bevel / size, p[1] - out[i][1] * bevel / size]), ids: [], outer: area(loop) > 0 });
  }
  for (const one of insets) if (one.outer) {
    const holes = insets.filter(o => !o.outer && holds(one.loop, o.loop[0])), all = [one, ...holes];
    const points = all.map(o => o.loop.map(p => new Vector2(p[0], -p[1]))), faces = ShapeUtils.triangulateShape(points[0], points.slice(1));
    const ids = all.flatMap(o => o.loop.map(p => { const [x, y] = [(p[0] - (left + right) / 2) * size, (N * 0.5 - p[1]) * size], long = Math.hypot(x * 0.16, y * 0.16, 1); return put(p[0], p[1], deep, [x * 0.16 / long, y * 0.16 / long, 1 / long], white); }));
    for (const [a, b, c] of faces) index.push(ids[a], ids[b], ids[c]);
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  shape.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  shape.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3));
  shape.setAttribute('make', new BufferAttribute(new Float32Array(make), 4));
  shape.setIndex(index);
  return { shape, wide: (right - left) * size };
}
