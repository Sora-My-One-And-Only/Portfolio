import { CanvasTexture, DoubleSide, Mesh, NearestFilter, NoColorSpace, PlaneGeometry, ShaderMaterial, Vector2, Vector4 } from 'three';
import { square } from '../../mario/plan';
import { clamp } from '../maths';
import { TRUE } from '../shades';

/** 1 文字 = 1 ドット。左を向いて走るうさぎ（帽子・垂れ耳・上着） */
const TONES: Record<string, string> = { R: '#e23a26', W: '#fff2d6', P: '#f0a58c', N: '#17182f', T: '#1aa6b8', C: '#e9c98f', B: '#8c4a22' };
const HEAD = ['.....RRRRR......', '...RRRRRRRRR....', '..RRRWWRRRRRR...', '.RRRRRRRRRRRR...', '....WWWWWWWWWW..', '...WWNWWWWWWWPW.', '...WWNWWWWWW.WPW', '...PWWWWWWWW.WPW', '....WWWWWWW..WW.', '.....TTTTT......'];
const LEGS = [
  ['..WWTTTTTTWW....', '..W.TTTTTT.WW...', '....CCCCCC......', '...CCC..CCCB....', '..BBB....BBB....', '..BB............'],
  ['....TTTTTT......', '....TWWTTT......', '....CCCCC.......', '.....CCCC.......', '.....BBBC.......', '....BBB.........'],
  ['..WTTTTTTTW.....', '.W..TTTTT..W....', '....CCCCCC......', '..BCCC..CCCB....', '..BB......BB....', '................'],
];
const [WIDE, HIGH, FLOOR] = [124, 48, 40];
/** れんがの壁に描かれた、昔のドット絵の 1 場面。うさぎは、右（遠く）から左（手前）へ走ってくる。0 で閉じ、1 で開ききる */
export function mural() {
  const paper = document.createElement('canvas'), pen = paper.getContext('2d')!, back = document.createElement('canvas'), brush = back.getContext('2d')!; paper.width = back.width = WIDE; paper.height = back.height = HIGH;
  const map = new CanvasTexture(paper); map.colorSpace = NoColorSpace; map.magFilter = NearestFilter;
  const dot = (x: number, y: number, w: number, h: number, tone: string) => { brush.fillStyle = tone; brush.fillRect(x, y, w, h); };
  // 夜空・月・屋根の並び・れんがの道（途中に、すき間）・木箱
  dot(0, 0, WIDE, HIGH, '#23265c'); dot(14, 6, 9, 9, '#ffe9b0'); dot(12, 8, 13, 5, '#ffe9b0'); dot(18, 7, 3, 2, '#e9c98f'); for (const [x, y] of [[34, 5], [45, 12], [58, 4], [70, 10], [84, 6], [97, 13], [110, 5], [119, 11], [30, 16], [4, 20]]) dot(x, y, 1, 1, '#fff2d6');
  for (const [x, w, h] of [[0, 12, 15], [12, 9, 20], [21, 15, 12], [36, 10, 23], [46, 14, 16], [60, 8, 25], [68, 16, 13], [84, 11, 19], [95, 14, 14], [109, 15, 21]]) { dot(x, FLOOR - h, w, h, '#1c4f74'); for (let a = x + 2; a < x + w - 2; a += 3) for (let b = FLOOR - h + 3; b < FLOOR - 3; b += 4) if ((a * 7 + b * 3) % 5 < 2) dot(a, b, 1, 2, '#ffc42e'); }
  dot(0, FLOOR, WIDE, HIGH - FLOOR, '#c8391f'); for (let y = 0; y < 8; y += 4) { dot(0, FLOOR + y, WIDE, 1, '#fff2d6'); for (let x = y ? 5 : 0; x < WIDE; x += 10) dot(x, FLOOR + y, 1, 4, '#fff2d6'); } dot(78, FLOOR, 13, 8, '#23265c'); dot(36, FLOOR - 8, 10, 8, '#ffc42e'); dot(36, FLOOR - 8, 10, 1, '#fff2d6'); dot(38, FLOOR - 6, 6, 4, '#c98a1c'); dot(39, FLOOR - 5, 4, 2, '#ffc42e');
  const warp = [0, 1, 2].map(() => ({ value: new Vector4() })), size = { value: new Vector2(1, 1) }, open = { value: 0 };
  const look = new ShaderMaterial({ side: DoubleSide, depthTest: false, depthWrite: false, uniforms: { rowX: warp[0], rowY: warp[1], rowW: warp[2], size, open, art: { value: map } }, vertexShader: 'uniform vec4 rowX, rowY, rowW; uniform vec2 size; varying vec2 vAt; void main() { vec3 q = vec3(position.x + 0.5, 0.5 - position.y, 1.0); vAt = q.xy; q = vec3(dot(rowX.xyz, q), dot(rowY.xyz, q), dot(rowW.xyz, q)); gl_Position = vec4(q.x / size.x * 2.0 - q.z, q.z - q.y / size.y * 2.0, 0.0, q.z); }', fragmentShader: `uniform sampler2D art; uniform float open; varying vec2 vAt; ${TRUE} void main() { float line = floor(vAt.y * ${HIGH}.0), lag = fract(sin(line * 12.98) * 43758.5) * 0.18; if (1.0 - vAt.x > open * 1.2 - lag) discard; vec2 px = vec2(${WIDE}.0, ${HIGH}.0), at = vAt * px, near = floor(at) + 0.5, soft = max(fwidth(at), vec2(1e-3)); at = mix(near, at, min(vec2(1.0), soft * 0.5)); gl_FragColor = vec4(back(texture2D(art, vec2(at.x, px.y - at.y) / px).rgb), 1.0); }` });
  const all = new Mesh(new PlaneGeometry(1, 1), look); all.frustumCulled = false; all.renderOrder = -5; all.visible = false;
  return {
    all,
    /** 壁の四隅（窓の px）に、遠近をつけて貼る。run は 0〜1 で、うさぎの進みぐあい（範囲の外では、いない） */
    draw(corners: [number, number][], w: number, h: number, out: number, run: number, clock: number) {
      all.visible = out > 0.001; if (!all.visible) return; open.value = out; size.value.set(w, h); const [a, b, c, d, e, f, g, k] = square(corners); warp[0].value.set(a, b, c, 0); warp[1].value.set(d, e, f, 0); warp[2].value.set(g, k, 1, 0);
      pen.drawImage(back, 0, 0); if (run >= 0 && run <= 1) { const x = Math.round(WIDE - 18 - run * (WIDE - 20)), mid = x + 8, jump = (from: number, to: number, tall: number) => { const u = (mid - from) / (to - from); return u > 0 && u < 1 ? 4 * u * (1 - u) * tall : 0; }, up = Math.round(Math.max(jump(72, 98, 15), jump(26, 56, 17))), legs = up > 1 ? 2 : Math.floor(clock * 9) % 2, rows = [...HEAD, ...LEGS[legs]]; rows.forEach((row, j) => [...row].forEach((one, i) => { if (one === '.') return; pen.fillStyle = TONES[one]; pen.fillRect(x + i, FLOOR - rows.length + j - up, 1, 1); })); }
      map.needsUpdate = true;
    },
    /** いま、うさぎの帽子がある所（壁の中の割合） */ cap: (run: number): [number, number] => [clamp((WIDE - 18 - run * (WIDE - 20) + 7) / WIDE), (FLOOR - 15) / HIGH],
    drop() { all.geometry.dispose(); look.dispose(); map.dispose(); },
  };
}
