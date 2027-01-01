import { CylinderGeometry, Group, type Mesh, PlaneGeometry, Vector3 } from 'three';
import { bit, fuse, lathe, solid, taper } from '../parts';
import { clamp } from '../maths';
import { hung, type Hung, onWall } from './frames';
import { mesh, plank, shining } from './kit';
import { FAR } from './plan';
import type { Skins } from './skins';

/** 壁の上の四角（m）：真ん中の横の場所と高さ、幅と高さ */
export interface Rect { x: number; y: number; w: number; h: number }
export interface Shape { wide: number; high: number }
/** 作品の壁：大きな額と、絵を照らす小さな灯り、その下の棚に立てた 5 枚の写真 */
export function shelf(skin: Skins, sizes: Shape[]) {
  const all = new Group(), big = new Group(), ledge = new Group(), small: { all: Group; one: Hung }[] = [], look = new Vector3(), from = new Vector3(); let frame: Hung | null = null, room = { w: 1, h: 1 }, key = '', shown = -1, level = 0;
  const lamp = new Group(), tube = new CylinderGeometry(0.021, 0.021, 0.44, 24, 1, true, Math.PI * 0.62, Math.PI * 1.1).rotateZ(Math.PI / 2); lamp.add(solid(fuse([bit(tube, '#8c6c36', {}, 0.7, 1), ...[-1, 1].map(s => bit(lathe([[0.0005, 0], [0.021, 0], [0.021, 0.004], [0.0005, 0.005]], 20).rotateZ(-s * Math.PI / 2), '#8c6c36', { at: [s * 0.22, 0, 0] }, 0.7, 1)), bit(taper([[0, 0.012, 0], [0, 0.05, -0.03], [0, 0.03, -0.12], [0, -0.05, -0.165]], () => 0.0055, 20, 10), '#8c6c36', {}, 0.7, 1)]), skin.bits), mesh(shining(new CylinderGeometry(0.009, 0.009, 0.40, 12).rotateZ(Math.PI / 2), [1, 0.84, 0.6], 1, 1), skin.lamp, false)); lamp.children[0].layers.disable(1);
  all.add(big, ledge, lamp);
  const clear = (home: Group) => { home.traverse(one => { (one as Mesh).geometry?.dispose(); }); home.clear(); };
  return {
    all, lamp,
    /** 絵を照らす灯りの、場所と、照らす先 */
    beam: () => ({ from, look }), level: () => level,
    /** 額と、小さな写真の場所を合わせる */
    fit(rect: Rect, thumbs: Rect[]) {
      const next = JSON.stringify([rect, thumbs, sizes]); if (next === key || !thumbs.length) return; key = next; clear(big); clear(ledge); small.length = 0; const edge = Math.min(0.075, rect.w * 0.05), [w, h] = [rect.w - edge * 2, rect.h - edge * 2], mat = Math.min(0.034, w * 0.03);
      frame = hung(skin, w, h, { wide: edge, deep: 0.042, kind: 'rich', tint: '#d2ae90', back: 0.012 }); const board = plank(w + 0.01, h + 0.01, 0.006, { at: [0, 0, 0.007] }, '#2f2a1f', 0.001); frame.all.add(mesh(board, skin.card, false)); room = { w: w - mat * 2, h: h - mat * 2 }; onWall(frame.all, 'outer', [rect.x, rect.y, -FAR]); big.add(frame.all); shown = -1;
      lamp.position.set(rect.x, rect.y + rect.h / 2 + 0.075, -FAR + 0.17); from.set(rect.x, rect.y + rect.h / 2 + 0.42, -FAR + 0.78); look.set(rect.x, rect.y - rect.h * 0.10, -FAR);
      const [a, b] = [thumbs[0], thumbs[thumbs.length - 1]], top = a.y - a.h / 2, left = a.x - a.w / 2 - 0.06, right = b.x + b.w / 2 + 0.06, mid = (left + right) / 2; ledge.add(mesh([plank(right - left, 0.022, 0.10, { at: [mid, top - 0.011, -FAR + 0.052] }, '#cfae98', 0.004), plank(right - left - 0.04, 0.035, 0.03, { at: [mid, top - 0.038, -FAR + 0.018] }, '#cfae98', 0.004)], skin.wood));
      thumbs.forEach((t, i) => { const rim = Math.min(0.012, t.w * 0.05), { wide, high } = sizes[i], k = Math.min((t.w - rim * 2) / wide, (t.h - rim * 2) / high), one = hung(skin, wide * k, high * k, { wide: rim, deep: 0.013, kind: 'thin', tint: '#8c6c36', gilt: true, back: 0.004 }), stand = new Group(); one.all.position.y = (high * k) / 2 + rim; stand.add(one.all); stand.position.set(t.x, top, -FAR + 0.066); stand.rotation.x = -0.17; ledge.add(stand); small.push({ all: stand, one }); });
    },
    /** work：見せる作品。絵の入れ替えは、灯りが落ちている間にする（明るさは、いつも、ゆっくり行き来させる） */
    tick(dt: number, work: number, near: number, picture: (i: number) => Parameters<Hung['show']>[0], calm: boolean) {
      if (!frame) return; const want = work === shown ? 1 : 0; level = calm ? 1 : clamp(level + (want ? dt / 0.42 : -dt / 0.20)); const map = picture(work);
      if (work !== shown && (level <= 0.02 || calm)) { shown = work; const { wide, high } = sizes[work], k = Math.min(room.w / wide, room.h / high); frame.picture.geometry.dispose(); frame.picture.geometry = new PlaneGeometry(wide * k, high * k); }
      if (shown >= 0) frame.show(picture(shown)); void map; frame.power(level * level * (3 - 2 * level)); frame.picture.visible = shown >= 0;
      small.forEach(({ all: stand, one }, i) => { const on = i === work ? 1 : i === near ? 0.6 : 0, k = calm ? 1 : 1 - Math.exp(-dt * 9), at = stand.userData; at.on = (at.on ?? 0) + (on - (at.on ?? 0)) * k; one.show(picture(i)); one.power(0.42 + 0.54 * at.on); stand.position.z = -FAR + 0.066 + 0.016 * at.on; stand.rotation.x = -0.17 + 0.07 * at.on; });
    },
    drop() { clear(big); clear(ledge); },
  };
}
