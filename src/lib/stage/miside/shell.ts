import { BoxGeometry, type BufferGeometry, ExtrudeGeometry, Group, Mesh, PlaneGeometry, Shape, SphereGeometry, type Vector3Tuple } from 'three';
import { bit, fuse, slab } from '../parts';
import type { Looks } from './looks';
import { C, ROOM } from './tones';

const { wide, high, deep, wall: thick } = ROOM, SIDE = wide / 2, OUT = 0.5, white = (one: BufferGeometry) => bit(one, '#ffffff');
/** 断面を、長さのぶんだけ伸ばした帯（巾木・回り縁・窓枠）。断面は、[壁からの出, 高さ] を下から上へ。できた形は、x に沿って横たわり、前は +z */
export function trimming(rows: [number, number][], long: number) { const face = new Shape(); face.moveTo(0, rows[0][1]); rows.forEach(([out, y]) => face.lineTo(out, y)); face.lineTo(0, rows[rows.length - 1][1]); face.closePath(); return new ExtrudeGeometry(face, { depth: long, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -long / 2).rotateY(-Math.PI / 2); }
const SKIRT: [number, number][] = [[0.020, 0], [0.020, 0.085], [0.016, 0.094], [0.012, 0.098], [0.012, 0.108], [0.006, 0.116]], CROWN: [number, number][] = [[0.010, -0.110], [0.016, -0.100], [0.018, -0.086], [0.030, -0.066], [0.052, -0.044], [0.062, -0.036], [0.066, -0.020], [0.078, -0.012], [0.080, 0]];

/** 部屋の箱：床・壁・天井・巾木・回り縁・両側の戸。窓の所は、抜いてある。手前の切り口は、裏側の絵 */
export function shell(looks: Looks) {
  const all = new Group(), put = (look: Mesh['material'], ...parts: BufferGeometry[]) => { const one = new Mesh(fuse(parts), look); one.castShadow = one.receiveShadow = true; all.add(one); return one; };
  // 床は、部屋の手前へも伸ばす（縦に長い窓では、カメラの足もと近くまで見えるため）
  put(looks.boards, white(new PlaneGeometry(wide + thick, deep + 2.2).rotateX(-Math.PI / 2).translate(0, 0, (deep + 2.2) / 2)));
  // 奥の壁は、窓の大きさに合わせて、抜き直す
  const back = put(looks.wall, white(new PlaneGeometry(0.1, 0.1)));
  function fit([x, y, w, h]: number[]) { const face = new Shape(), hole = new Shape(); face.moveTo(-SIDE - OUT, -0.4); face.lineTo(SIDE + OUT, -0.4); face.lineTo(SIDE + OUT, high + 0.4); face.lineTo(-SIDE - OUT, high + 0.4); face.closePath(); hole.moveTo(x - w, y - h); hole.lineTo(x - w, y + h); hole.lineTo(x + w, y + h); hole.lineTo(x + w, y - h); hole.closePath(); face.holes.push(hole); back.geometry.dispose(); back.geometry = fuse([white(new ExtrudeGeometry(face, { depth: 0.18, bevelEnabled: false }).translate(0, 0, -0.18))]); }
  fit(looks.me.pane.value);
  put(looks.wall, ...[-1, 1].map(s => white(new BoxGeometry(thick / 2, high, deep).translate(s * (SIDE + thick / 4), high / 2, deep / 2 - 0.001))));
  put(looks.paint, bit(new PlaneGeometry(wide + thick, deep).rotateX(Math.PI / 2).translate(0, high, deep / 2), '#f6e8e0', {}, 0.1));
  const ends = [-1, 1].map(s => [s * SIDE, 0, deep / 2] as Vector3Tuple), rail = (rows: [number, number][], y: number) => [bit(trimming(rows, wide), C.paint, { at: [0, y, 0] }, 0.42), ...ends.map((at, i) => bit(trimming(rows, deep), C.paint, { at: [at[0], y, at[2]], turn: [0, i ? -Math.PI / 2 : Math.PI / 2, 0] }, 0.42))];
  // 両側の戸：同じ部屋へ続いている。鏡板が 2 枚と、心の形の札
  const door = (s: number) => { const [x, z, w, h] = [s * (SIDE - 0.012), 1.62, 0.86, 2.06], turn: Vector3Tuple = [0, -s * Math.PI / 2, 0], on = (a: number, y: number, out = 0) => [x - s * out, y, z + s * a] as Vector3Tuple; return [
    bit(slab(w, h, 0.040, 0.008), '#f8ede6', { at: on(0, h / 2), turn }, 0.46), ...[[0.62, 0.78], [1.52, 0.78]].map(([y, tall]) => bit(slab(w - 0.24, tall, 0.022, 0.010), '#f3dfd8', { at: on(0, y, 0.018), turn }, 0.46)), ...[-1, 1].map(k => bit(slab(0.085, h + 0.085, 0.060, 0.014), C.paint, { at: on(k * (w / 2 + 0.042), h / 2 + 0.03, 0.004), turn }, 0.42)), bit(slab(w + 0.26, 0.10, 0.075, 0.014), C.paint, { at: on(0, h + 0.05, 0.008), turn }, 0.42)]; };
  put(looks.paint, ...rail(SKIRT, 0), ...rail(CROWN, high), ...door(-1), ...door(1));
  put(looks.metal, ...[-1, 1].flatMap(s => [bit(new SphereGeometry(0.030, 18, 12), C.brass, { at: [s * (SIDE - 0.085), 1.00, 1.62 - s * 0.34] }, 0.78, 0.92)]));
  // 切り口：壁の半分ずつと、床・天井の厚み。uv は、裏側の絵の場所
  const cut = (w: number, h: number, x: number, y: number) => { const one = white(new PlaneGeometry(w, h).translate(x, y, deep)), p = one.getAttribute('position'), uv = one.getAttribute('uv'); for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.72, p.getY(i) / 1.44); return one; };
  const slice = put(looks.plum, ...[-1, 1].map(s => cut(thick / 2, high, s * (SIDE + thick / 4), high / 2)), cut(wide + thick, 1.2, 0, -0.6), cut(wide + thick, 1.6, 0, high + 0.8)); slice.castShadow = false;
  return { all, fit, drop() { all.traverse(one => { if (one instanceof Mesh) (one.geometry as BufferGeometry).dispose(); }); } };
}
