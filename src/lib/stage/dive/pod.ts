import { BackSide, BoxGeometry, CircleGeometry, CylinderGeometry, type CanvasTexture, Group, LatheGeometry, Matrix4, Mesh, PlaneGeometry, type Texture, Vector2 } from 'three';
import { part, weld } from '../forge';
import { clamp, ramp } from '../maths';
import { ink, look } from './ink';
import { chip, hoop } from './parts';

/** 降下ポッドの寸法：半径・舱板の蝶番の高さ・舱板の長さ・先端 */
export const POD = { r: 0.96, hinge: -0.92, petal: 2.24, foot: -2.2 };
/** 開いたときに立ち上がる大きな画面：幅と高さ（絵と同じ 16:9）と、真ん中の高さ */
export const SCREEN = { w: 7.75, h: 4.36, y: 2.20, z: 0.98 };
const FOLDS = 6;

const flat = look({ flat: true });
/** 舱板 1 枚。3 つの平らな面でできている。原点は、下の蝶番 */
function petal(badge: CanvasTexture | null) {
  const { r, petal: high } = POD, one = new Group(), at = (i: number, out = 0) => [Math.sin(i * Math.PI / 6) * (r + out), Math.cos(i * Math.PI / 6) * (r + out) - r] as const, parts = [];
  for (const i of [-1, 0, 1]) { const [x, z] = at(i, -0.05); parts.push(part(chip(i ? 0.445 : 0.50, high - 0.04, 0.09, i ? 0.07 : 0.03), ink('shell', i ? -0.05 : 0), { at: [x + (i ? i * -0.012 : 0), high / 2, z], turn: [0, i * Math.PI / 6, 0] })); }
  parts.push(part(chip(0.42, 0.10, 0.04, 0.03), ink('steel'), { at: [0, high - 0.13, 0.01] }), part(chip(0.42, 0.10, 0.04, 0.03), ink('steel'), { at: [0, 0.13, 0.01] }));
  // 翼のような、ななめの速度線
  for (const [i, long] of [0.40, 0.29, 0.18].entries()) parts.push(part(chip(long, 0.055, 0.03, 0.02), ink('mark'), { at: [0.20 - long / 2, 0.32 + i * 0.095, 0.012] }));
  for (const s of [-1, 1]) { const [x, z] = at(s, 0.0); parts.push(part(chip(0.10, 1.2, 0.05, 0.03), ink('steel', -0.1), { at: [x, 1.18, z], turn: [0, s * Math.PI / 6, 0] })); }
  one.add(new Mesh(weld(parts), flat));
  if (badge) { const mark = new Mesh(part(new PlaneGeometry(0.42, 0.42), ink('fur'), { at: [0, 1.36, 0.02] }), look({ uniforms: { badge: { value: badge } }, head: 'uniform sampler2D badge;', paint: 'if (texture2D(badge, vUv).a < 0.5) discard; k = 0.8;' })); one.add(mark); }
  return one;
}

