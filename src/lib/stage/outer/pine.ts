import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three';

const [INNER, TIP, UNDER, WOOD] = ['#1d4a44', '#6fae74', '#0f2b30', '#6b4630'].map(hex => new Color(hex));

/** 高さ 1 の針葉樹。1 枝を、厚みのある 1 枚の葉のように彫り、段ごとに垂らして重ねる。小さな星に立つので、枝は太く、数は少ない */
export function pine(random: () => number, levels: number, round: number) {
  const [spots, hues]: number[][] = [[], []], tone = new Color();
  const face = (points: Vector3[], colours: Color[], light = 1) => points.forEach((p, i) => { spots.push(p.x, p.y, p.z); tone.copy(colours[i]).multiplyScalar(light); hues.push(tone.r, tone.g, tone.b); });
  for (let k = 0; k < 6; k++) {
    const [a, b] = [k, k + 1].map(i => i / 6 * Math.PI * 2);
    const at = (t: number, r: number, y: number) => new Vector3(Math.cos(t) * r, y, Math.sin(t) * r);
    const [p, q, s, u] = [at(a, 0.034, -0.05), at(b, 0.034, -0.05), at(a, 0.024, 0.3), at(b, 0.024, 0.3)];
    face([p, s, q], [WOOD, WOOD, WOOD]);
    face([q, s, u], [WOOD, WOOD, WOOD]);
  }
  for (let i = 0; i < levels; i++) {
    const t = i / (levels - 1), foot = 0.20 + 0.66 * t, long = 0.285 * (1 - t) ** 0.8 + 0.055, many = Math.max(5, Math.round(round * (1 - 0.35 * t)));
    for (let k = 0; k < many; k++) {
      const turn = (k + (i % 2) * 0.5 + (random() - 0.5) * 0.35) / many * Math.PI * 2, reach = long * (0.86 + random() * 0.28), drop = reach * (0.52 + random() * 0.16);
      const [out, side] = [new Vector3(Math.cos(turn), 0, Math.sin(turn)), new Vector3(-Math.sin(turn), 0, Math.cos(turn))], wide = Math.PI / many * reach * 0.80;
      const spot = (far: number, across: number, y: number) => out.clone().multiplyScalar(reach * far).addScaledVector(side, wide * across).setY(foot + y);
      // 根もと・ふくらんだ背・左右の角・先
      const [root, back, left, right, tip, belly] = [spot(0, 0, 0.075 + 0.02 * random()), spot(0.52, 0, 0.02 - drop * 0.28), spot(0.60, -1, -drop * 0.62), spot(0.60, 1, -drop * 0.62), spot(1, 0, -drop), spot(0.40, 0, -drop * 0.45)];
      const light = 0.80 + 0.30 * random() + 0.12 * t;
      face([root, back, left], [INNER, INNER, TIP], light);
      face([root, right, back], [INNER, TIP, INNER], light);
      face([back, tip, left], [INNER, TIP, TIP], light);
      face([back, right, tip], [INNER, TIP, TIP], light);
      face([belly, left, tip], [UNDER, UNDER, UNDER]);
      face([belly, tip, right], [UNDER, UNDER, UNDER]);
    }
  }
  // いちばん上の、とがった芯
  for (let k = 0; k < 5; k++) {
    const [a, b] = [k, k + 1].map(i => i / 5 * Math.PI * 2);
    face([new Vector3(Math.cos(a) * 0.04, 0.88, Math.sin(a) * 0.04), new Vector3(0, 1.02, 0), new Vector3(Math.cos(b) * 0.04, 0.88, Math.sin(b) * 0.04)], [INNER, TIP, INNER]);
  }
  const shape = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(spots, 3)).setAttribute('color', new Float32BufferAttribute(hues, 3));
  shape.computeVertexNormals();
  return shape;
}
