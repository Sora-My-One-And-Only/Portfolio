import { BufferAttribute, BufferGeometry, Vector3 } from 'three';

/**
 * 帯（耳・首巻き）。骨組みの線と、幅の向きを渡して、毎コマ形を作り直す。
 * thick（m）を渡すと、1 枚の面ではなく、表と裏を縁で縫い合わせた、厚みのある布になる（縁は、折り返した分だけ、少しふくらむ）
 */
export function strip(rows: number, cols: number, thick = 0) {
  // 1 段に並べる点の、幅の中の場所（-0.5〜0.5）と、厚みの向きのずれ。厚みがあれば、表を並べたあと、裏を逆の順に並べて、輪にする
  const cut = Array.from({ length: cols }, (_, j): [v: number, out: number] => { const in_ = Math.min(j, cols - 1 - j); return thick ? [0.5 * Math.sin((j / (cols - 1) - 0.5) * Math.PI), thick * (in_ ? (in_ > 1 ? 0.5 : 0.68) : 0.2)] : [j / (cols - 1) - 0.5, 0]; });
  if (thick) cut.push(...cut.map(([v, out]): [number, number] => [v, -out]).reverse());
  const many = cut.length, one = new BufferGeometry(), spot = new Float32Array(rows * many * 3), uv = new Float32Array(rows * many * 2), index: number[] = [];
  for (let i = 0; i < rows; i++) for (let j = 0; j < many; j++) { uv.set([cut[j][0] + 0.5, i / (rows - 1)], (i * many + j) * 2); if (i < rows - 1 && (thick || j < cols - 1)) { const a = i * many + j, b = i * many + (j + 1) % many; index.push(a, b, a + many, b, b + many, a + many); } }
  // 先の口をふさぐ
  if (thick) for (let j = 0, end = (rows - 1) * many; j < cols - 1; j++) index.push(end + j, end + j + 1, end + many - 1 - j, end + j + 1, end + many - 2 - j, end + many - 1 - j);
  one.setAttribute('position', new BufferAttribute(spot, 3)); one.setAttribute('uv', new BufferAttribute(uv, 2)); one.setAttribute('color', new BufferAttribute(new Float32Array(rows * many * 3).fill(1), 3)); one.setIndex(index);
  // 面の向きの入れ物も、はじめから付けておく。あとから付くと、プログラムが別の物になり、はじめて描くときに組み立て直しで止まる
  one.setAttribute('normal', new BufferAttribute(new Float32Array(rows * many * 3), 3));
  const at = new Vector3(), dir = new Vector3(), side = new Vector3(), high = new Vector3();
  return {
    shape: one,
    bend(root: [number, number, number], long: number, way: (t: number, out: Vector3) => void, across: (t: number, out: Vector3) => void, wide: (t: number) => number, puff: (t: number) => number) {
      at.set(...root);
      for (let i = 0; i < rows; i++) {
        const t = i / (rows - 1);
        way(t, dir); dir.normalize(); across(t, side); side.addScaledVector(dir, -side.dot(dir)).normalize(); high.crossVectors(side, dir);
        const w = wide(t), h = puff(t);
        for (let j = 0; j < many; j++) { const [v, out] = cut[j], lift = h * (1 - 4 * v * v) + out, o = (i * many + j) * 3; spot[o] = at.x + side.x * v * w + high.x * lift; spot[o + 1] = at.y + side.y * v * w + high.y * lift; spot[o + 2] = at.z + side.z * v * w + high.z * lift; }
        at.addScaledVector(dir, long / (rows - 1));
      }
      one.getAttribute('position').needsUpdate = true;
      one.computeVertexNormals();
    },
  };
}
