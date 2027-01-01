import compact from '../../../assets/compact/last/reader.pack?url';
import { Color, DoubleSide, Group, MathUtils, Mesh, Vector3, type MeshStandardMaterial } from 'three';
import reader from '../../../assets/models/last/reader.pack?url';
import { isMesh, model, solid } from '../load';
import { bending, pile, type Bend } from '../pile';

/** 縫いぐるみの、首・耳の付け根・肩・本の背の下の端（m。座っている所が原点、+z がこちら）。数は scripts/scenes/last_reader.py とそろえる */
const [NECK, EAR, ARM, SPOT] = [new Vector3(0, 0.160, 0), new Vector3(0.052, 0.283, -0.006), new Vector3(0.050, 0.140, 0.004), new Vector3(0, 0.070, 0.112)];
/** 1 ページの幅（m）・表紙の開き・本の傾き */
const [WIDE, OPEN, TILT] = [0.0892, MathUtils.degToRad(11), MathUtils.degToRad(37)];
/** 耳のねじれ：垂れているとき・立てたとき（内側を、こちらへ向ける。横を向けたままだと、棒に見える） */
const TWIST = [MathUtils.degToRad(-32), MathUtils.degToRad(-74)];
/** 耳：折れる所の丸み・まっすぐな根もと（m） */
const [ROUND, STIFF] = [0.020, 0.010];
const STEPS = 14;

/** 耳を、根もとで折って垂らす。over は、折れる角度（ラジアン）。まっすぐ上へ伸ばした姿で作ってある */
const droop = (over: { value: number }): Bend => ({
  name: 'droop', uniforms: { over }, code: `uniform float over;
vec3 moved(vec3 p) {
  float far = max(0.0, p.y - ${STIFF}), b = min(far / ${ROUND.toFixed(3)}, over), past = max(0.0, far - ${ROUND.toFixed(3)} * over);
  return vec3(${ROUND.toFixed(3)} * (1.0 - cos(b)) + past * sin(over) + p.x * cos(b), min(p.y, ${STIFF}) + ${ROUND.toFixed(3)} * sin(b) + past * cos(over) - p.x * sin(b), p.z);
}
vec3 leaned(vec3 n, vec3 p) { float b = min(max(0.0, p.y - ${STIFF}) / ${ROUND.toFixed(3)}, over); return vec3(n.x * cos(b) + n.y * sin(b), n.y * cos(b) - n.x * sin(b), n.z); }`,
});

export interface Pose {
  /** 頭：うなずき（正で、うつむく）・左右・かしげ（ラジアン） */
  nod: number;
  turn: number;
  tilt: number;
  /** 左右の耳の折れぐあい（ラジアン。0 でぴんと立つ）と、前後への振れ */
  ears: [number, number];
  swing: number;
  /** ページのめくれぐあい（0〜1）と、めくる手の上がりぐあい（0〜1） */
  page: number;
  reach: number;
  /** 笑いで縮む体（負で縮む）と、本のゆれ */
  puff: number;
  shake: number;
}