/** ポッドの、どれにも同じ形。1 度だけ作って、着陸地点の数だけ使い回す */
export function foundry(badge: CanvasTexture) {
  const { hinge } = POD, high = 1.30;
  const heat = { value: 0 };
  const nose = new LatheGeometry([[0, -2.2], [0.10, -2.17], [0.40, -1.88], [0.44, -1.86], [0.72, -1.46], [0.77, -1.44], [0.93, -1.22], [1.03, -1.20], [1.03, -1.02], [0.96, hinge], [0, hinge]].map(([x, y]) => new Vector2(x, y)), 12);
  const hot = look({ flat: true, uniforms: { heat }, head: 'uniform float heat;', paint: 'float h = heat * (1.05 + 0.10 * sin(vRest.x * 9.0 + time * 17.0) + 0.07 * sin(vRest.z * 13.0 - time * 23.0)) - (vRest.y + 2.2) * 0.62; if (h > 0.0) c = h > 0.72 ? vec3(1.0, 0.98, 0.86) : h > 0.44 ? vec3(1.0, 0.85, 0.16) : h > 0.20 ? vec3(1.0, 0.56, 0.08) : vec3(0.86, 0.26, 0.04);' });
  const core = [part(new CylinderGeometry(0.62, 0.62, high - hinge, 12), ink('steel', -0.25), { at: [0, (high + hinge) / 2, 0] }), part(new CylinderGeometry(0.90, 0.90, 0.08, 12), ink('steel'), { at: [0, hinge + 0.02, 0] })];
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.26; core.push(part(new BoxGeometry(0.16, 2.0, 0.10), ink(i % 2 ? 'steel' : 'mark'), { at: [Math.sin(a) * 0.63, 0.2, Math.cos(a) * 0.63], turn: [0, a, 0] })); }
  // 上のふた：輪・ひれ・灯り
  const lid = [part(new CylinderGeometry(0.70, 0.97, 0.34, 12), ink('shell'), { at: [0, high + 0.20, 0] }), part(new CylinderGeometry(0.97, 0.97, 0.09, 12), ink('steel'), { at: [0, high + 0.01, 0] }), part(new CylinderGeometry(0.52, 0.66, 0.16, 12), ink('steel'), { at: [0, high + 0.44, 0] }), part(new CylinderGeometry(0.20, 0.24, 0.16, 8), ink('mark'), { at: [0, high + 0.58, 0] })];
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; lid.push(part(chip(0.40, 0.86, 0.09, 0.12), ink('shell', 0.05), { at: [Math.sin(a) * 0.92, high + 0.52, Math.cos(a) * 0.92], turn: [0, a - Math.PI / 2, 0] }), part(chip(0.41, 0.13, 0.10, 0.03), ink('mark'), { at: [Math.sin(a) * 0.92, high + 0.74, Math.cos(a) * 0.92], turn: [0, a - Math.PI / 2, 0] })); }
  const drill = [];
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; drill.push(part(chip(0.13, 0.62, 0.07, 0.04), ink('shell', 0.1), { at: [Math.sin(a) * 0.80, -1.52, Math.cos(a) * 0.80], turn: [0.62, a, 0.34] })); }
  const shapes = { nose: part(nose, ink('steel')), drill: weld(drill), core: weld(core), lid: weld(lid) }, plates = [petal(null), petal(badge)];
  const glass = weld([part(hoop(0.52, 0.41, 0.12), ink('mark'), { at: [0, 0, 0.05] }), part(hoop(0.57, 0.50, 0.06), ink('steel'), { at: [0, 0, 0.03] })]), pane = part(new CircleGeometry(0.44, 12), ink('shell', -1), { at: [0, 0, 0.012] });
  const flame = new CylinderGeometry(1.42, 0.55, 5.2, 36, 24, true).translate(0, 0.35, 0);
  return { heat, shapes, hot, plates, glass, pane, flame };
}
type Foundry = ReturnType<typeof foundry>;

/** 折りたたまれた画面。6 枚の細い板が、びょうぶのように開いて、1 枚の絵になる */
function folding(pic: { value: Texture | null }, ready: { value: number }) {
  const w = SCREEN.w / FOLDS, all = new Group(), screen = look({ uniforms: { pic, ready }, head: 'uniform sampler2D pic; uniform float ready;', paint: 'vec3 shot = mix(bg * 0.2, texture2D(pic, vUv).rgb, ready); c = shot * clamp(0.42 + 0.60 * abs(n.z), 0.0, 1.0);' }), strips: Group[] = [];
  for (let i = 0; i < FOLDS; i++) {
    const face = new PlaneGeometry(w, SCREEN.h), uv = face.getAttribute('uv'), one = new Group(); for (let v = 0; v < uv.count; v++) uv.setX(v, (uv.getX(v) + i) / FOLDS);
    const back = weld([part(new BoxGeometry(w + 0.004, SCREEN.h + 0.30, 0.07), ink('shell'), { at: [0, 0, -0.045] }), ...(i === 0 || i === FOLDS - 1 ? [part(new BoxGeometry(0.15, SCREEN.h + 0.30, 0.08), ink('shell'), { at: [(i ? 1 : -1) * (w / 2 + 0.072), 0, -0.045] })] : [])]);
    one.add(new Mesh(part(face, ink('fur')), screen), new Mesh(back, flat)); strips.push(one); all.add(one);
  }
  return {
    all,
    /** open：0 はたたんだまま、1 は平ら */
    fold(open: number) {
      const a = (1 - open) * 1.52, wide = w * Math.cos(a);
      strips.forEach((one, i) => { one.position.x = (i - (FOLDS - 1) / 2) * wide; one.rotation.y = (i % 2 ? 1 : -1) * a; });
    },
  };
}

