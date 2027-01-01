import { type BufferGeometry, CylinderGeometry, ExtrudeGeometry, Group, type Material, Mesh, MeshStandardMaterial, Shape, SphereGeometry, Vector2, LatheGeometry, BoxGeometry } from 'three';
import { part, weld } from '../forge';
import { dice } from '../maths';
import { dress } from './paint';
import { BLUE, CREAM, INK, RED, YELLOW } from './pal';

/** 友だちの体と小さな道具：つや消しの、ただの 1 色。原作の人形は、ゴムにも陶器にも見えないので、鋭い照りは付けない */
export const lacquer = () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.80, metalness: 0 });
/** 看板・柱・路しるべ：塗りの厚い、つや消しの 1 色。原作の建物と同じく、はげも木目も付けず、大きくて、ごくうすいむらだけを残す */
export const painted = () => dress(new MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0 }), 'board', 'tone *= 0.955 + 0.09 * wkSoft(at * 1.3 + 3.0);');
/** 厚い塗りの板。ふちはまるく、辺は、気づかないほど、わずかにゆがんでいる。point は、とがった端（1 は右、-1 は左）。真ん中が原点、表が +z の 0 の面 */
export function sawn(w: number, h: number, thick: number, seed: number, point = 0) {
  const off = (i: number) => (dice(seed, i, 90) - 0.5), wob = Math.min(0.011, h * 0.02), [l, r, t, b] = [-w / 2, w / 2, h / 2, -h / 2], tip = h * 0.52, ring: Vector2[] = [];
  const run = (x0: number, y0: number, x1: number, y1: number, k: number) => { const many = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.55)); for (let i = 0; i < many; i++) { const q = i / many, end = i ? 0.55 : 1; ring.push(new Vector2(x0 + (x1 - x0) * q + off(k * 50 + i) * wob * end, y0 + (y1 - y0) * q + off(k * 50 + i + 25) * wob * 2 * end)); } };
  run(l, b, r, b, 1); if (point > 0) { run(r, b, r + tip, 0, 2); run(r + tip, 0, r, t, 3); } else run(r, b, r, t, 2); run(r, t, l, t, 4); if (point < 0) { run(l, t, l - tip, 0, 5); run(l - tip, 0, l, b, 6); } else run(l, t, l, b, 5);
  const one = new ExtrudeGeometry(new Shape(ring), { depth: thick, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.016, bevelSegments: 3, steps: 1 }); one.translate(0, 0, -thick - 0.022);
  return one;
}
/** 画面の部品の大きさに合わせて、切り直す板。paper は、ふちの幅（m）：遠くて画面の部品がまだ見えない間も、紙の貼られた板に見えるようにする */
export function slab(color: string, seed: number, material: Material, { thick = 0.07, point = 0, paper = 0, extra = null as null | ((w: number, h: number) => BufferGeometry[]) } = {}) {
  const mesh = new Mesh<BufferGeometry, Material>(new BoxGeometry(0.1, 0.1, 0.1), material); mesh.castShadow = mesh.receiveShadow = true; mesh.visible = false; let [w, h] = [0, 0];
  return { mesh, get w() { return w; }, get h() { return h; }, fit(W: number, H: number) { if (Math.abs(W - w) < 0.006 && Math.abs(H - h) < 0.006) return; w = W; h = H; mesh.geometry.dispose(); mesh.geometry = weld([part(sawn(W, H, thick, seed, point), color), ...(paper ? [part(new BoxGeometry(W - paper * 2, H - paper * 2, 0.008), CREAM)] : []), ...(extra?.(W, H) ?? [])]); } };
}
const pole = (r: number, long: number, color: string, at: [number, number, number], turn: [number, number, number] = [0, 0, 0]) => part(new CylinderGeometry(r, r * 1.06, long, 14), color, { at, turn });

/** 札の、持つ棒。長さ 1 で作り、伸ばして使う */
export const stick = (color: string, material: Material) => { const one = new Mesh(part(new CylinderGeometry(0.030, 0.030, 1, 12).translate(0, -0.5, 0), color), material); one.castShadow = true; return one; };
/** 告示板と、連絡先の看板の、脚と屋根 */
export const legs = (color: string) => (w: number, h: number) => [-1, 1].map(s => pole(0.062, h + 2.6, color, [s * w * 0.40, -1.3, -0.15]));
export const roof = (w: number, h: number) => [part(sawn(w * 1.10, 0.24, 0.42, 5), RED, { at: [0, h / 2 + 0.10, 0.20], turn: [0.18, 0, 0] })];
/** 路しるべの柱 */
export const post = (material: Material) => { const one = new Mesh(weld([pole(0.115, 9, CREAM, [0, 0, 0]), ...[0.6, 1.5, 2.4].map(y => pole(0.119, 0.34, BLUE, [0, -y - 1.2, 0]))]), material); one.castShadow = one.receiveShadow = true; return one; };

/** 小さな道具：対岸と話す無線機・拡声器・風船・信号の棒 */
export function gadgets(material: Material) {
  const box = (w: number, h: number, d: number) => { const g = sawn(w, h, d, 3); g.translate(0, 0, d / 2); return g; }, add = (geometry: BufferGeometry) => { const one = new Mesh(geometry, material); one.castShadow = true; return one; };
  const radio = add(weld([part(box(0.27, 0.46, 0.15), YELLOW, { at: [0, 0.24, 0] }), pole(0.017, 0.52, INK, [-0.085, 0.72, 0]), part(new SphereGeometry(0.034, 14, 10), RED, { at: [-0.085, 0.98, 0] }), ...[0, 1, 2, 3].map(i => part(new BoxGeometry(0.16, 0.017, 0.02), INK, { at: [0, 0.36 - i * 0.042, 0.092] })), part(new CylinderGeometry(0.045, 0.045, 0.03, 20), RED, { at: [0.05, 0.12, 0.095], turn: [Math.PI / 2, 0, 0] }), part(new CylinderGeometry(0.030, 0.030, 0.03, 18), BLUE, { at: [-0.06, 0.12, 0.095], turn: [Math.PI / 2, 0, 0] })]));
  const horn = add(weld([part(new LatheGeometry([[0.045, 0], [0.055, 0.13], [0.085, 0.27], [0.17, 0.46], [0.235, 0.52], [0.21, 0.515], [0.145, 0.44], [0.03, 0.20]].map(([x, y]) => new Vector2(x, y)), 30), RED, { turn: [Math.PI / 2, 0, 0] }), part(new CylinderGeometry(0.058, 0.058, 0.09, 20), CREAM, { at: [0, 0, 0.01], turn: [Math.PI / 2, 0, 0] }), part(new BoxGeometry(0.042, 0.17, 0.055), INK, { at: [0, -0.10, 0.13], turn: [0.2, 0, 0] })]));
  const bag = add(weld([part(new SphereGeometry(0.40, 34, 26), RED, { size: [1, 1.14, 1] }), part(new CylinderGeometry(0.02, 0.055, 0.075, 14), RED, { at: [0, -0.485, 0] })])), cord = add(part(new CylinderGeometry(0.009, 0.009, 1, 8).translate(0, -0.5, 0), CREAM)); cord.position.y = -0.52; const balloon = new Group(); balloon.add(bag, cord);
  const flare = add(weld([part(new CylinderGeometry(0.030, 0.034, 0.42, 16), RED, { at: [0, 0.21, 0] }), part(new CylinderGeometry(0.036, 0.036, 0.075, 16), CREAM, { at: [0, 0.36, 0] }), pole(0.010, 0.26, INK, [0, -0.08, 0])]));
  return { radio, horn, balloon, cord, flare };
}
