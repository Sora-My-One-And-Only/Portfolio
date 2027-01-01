import { Box3, BufferAttribute, BufferGeometry, type Camera, Frustum, Group, type Material, Matrix4, Mesh } from 'three';

/** 1 つの帯の、奥行きの升の数 */
const ROWS = 20;
/** 影の届く所（m）。ここまでの帯だけが、影を読む */
const SHADED = 140;
/** 離れるほど、升を間引く：ここまでは升のまま、ここまでは 2 つを 1 つに、その先は 4 つを 1 つに（m） */
const FINE = 180, MIDDLE = 460;

/**
 * 近くの大地を、奥行きの帯に分けて描く。升は 2 m で、ぜんぶで 46 万の三角形になるが、遠くの三角形は 1 画素より小さく、
 * 弱い GPU では、色を塗るより、三角形を並べるほうに時間がかかる。見えない帯は描かず、離れた帯は、点はそのままで、升だけを粗く編み直す。
 * shape は、横に across 個ずつ並んだ点。close は影の届く帯、away は、その先の帯の材料
 */
export function plots(shape: BufferGeometry, across: number, close: Material, away: Material) {
  const all = new Group(), names = ['position', 'normal', 'color'], many = (shape.getAttribute('position').count / across - 1) / ROWS, woven = new Map<string, BufferAttribute>();
  // 手前の帯から順に描く（奥から描くと、隠れる所まで塗ることになる）。カメラは、いつも奥（z の小さいほう）を向いている
  const list = Array.from({ length: many }, (_, i) => {
    const part = new BufferGeometry(), row = (many - 1 - i) * ROWS, from = row * across * 3, to = (row + ROWS + 1) * across * 3;
    names.forEach(name => part.setAttribute(name, new BufferAttribute((shape.getAttribute(name).array as Float32Array).subarray(from, to), 3)));
    // どちらの材料も、見せる前に組み立ててもらえるよう、はじめから 1 つおきに付けておく
    const mesh = new Mesh(part, i % 2 ? close : away), box = new Box3().setFromBufferAttribute(part.getAttribute('position') as BufferAttribute);
    mesh.frustumCulled = false; all.add(mesh);
    return { mesh, box, step: 1 };
  });
  /** 升の編み方。となりの帯（back は奥、front は手前）のほうが粗いときは、境目の点を、粗いほうに合わせて、すき間を作らない */
  const weave = (step: number, back: number, front: number) => {
    const key = [step, Math.max(step, back), Math.max(step, front)].join();
    if (!woven.has(key)) {
      const index: number[] = [], at = (i: number, j: number) => j * across + i - i % Math.max(step, j === 0 ? back : j === ROWS ? front : 1);
      for (let j = ROWS - step; j >= 0; j -= step) for (let i = 0; i < across - 1; i += step) {
        const [a, b, c, d] = [at(i, j), at(i + step, j), at(i, j + step), at(i + step, j + step)];
        if (a !== b) index.push(a, c, b);
        if (c !== d) index.push(b, c, d);
      }
      woven.set(key, new BufferAttribute(new Uint16Array(index), 1));
    }
    return woven.get(key)!;
  };
  const seen = new Frustum(), m = new Matrix4();
  return {
    all,
    /** カメラが動いたあとに、毎コマ呼ぶ */
    follow(camera: Camera) {
      seen.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      for (const one of list) {
        const off = Math.max(one.box.min.z - camera.position.z, camera.position.z - one.box.max.z);
        one.step = off < FINE ? 1 : off < MIDDLE ? 2 : 4; one.mesh.material = off < SHADED ? close : away; one.mesh.visible = seen.intersectsBox(one.box);
      }
      list.forEach(({ mesh, step }, i) => { if (mesh.visible) mesh.geometry.setIndex(weave(step, list[i + 1]?.step ?? 1, list[i - 1]?.step ?? 1)); });
    },
  };
}