/** だじゃれの本を持つ、うさぎの縫いぐるみ。layers は、毛の層の数 */
export async function plush(layers: number, lite: boolean) {
  const parts: Record<string, Mesh<Mesh['geometry'], MeshStandardMaterial>> = {};
  (await model(lite ? compact : reader)).traverse(one => { if (isMesh(one)) parts[one.name] = one; });
  const root = new Group(), torso = new Group(), head = new Group(), book = new Group();
  const cloth = parts.head.material.clone();
  // 点の色は、毛の生えている所の印。色には掛けない
  cloth.vertexColors = false;
  // 日陰に座っていて、青い空の光だけを受けるので、もとの色のままだと、灰色がかって沈む
  const shaded = (skin: MeshStandardMaterial, warm: Color) => { skin.color.multiply(warm); return skin; };
  shaded(cloth, new Color(1.50, 1.30, 0.98));
  const printed = shaded(parts.book.material.clone(), new Color(1.42, 1.26, 1.05));
  /** 部品 1 つ：布の体と、その上の毛 */
  const covered = (name: string, bend: Bend | null = null) => {
    const skin = new Mesh(solid(parts[name]), bending(bend ? cloth.clone() : cloth, bend));
    skin.receiveShadow = true;
    skin.frustumCulled = false;
    // 地の布は、毛のあとに描く。毛で隠れた所は、塗らずに済む
    skin.renderOrder = 1;
    if (!layers) return new Group().add(skin);
    return new Group().add(skin, pile(skin, { layers, long: 0.0085, fine: 0.0011, glow: 'vec3(0.20, 0.17, 0.12)', bend }));
  };
  const inside = (part: Group, at: Vector3) => { part.position.copy(at).negate(); return part; };
  head.position.copy(NECK);
  head.add(inside(covered('head'), NECK));
  const ears = [1, -1].map(side => {
    const [over, half, ear] = [{ value: 2.75 }, new Group(), new Group()];
    half.scale.x = side;
    ear.position.copy(EAR).sub(NECK);
    ear.rotation.set(0, TWIST[0], 0, 'YXZ');
    head.add(half.add(ear.add(covered('ear', droop(over)))));
    return { over, ear };
  });
  const arms = [1, -1].map(side => {
    const [half, arm] = [new Group(), new Group()];
    half.scale.x = side;
    arm.position.copy(ARM);
    torso.add(half.add(arm.add(inside(covered('arm'), ARM))));
    return arm;
  });
  // めくれるページ。1 枚の紙を、背から順に曲げていく
  const paper = printed.clone();
  paper.side = DoubleSide;
  const leaf = new Mesh(solid(parts.leaf), paper), cover = new Mesh(solid(parts.book), printed);
  const spots = leaf.geometry.getAttribute('position'), rest = Array.from({ length: spots.count }, (_, i) => Math.round(spots.getX(i) / WIDE * STEPS));
  for (const one of [leaf, cover]) { one.receiveShadow = true; one.frustumCulled = false; }
  book.position.copy(SPOT);
  torso.add(covered('body'), book.add(cover, leaf));
  root.add(torso, head);

  const [px, pz] = [new Float32Array(STEPS + 1), new Float32Array(STEPS + 1)];
  function turnPage(k: number) {
    leaf.visible = k > 0.01 && k < 0.99;
    if (!leaf.visible) return;
    for (let i = 1; i <= STEPS; i++) {
      // はじめは、手につままれた端が先に進み、あとは、端が遅れてついてくる
      const way = MathUtils.clamp(MathUtils.lerp(Math.PI - OPEN, OPEN, k) - 0.85 * ((i - 0.5) / STEPS - 0.3) * Math.sin(k * Math.PI * 2), OPEN, Math.PI - OPEN);
      px[i] = px[i - 1] + Math.cos(way) * WIDE / STEPS;
      pz[i] = pz[i - 1] - Math.sin(way) * WIDE / STEPS;
    }
    rest.forEach((step, i) => spots.setXYZ(i, px[step], spots.getY(i), pz[step] - 0.004));
    spots.needsUpdate = true;
    leaf.geometry.computeVertexNormals();
  }

  function pose({ nod, turn, tilt, ears: over, swing, page, reach, puff, shake }: Pose) {
    head.rotation.set(nod, turn, tilt, 'YXZ');
    head.position.y = NECK.y * (1 + puff);
    torso.scale.set(1 - puff * 0.5, 1 + puff, 1 - puff * 0.5);
    ears.forEach(({ over: bent, ear }, i) => {
      bent.value = over[i];
      ear.rotation.y = MathUtils.lerp(TWIST[1], TWIST[0], MathUtils.smoothstep(over[i], 1.0, 2.4));
      // 頭がうつむいても、耳は、まっすぐ下へ垂れる
      ear.rotation.x = -nod * 0.7 + swing;
      ear.rotation.z = (i ? 1 : -1) * tilt * 0.6;
    });
    book.rotation.set(TILT + shake, 0, shake * 0.4);
    arms[0].rotation.set(-shake * 0.8, 0, 0);
    arms[1].rotation.set(-shake * 0.8 - 0.62 * reach, -0.62 * MathUtils.smoothstep(reach, 0.4, 1), 0);
    turnPage(page);
  }
  return { root, pose };
}
