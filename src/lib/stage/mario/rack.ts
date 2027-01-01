import { BoxGeometry, type BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, Mesh, SRGBColorSpace, type Vector3Tuple } from 'three';
import { SIDES, TIERS } from '../../mario/link';
import { shadowed } from '../doll';
import { bit, fuse, lathe, slab, taper } from '../parts';
import { KIND } from '../weave';
import { eyes } from './eyes';
import { piece, stitch, TAU } from './kit';
import type { Dressed } from './looks';

const BRASS = '#b5792a', RED = '#b01910', CREAM = '#f1e6cf', TEAL = '#0a6078';
/** 絵はがき 1 枚（横長の記事の絵 1920×620 と、白い縁）・段の間・面の、真ん中からの遠さ */
const [CARD, TALL, EDGE] = [1.06, 1.06 * 620 / 1920, 0.026], STEP = TALL + 0.118, OUT = (CARD + 0.10) / 2 / Math.tan(Math.PI / SIDES), LOW = 0.30;
/** 絵はがきの絵を並べた 1 枚：横 2・縦 6 */
const [COLS, ROWS, PW, PH] = [2, 6, 512, 166];
export function album() {
  const paper = document.createElement('canvas'), pen = paper.getContext('2d')!; paper.width = COLS * PW; paper.height = ROWS * PH; pen.fillStyle = '#d9ccb0'; pen.fillRect(0, 0, paper.width, paper.height); const map = new CanvasTexture(paper); map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
  return { map, /** i 番の絵が届いたら、並べる */ put(i: number, art: CanvasImageSource) { pen.imageSmoothingQuality = 'high'; pen.drawImage(art, i % COLS * PW, Math.floor(i / COLS) * PH, PW, PH); map.needsUpdate = true; } };
}
/**
 * くるくる回る、絵はがきの棚。3 面に 4 段ずつ、12 枚が挿してある（記事の数）。面ごとに 120 度ずつ回って、前に来る。
 * 底が y = 0。いちばん上の丸い札が、顔になる
 */
