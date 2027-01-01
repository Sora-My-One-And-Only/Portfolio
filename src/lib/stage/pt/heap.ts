import { BufferAttribute, BufferGeometry, ShapeUtils, Vector2, Vector3, type Vector3Tuple } from 'three';

type Two = [number, number];
/** 面を集める箱。どの点にも、場所・向き・絵の場所（m）・光の絵の場所・色を持たせる（look.ts の頂点の側と、名前をそろえる） */
export function heap() {
  const [spot, way, coat, lit, tint, index]: number[][] = [[], [], [], [], [], []]; let many = 0;
  const point = (at: Vector3Tuple, to: Vector3Tuple, uv: Two, glim: Two = [0, 0], color: Vector3Tuple = [1, 1, 1]) => { spot.push(...at); way.push(...to); coat.push(...uv); lit.push(...glim); tint.push(...color); return many++; };
  return {
    point,
    /** 平らな面。line は、面の上の輪郭（u, v。m）。holes は、くりぬく所。put は、面の上の場所を、部屋の中の場所へ直す */
    flat(line: Two[], holes: Two[][], put: (u: number, v: number) => { at: Vector3Tuple; uv: Two; glim: Two }, to: Vector3Tuple, color?: Vector3Tuple) {
      const v2 = (list: Two[]) => list.map(([x, y]) => new Vector2(x, y)), outer = v2(line), cut = holes.map(v2); if (ShapeUtils.isClockWise(outer)) outer.reverse(); cut.forEach(one => { if (!ShapeUtils.isClockWise(one)) one.reverse(); });
      const all = [...outer, ...cut.flat()], ids = all.map(q => { const one = put(q.x, q.y); return point(one.at, to, one.uv, one.glim, color); }), [a, b, c] = [new Vector3(), new Vector3(), new Vector3()], n = new Vector3(...to);
      for (const [i, j, k] of ShapeUtils.triangulateShape(outer, cut)) { [a, b, c].forEach((v, q) => v.fromArray(spot, [ids[i], ids[j], ids[k]][q] * 3)); const front = b.sub(a).cross(c.sub(a)).dot(n) > 0; index.push(ids[i], front ? ids[j] : ids[k], front ? ids[k] : ids[j]); }
    },
    /**
     * 壁に沿って走る飾り縁。path は、床の上の道（x, z）、side は、道の進む向きの、左（1）か右（-1）へ張り出す。line は、断面（壁からの出、高さ）。曲がり角は、斜めに切って合わせる
     */
    run(path: Two[], side: 1 | -1, line: Two[], glim: (x: number, y: number, z: number, step: number) => Two, color?: Vector3Tuple) {
      const way2 = path.slice(1).map(([x, z], i) => { const [a, b] = [x - path[i][0], z - path[i][1]], l = Math.hypot(a, b); return [a / l, b / l]; }), out = way2.map(([x, z]) => [z * side, -x * side]); let far = 0;
      way2.forEach((_, i) => {
        const tip = (k: number, j: number) => { const [a, b] = [out[Math.max(0, k - 1)], out[Math.min(out.length - 1, k)]], n = [a[0] + b[0], a[1] + b[1]], q = 1 + a[0] * b[0] + a[1] * b[1]; return [path[k][0] + (n[0] / q) * line[j][0], line[j][1], path[k][1] + (n[1] / q) * line[j][0]] as Vector3Tuple; };
        const long = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]); let up = 0;
        for (let j = 0; j < line.length - 1; j++) {
          const [dx, dy] = [line[j + 1][0] - line[j][0], line[j + 1][1] - line[j][1]], l = Math.hypot(dx, dy) || 1, to: Vector3Tuple = [(out[i][0] * dy) / l, -dx / l, (out[i][1] * dy) / l], ids = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([k, m], c) => { const at = tip(k, m); return point(at, to, [far + (k - i) * long, up + (c > 1 ? l : 0)], glim(at[0], at[1], at[2], i), color); }); up += l;
          const [a, b, c] = ids.slice(0, 3).map(id => new Vector3().fromArray(spot, id * 3)), front = b.sub(a).cross(c.sub(a)).dot(new Vector3(...to)) > 0; index.push(...(front ? [ids[0], ids[1], ids[2], ids[0], ids[2], ids[3]] : [ids[0], ids[2], ids[1], ids[0], ids[3], ids[2]]));
        }
        far += long;
      });
    },
    shape() { const one = new BufferGeometry(), put = (name: string, list: number[], n: number) => one.setAttribute(name, new BufferAttribute(new Float32Array(list), n)); put('position', spot, 3); put('normal', way, 3); put('uv', coat, 2); put('glim', lit, 2); put('color', tint, 3); one.setIndex(index); return one; },
  };
}
