import { BoxGeometry, BufferAttribute, type BufferGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, type ShaderMaterial } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** 立方体 1 つ：真ん中の下の点（x・y・z）と、幅・高さ・奥行き、色 */
type Block = [x: number, y: number, z: number, w: number, h: number, d: number, tint?: string];
const WHITE = '#ffffff', BAND = '#45413a';

function build(look: ShaderMaterial, blocks: Block[]) {
  const parts: BufferGeometry[] = blocks.map(([x, y, z, w, h, d, tint = WHITE]) => {
    const one = new BoxGeometry(w, h, d).translate(x, y + h / 2, z), rgb = [1, 3, 5].map(i => parseInt(tint.slice(i, i + 2), 16) / 255);
    one.setAttribute('color', new BufferAttribute(new Float32Array(Array.from({ length: one.attributes.position.count }, () => rgb).flat()), 3));
    return one;
  });
  return new Mesh(mergeGeometries(parts), look);
}
/** 足もとの影。光は左から来るので、右へ伸ばす */
function shadow(long: number, wide: number) {
  const one = new Mesh(new PlaneGeometry(long, wide).rotateX(-Math.PI / 2).translate(long / 2 - 0.3, 0, 0.12), new MeshBasicMaterial({ color: '#6f6a5a', transparent: true, opacity: 0.32, depthWrite: false }));
  one.rotation.y = -0.51;
  one.position.y = 0.012;
  return one;
}

export type Rabbit = ReturnType<typeof rabbit>;
/** 四角い機械のうさぎ。目を布でおおい、片方の耳は、先が欠けている */
export function rabbit(look: ShaderMaterial) {
  const all = new Group(), body = new Group(), head = new Group(), arm = new Group(), flag = new Group(), dark = shadow(2.6, 1.1);
  const trunk = build(look, [[-0.3, 0, 0, 0.42, 0.42, 0.5], [0.3, 0, 0, 0.42, 0.42, 0.5], [0, 0.42, 0, 1.12, 0.98, 0.82], [0, 0.98, 0.43, 0.3, 0.16, 0.08, BAND], [-0.7, 0.52, 0, 0.26, 0.8, 0.3]]);
  const face = build(look, [[0, 0, 0, 1.42, 1.12, 1.16], [0, 0.4, 0, 1.5, 0.34, 1.24, BAND], [0.66, 0.36, -0.66, 0.16, 0.42, 0.2, BAND], [-0.4, 1.12, -0.05, 0.36, 1.3, 0.3], [0.4, 1.12, -0.05, 0.36, 0.72, 0.3], [0.31, 1.84, -0.05, 0.18, 0.26, 0.3], [0.62, 2.0, -0.05, 0.14, 0.14, 0.14], [0.5, 2.36, -0.05, 0.1, 0.1, 0.1]]);
  const limb = build(look, [[0, -0.8, 0, 0.26, 0.8, 0.3]]), pole = build(look, [[0, 0, 0, 0.09, 2.5, 0.09, '#8d8674']]), cloth = build(look, [[0.86, 0, 0, 1.72, 1.16, 0.05, BAND], [0.86, 0.36, 0, 0.44, 0.44, 0.09]]);
  head.position.y = 1.42; head.add(face);
  arm.position.set(0.7, 1.3, 0); arm.add(limb, flag);
  // 旗は、下げた手の先から、下へ向けて持っている。腕を上げると、上に立つ。街が白いので、旗のほうを墨の色にして、升を 1 つだけ白く抜く
  flag.position.y = -0.72; flag.rotation.x = Math.PI; flag.add(pole, cloth); cloth.position.set(0.04, 1.62, 0);
  body.add(trunk, head, arm); all.add(dark, body);
  return {
    all, body,
    /** up は、旗を上げた割合（0〜1）、look は、顔の向き、sway は、旗の揺れ */
    pose(up: number, look_: number, sway: number) {
      arm.rotation.z = up * 2.86; flag.visible = up > 0.04; flag.scale.setScalar(Math.min(1, up * 1.6));
      flag.rotation.z = sway * 0.16 * up; cloth.rotation.y = sway * 0.5;
      head.rotation.y = look_;
    },
  };
}

export type Fish = ReturnType<typeof fish>;
/** 広場に落ちている、知らない魚 */
export function fish(look: ShaderMaterial) {
  const all = new Group();
  all.add(shadow(1.7, 0.6), build(look, [[-0.95, 0, 0, 0.3, 0.2, 0.36, '#a9b4b4'], [-0.45, 0, 0, 0.72, 0.3, 0.62, '#8d9a9c'], [0.15, 0, 0, 0.5, 0.28, 0.5, '#a9b4b4'], [0.5, 0, 0, 0.24, 0.2, 0.28, '#8d9a9c'], [0.78, 0, -0.18, 0.3, 0.14, 0.26, '#a9b4b4'], [0.78, 0, 0.18, 0.3, 0.14, 0.26, '#a9b4b4'], [-0.86, 0.2, 0.05, 0.12, 0.05, 0.12, BAND]]));
  return all;
}