export interface Drop { all: Group; body: Group; port: Group; hole: { value: Matrix4 }; pic: { value: Texture | null }; ready: { value: number }; screen: Group; pose(open: number, board?: boolean): void }
/** 降下ポッド 1 機。原点は真ん中、先端が下。open 0〜1 で、舱板が倒れ、柱がのび、画面が開く（board が false なら、舱板だけ） */
export function pod({ shapes, hot, plates, glass, pane }: Foundry, front: boolean): Drop {
  const all = new Group(), body = new Group(), port = new Group(), leaves: Group[] = [], pic: Drop['pic'] = { value: null }, ready = { value: 0 }, board = folding(pic, ready), mast = new Group();
  const pole = new Mesh(weld([part(new CylinderGeometry(0.16, 0.20, 2.0, 8), ink('steel'), { at: [0, -1.0, 0] }), part(new CylinderGeometry(0.30, 0.30, 0.12, 8), ink('mark'), { at: [0, -0.1, 0] })]), flat), lid = new Mesh(shapes.lid, flat);
  body.add(new Mesh(shapes.nose, hot), new Mesh(shapes.drill, flat), new Mesh(shapes.core, flat), lid, pole);
  for (let i = 0; i < 4; i++) {
    const hold = new Group(), leaf = new Group(), a = i * Math.PI / 2; hold.rotation.y = a; hold.position.set(Math.sin(a) * POD.r, POD.hinge, Math.cos(a) * POD.r); leaf.add(plates[i ? 1 : 0].clone()); hold.add(leaf); leaves.push(leaf); body.add(hold);
    if (!i) { port.position.set(0, 1.36, 0.0); port.add(new Mesh(glass, flat), new Mesh(pane, flat)); leaf.add(port); }
  }
  port.visible = front; mast.add(board.all); body.add(mast); all.add(body);
  return {
    all, body, port, pic, ready, screen: board.all, hole: { value: new Matrix4() },
    pose(open, show = true) {
      const fall = ramp(0, 0.34, open), up = ramp(0.18, 0.58, open), wide = ramp(0.46, 1, open), kick = Math.sin(clamp((open - 0.30) / 0.18) * Math.PI) * 0.06;
      leaves.forEach((leaf, i) => { leaf.rotation.x = 1.86 * fall * fall - kick * (i % 2 ? 1 : 0.6); });
      // ふたは、画面に押し上げられて、画面のうしろへ隠れる
      const push = show ? up : 0; lid.position.set(0, push * 1.5, -1.1 * push); lid.rotation.x = -0.7 * push; lid.scale.setScalar(1 - 0.35 * push);
      mast.visible = show && open > 0.12; mast.position.set(0, 0.35 + (SCREEN.y - 0.35) * up, SCREEN.z * up); board.all.scale.set(0.34 + 0.66 * wide, 0.36 + 0.64 * wide, 1); board.fold(wide);
      pole.visible = mast.visible; pole.position.y = 0.35 + (SCREEN.y - 1.6) * up; pole.scale.y = 0.5 + up;
    },
  };
}

/** 大気に突っこむときの炎。先の下から広がって、上へ流れる。向こう側の半分だけを描くので、ポッドは隠れない */
export function fire({ flame, heat }: Foundry) {
  const skin = look({ uniforms: { heat }, head: 'uniform float heat;', move: 'float up = uv.y; p.x += 0.10 * sin(time * 9.0 + up * 7.0) * up; p.xz *= 0.45 + 0.75 * heat;',
    paint: 'float a = vUv.x * 36.0, lick = abs(fract(a * 0.5 + 0.35 * sin(vUv.y * 9.0 - time * 14.0)) * 2.0 - 1.0), top = heat * (0.46 + 0.36 * lick + 0.09 * sin(floor(a * 0.5) * 4.1 + time * 11.0)), h = 1.0 - vUv.y / max(top, 0.001); if (h < 0.0) discard; c = h > 0.60 ? vec3(1.0, 0.98, 0.86) : h > 0.26 ? vec3(1.0, 0.85, 0.16) : h > 0.10 ? vec3(1.0, 0.56, 0.08) : vec3(0.86, 0.26, 0.04);' });
  skin.side = BackSide;
  const one = new Mesh(part(flame, ink('mark')), skin); one.frustumCulled = false;
  return one;
}
