import { BoxGeometry, BufferAttribute, BufferGeometry, Vector3 } from 'three';

/** 角の丸い箱の、点ごとの下ごしらえ。角の細かさだけで決まるので、1 度作って使い回す。uv の 2 つの値は、角の上の割合・手前か奥か・どの辺の長さを使うか・裏返すか */
interface Mould { sign: Float64Array; way: Float64Array; along: Float64Array; near: Uint8Array; side: Uint8Array; flip: Uint8Array }
const moulds = new Map<number, Mould>(), [X, Y, Z] = [0, 1, 2];
/** 面ごとの（右・左・上・下・前・後ろ）：面の向き、uv の 2 つが、どの軸を進み、どの軸をつぶし、裏返すか */
const FACES: [[number, number, number], [axis: number, flat: number, flip: number], [axis: number, flat: number, flip: number]][] = [
  [[1, 0, 0], [Z, Y, 0], [Y, Z, 1]], [[-1, 0, 0], [Z, Y, 1], [Y, Z, 1]], [[0, 1, 0], [X, Z, 1], [Z, X, 0]], [[0, -1, 0], [X, Z, 1], [Z, X, 1]], [[0, 0, 1], [X, Y, 1], [Y, X, 1]], [[0, 0, -1], [X, Y, 0], [Y, X, 1]],
];

function mould(segments: number): Mould {
  const known = moulds.get(segments); if (known) return known;
  const fine = segments * 2 + 1, box = new BoxGeometry(1, 1, 1, fine, fine, fine), flat = box.toNonIndexed(), spot = flat.getAttribute('position').array, many = spot.length / 3, step = 0.5 / fine, [n, t, face] = [new Vector3(), new Vector3(), new Vector3()];
  const one: Mould = { sign: new Float64Array(many * 3), way: new Float64Array(many * 3), along: new Float64Array(many * 2), near: new Uint8Array(many * 2), side: new Uint8Array(many * 2), flip: new Uint8Array(many * 2) };
  for (let i = 0; i < many; i++) {
    n.fromArray(spot, i * 3); for (let k = 0; k < 3; k++) { const s = Math.sign(n.getComponent(k)); one.sign[i * 3 + k] = s; n.setComponent(k, n.getComponent(k) - s * step); } n.normalize().toArray(one.way, i * 3);
    const [out, ...both] = FACES[Math.floor(i / (many / 6))]; face.set(...out);
    both.forEach(([axis, gone, flip], k) => { t.copy(n).setComponent(gone, 0).normalize(); const j = i * 2 + k; one.along[j] = 1 - t.angleTo(face) / (Math.PI / 4); one.near[j] = Math.sign(t.getComponent(axis)) === 1 ? 1 : 0; one.side[j] = axis; one.flip[j] = flip; });
  }
  box.dispose(); flat.dispose(); moulds.set(segments, one); return one;
}

/**
 * 角の丸い箱。three.js の RoundedBoxGeometry と、まったく同じ形・向き・uv になる。あちらは、1 つ作るたびに、点ごとに角度を測り直すので、
 * 何百個も組み立てる場面では、それだけで画面が何百ミリ秒も止まる
 */
export function roundBox(wide: number, high: number, deep: number, segments = 2, round = 0.1) {
  const { sign, way, along, near, side, flip } = mould(segments), many = way.length, size = [wide, high, deep], r = Math.min(wide / 2, high / 2, deep / 2, round), half = size.map(one => one / 2 - r), [spot, out, uv] = [new Float32Array(many), new Float32Array(many), new Float32Array(many / 3 * 2)];
  for (let i = 0; i < many; i++) { spot[i] = half[i % 3] * sign[i] + way[i] * r; out[i] = way[i]; }
  const arc = 2 * Math.PI * r / 4, flats = size.map(one => Math.max(one - 2 * r, 0)), ratio = flats.map(one => 0.5 * arc / (arc + one)), middle = flats.map(one => one / (arc + one));
  for (let j = 0; j < uv.length; j++) { const k = side[j], v = near[j] ? along[j] * ratio[k] : middle[k] + ratio[k] + ratio[k] * (1 - along[j]); uv[j] = flip[j] ? 1 - v : v; }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(spot, 3)); one.setAttribute('normal', new BufferAttribute(out, 3)); one.setAttribute('uv', new BufferAttribute(uv, 2)); return one;
}