export function rack(looks: Dressed) {
  const all = new Group(), body = new Group(), drum = new Group(), wires: BufferGeometry[] = [], cards: Mesh[] = [], top = LOW + STEP * TIERS + 0.02;
  // 鋳物の台と、柱
  body.add(shadowed(fuse([piece(lathe([[0, 0], [0.44, 0], [0.46, 0.018], [0.44, 0.045], [0.30, 0.075], [0.13, 0.110], [0.075, 0.170], [0.060, 0.235], [0.085, 0.250], [0.085, 0.272], [0, 0.272]], 48), RED, {}, 0.66, 0)]), looks.paint), shadowed(fuse([piece(lathe([[0, 0.25], [0.026, 0.25], [0.026, top + 0.10], [0.055, top + 0.115], [0.055, top + 0.140], [0, top + 0.150]], 20), BRASS, {}, 0.62, KIND.steel), piece(lathe([[0.448, 0.030], [0.462, 0.034], [0.462, 0.050], [0.436, 0.056]], 48), BRASS, {}, 0.62, KIND.steel)]), looks.kit), drum);
  const line = (points: Vector3Tuple[], thick = 0.0105) => wires.push(piece(taper(points, () => thick, Math.max(6, points.length * 5), 8), BRASS, {}, 0.62, KIND.steel)), turn = (x: number, y: number, z: number, side: number): Vector3Tuple => { const a = side / SIDES * TAU, [c, s] = [Math.cos(a), Math.sin(a)]; return [x * c + z * s, y, -x * s + z * c]; };
  for (let k = 0; k < SIDES; k++) {
    for (const x of [-1, 1]) { const w = x * (CARD / 2 + 0.035); line([turn(w, LOW - 0.06, OUT, k), turn(w, (LOW + top) / 2, OUT, k), turn(w, top, OUT, k)], 0.0125); line([turn(w, top, OUT, k), turn(w * 0.6, top + 0.05, OUT * 0.6, k), turn(0, top + 0.10, 0, k)]); line([turn(w, LOW - 0.06, OUT, k), turn(w * 0.5, LOW - 0.09, OUT * 0.5, k), turn(0, LOW - 0.06, 0, k)]); }
    for (let t = 0; t < TIERS; t++) { const y = LOW + t * STEP; for (const [dy, dz] of [[0.0, 0.0], [0.0, 0.055], [0.110, 0.058]]) line([turn(-CARD / 2 - 0.03, y + dy, OUT + dz, k), turn(0, y + dy, OUT + dz, k), turn(CARD / 2 + 0.03, y + dy, OUT + dz, k)], 0.0085); for (const x of [-0.40, 0, 0.40]) line([turn(x * CARD, y, OUT, k), turn(x * CARD, y + 0.004, OUT + 0.054, k), turn(x * CARD, y + 0.110, OUT + 0.058, k)], 0.0075); line([turn(-CARD / 2 - 0.03, y + STEP - 0.03, OUT, k), turn(0, y + STEP - 0.03, OUT, k), turn(CARD / 2 + 0.03, y + STEP - 0.03, OUT, k)], 0.0085); }
    // 絵はがき。上の段が、若い番号。色の赤と緑に、並べた絵の中の場所を書いておく
    for (let t = 0; t < TIERS; t++) {
      const i = k * TIERS + (TIERS - 1 - t), shape = new BoxGeometry(CARD, TALL + EDGE * 2, 0.012, 1, 1, 1).toNonIndexed(), p = shape.getAttribute('position'), n = shape.getAttribute('normal'), tone = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2);
      for (let v = 0; v < p.count; v++) { const face = n.getZ(v) > 0.5; tone.set([p.getX(v) / CARD + 0.5, p.getY(v) / (TALL + EDGE * 2) + 0.5, face ? 1 : 0], v * 3); uv.set([i, face ? 1 : 0], v * 2); }
      shape.setAttribute('color', new Float32BufferAttribute(tone, 3)); shape.setAttribute('uv', new Float32BufferAttribute(uv, 2)); const slot = new Group(), one = new Mesh(shape, looks.card); one.castShadow = one.receiveShadow = true; slot.rotation.y = k / SIDES * TAU; one.position.set(0, LOW + t * STEP + 0.016 + TALL / 2 + EDGE, OUT + 0.026); one.rotation.x = -0.035; slot.add(one); drum.add(slot); cards[i] = one;
    }
  }
  drum.add(shadowed(fuse(wires), looks.kit));
  // 顔になる、丸い札
  const sign = new Group(), look = eyes(looks, 0.098); sign.position.set(0, top + 0.385, 0); sign.add(shadowed(fuse([piece(lathe([[0, -0.045], [0.285, -0.045], [0.300, -0.030], [0.300, 0.030], [0.285, 0.045], [0, 0.045]], 56), TEAL, { turn: [Math.PI / 2, 0, 0] }, 0.66), piece(lathe([[0.236, 0.040], [0.262, 0.040], [0.262, 0.054], [0.236, 0.054]], 56), CREAM, { turn: [Math.PI / 2, 0, 0] }, 0.5)]), looks.paint), shadowed(fuse([piece(lathe([[0.292, -0.05], [0.312, -0.045], [0.312, 0.045], [0.292, 0.05]], 56), BRASS, { turn: [Math.PI / 2, 0, 0] }, 0.62, KIND.steel), piece(slab(0.050, 0.16, 0.05, 0.016), BRASS, { at: [0, -0.315, 0] }, 0.62, KIND.steel)]), looks.kit)); look.all.position.set(0, 0.015, 0.056); look.place(0.112); sign.add(look.all);
  // 口：笑った糸の縫い目
  sign.add(shadowed(fuse(Array.from({ length: 5 }, (_, i) => { const at = (u: number): Vector3Tuple => [u * 0.085, -0.135 + u * u * 0.030, 0.052]; return bit(stitch(at((i - 2.4) / 2.5), at((i - 1.6) / 2.5), 0.0085, 0.004), CREAM, {}, 0.25); })), looks.kit)); body.add(sign); all.add(body);
  return { all, body, drum, sign, look, cards, seat: { at: [0, top + 0.660, 0] as Vector3Tuple, lean: -0.10 }, /** i 番の絵はがきがある面を、前へ向ける角度 */ facing: (i: number) => -Math.floor(i / TIERS) / SIDES * TAU, /** i 番を、棚から k だけ抜き出す */ pull(i: number, k: number) { const one = cards[i], t = TIERS - 1 - i % TIERS; one.position.set(0, LOW + t * STEP + 0.016 + TALL / 2 + EDGE + 0.10 * k, OUT + 0.026 + 0.20 * k); one.rotation.x = -0.035 - 0.10 * k; }, high: top + 0.70 };
}
