import { BufferAttribute, BufferGeometry, Vector3 } from 'three';

/** 帯（耳・首巻き）。骨組みの線と、幅の向きを渡して、毎コマ形を作り直す */
export function strip(rows: number, cols: number) {
  const one = new BufferGeometry(), spot = new Float32Array(rows * cols * 3), uv = new Float32Array(rows * cols * 2), index: number[] = [];
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { uv.set([j / (cols - 1), i / (rows - 1)], (i * cols + j) * 2); if (i < rows - 1 && j < cols - 1) { const a = i * cols + j; index.push(a, a + 1, a + cols, a + 1, a + cols + 1, a + cols); } }
  one.setAttribute('position', new BufferAttribute(spot, 3)); one.setAttribute('uv', new BufferAttribute(uv, 2)); one.setAttribute('color', new BufferAttribute(new Float32Array(rows * cols * 3).fill(1), 3)); one.setIndex(index);
  // 面の向きの入れ物も、はじめから付けておく。あとから付くと、プログラムが別の物になり、はじめて描くときに組み立て直しで止まる
  one.setAttribute('normal', new BufferAttribute(new Float32Array(rows * cols * 3), 3));
  const at = new Vector3(), dir = new Vector3(), side = new Vector3(), high = new Vector3();
  return {
    shape: one,
    bend(root: [number, number, number], long: number, way: (t: number, out: Vector3) => void, across: (t: number, out: Vector3) => void, wide: (t: number) => number, puff: (t: number) => number) {
      at.set(...root);
      for (let i = 0; i < rows; i++) {
        const t = i / (rows - 1);
        way(t, dir); dir.normalize(); across(t, side); side.addScaledVector(dir, -side.dot(dir)).normalize(); high.crossVectors(side, dir);
        const w = wide(t), h = puff(t);
        for (let j = 0; j < cols; j++) { const v = j / (cols - 1) - 0.5, lift = h * (1 - 4 * v * v), o = (i * cols + j) * 3; spot[o] = at.x + side.x * v * w + high.x * lift; spot[o + 1] = at.y + side.y * v * w + high.y * lift; spot[o + 2] = at.z + side.z * v * w + high.z * lift; }
        at.addScaledVector(dir, long / (rows - 1));
      }
      one.getAttribute('position').needsUpdate = true;
      one.computeVertexNormals();
    },
  };
}
