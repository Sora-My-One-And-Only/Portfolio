import { Color, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, ShapeGeometry, Shape, Vector3 } from 'three';
import { type Frame, spot } from '../../mario/plan';
import { clamp, mix } from '../maths';
import { hat } from './hat';
import type { Dressed } from './looks';

/** 帽子の置き場所：口の真ん中・向き（前は +z、上は +y）・大きさ */
export interface Seat { at: Vector3; turn: Quaternion; size: number }
export const seat = (): Seat => ({ at: new Vector3(), turn: new Quaternion(), size: 1 });
const Y = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0), spin = new Quaternion(), tip = new Quaternion(), way = new Vector3();

/** 飛んだり、載ったりする、ただ 1 つの帽子 */
export function flyer(looks: Dressed) {
  const one = hat(looks); let [out, speed] = [0, 0];
  return {
    ...one,
    /** 載っている。squash は、押しつぶれぐあい（0 が、ふつう） */
    sit(to: Seat, squash = 0) { one.all.position.copy(to.at); one.all.quaternion.copy(to.turn); one.all.scale.set(to.size * (1 + squash * 0.35), to.size * (1 - squash), to.size * (1 + squash * 0.35)); },
    /** a から b へ、くるくる回りながら飛ぶ。k は 0〜1、lift は、紙からの高さ、turns は、回る数 */
    fly(a: Seat, b: Seat, k: number, lift: number, turns: number) {
      const e = clamp(k), arc = Math.sin(Math.PI * e), far = way.subVectors(b.at, a.at).length(), side = Math.min(1.1, far * 0.10); way.z = 0; const long = Math.max(0.001, way.length());
      one.all.position.lerpVectors(a.at, b.at, e); one.all.position.x += -way.y / long * side * arc; one.all.position.y += way.x / long * side * arc + 0.25 * arc; one.all.position.z += lift * arc;
      one.all.quaternion.copy(a.turn).slerp(b.turn, e).multiply(spin.setFromAxisAngle(Y, turns * Math.PI * 2 * e)).premultiply(tip.setFromAxisAngle(X, 0.75 * arc)); one.all.scale.setScalar(mix(a.size, b.size, e) * (1 + 0.10 * arc));
    },
    /** 耳の出ぐあいを、ばねで動かす。wish は、行き先（0 で引っこむ） */
    spring(wish: number, dt: number, sway: number, lift: number) { const step = Math.min(0.033, dt); speed += ((wish - out) * 260 - speed * 15) * step; out = Math.max(0, out + speed * step); one.ears(out < 0.03 ? 0 : out, sway, lift); },
    /** 動きを減らす設定では、ばねを通さない */ set(wish: number) { [out, speed] = [wish, 0]; one.ears(wish, 0, 0.1); },
  };
}

const MANY = 40, /** 点線の、1 つ分の間（px） */ GAP = 40, LIFE = 0.95;
/** 飛んだ跡：紙の上に、赤い点線が、ぽつぽつと置かれ、古いほうから消えていく。場所は、紙の上の px で覚える */
export function trail() {
  const long = 22, thick = 7, r = thick / 2, line = new Shape(); line.moveTo(-long / 2 + r, -r); line.lineTo(long / 2 - r, -r); line.absarc(long / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false); line.lineTo(-long / 2 + r, r); line.absarc(-long / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5, false);
  const all = new InstancedMesh(new ShapeGeometry(line, 6), new MeshBasicMaterial({ color: new Color('#d3301d') }), MANY), dots: { x: number; y: number; a: number; age: number }[] = [], at = new Matrix4(), turn = new Quaternion(), place = new Vector3(), size = new Vector3(), Z = new Vector3(0, 0, 1); all.frustumCulled = false; all.count = 0; let last: [number, number] | null = null;
  return {
    all, /** 新しく飛び始める */ begin() { last = null; },
    /** 帽子の真下が、紙の上の (x, y) に来た */
    drop(x: number, y: number) { if (!last) { last = [x, y]; return; } const [dx, dy] = [x - last[0], y - last[1]], d = Math.hypot(dx, dy); if (d < GAP) return; const n = Math.min(12, Math.floor(d / GAP)); for (let i = 1; i <= n; i++) dots.push({ x: last[0] + dx * i / n, y: last[1] + dy * i / n, a: Math.atan2(dy, dx), age: 0 }); last = [x, y]; while (dots.length > MANY) dots.shift(); },
    /** cam は、紙の座標から、窓への置き方。w・h は窓の px、unit は 1 あたりの px */
    draw(dt: number, cam: Frame, w: number, h: number, unit: number) {
      for (const dot of dots) dot.age += dt; while (dots.length && dots[0].age > LIFE) dots.shift(); all.count = dots.length; all.visible = dots.length > 0;
      dots.forEach((dot, i) => { const [x, y] = spot(cam, dot.x, dot.y), k = Math.min(1, dot.age * 9) * Math.min(1, (LIFE - dot.age) * 5) * cam.z / unit * clamp(unit / 215, 0.5, 1.3); at.compose(place.set((x - w / 2) / unit, (h / 2 - y) / unit, 0.003), turn.setFromAxisAngle(Z, -(dot.a + cam.a)), size.set(k, k, 1)); all.setMatrixAt(i, at); }); all.instanceMatrix.needsUpdate = true;
    },
    clear() { dots.length = 0; last = null; all.count = 0; },
    free() { all.geometry.dispose(); (all.material as MeshBasicMaterial).dispose(); all.dispose(); },
  };
}
