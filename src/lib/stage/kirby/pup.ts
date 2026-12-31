import { BufferAttribute, type BufferGeometry, Group, Matrix4, Mesh, type Texture, Vector3 } from 'three';
import { shadowed } from '../doll';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp, ramp } from '../maths';
import { hide, tiny } from './looks';
import { mochi, type Mood } from './mochi';
import type { Shape } from './skin';

/** 小さなもちの、置き方。x・y・z は足もと、flat はつぶれ（負は伸び）、thin は奥行き（0 に近いほど、絵のように平たい） */
export interface Pose { x: number; y: number; z: number; turn?: number; roll?: number; flat?: number; thin?: number; shut?: number; size?: number }
/** 大きなもちに対する、大きさ */
const SIZE = 0.40, FOOT = 0.42;
/** 街のあちこちで眠っている、小さなもち。大きなもちの、丸まった形を 1 度だけ写しとって、みんなで使い回す */
export function pups(env: Texture, ball: Shape, gape: Shape, many: number) {
  const all = new Group(), own = hide(true, env), model = mochi(own, ball, gape, true), still = new Matrix4(), mood: Mood = { open: 0, at: still, thing: ball, on: still, grip: 0, cover: 1, wave: [0, 0, 0], dent: { at: new Vector3(), deep: 0, wide: 1 }, swell: 0, shut: 0, look: [0, 0], rush: new Vector3(), time: 0, dt: 0 };
  model.set(mood); const parts: BufferGeometry[] = [], p = new Vector3(), { left, right, puff } = own.own;
  model.all.children.forEach(one => { if (!(one instanceof Mesh)) return; const shape = (one.geometry as BufferGeometry).clone(), at = shape.getAttribute('position'), was = shape.getAttribute('color') as BufferAttribute | undefined, tone = new Float32Array(at.count * 3); for (let i = 0; i < at.count; i++) { p.fromBufferAttribute(at, i); const near = Math.min(p.distanceTo(left.value), p.distanceTo(right.value)), body = one === model.all.children[0]; tone[i * 3] = body ? ramp(puff.value, puff.value * 0.15, near) : 0; tone[i * 3 + 1] = body ? clamp((was?.getY(i) ?? 0) * 0.9) : 0; } for (const name of Object.keys(shape.attributes)) if (!['position', 'normal', 'uv'].includes(name)) shape.deleteAttribute(name); shape.setAttribute('color', new BufferAttribute(tone, 3)); parts.push(shape); });
  const skin = mergeGeometries(parts)!; parts.forEach(one => one.dispose()); const look = tiny(env, own.own), button = (model.eyes[0].children[0] as Mesh).geometry.clone();
  const line = Array.from({ length: many }, () => {
    const home = new Group(), inner = new Group(), body = shadowed(skin, look), eyes = model.eyes.map(eye => { const one = shadowed(button, own.bead); one.position.copy(eye.position); one.quaternion.copy(eye.quaternion); one.scale.copy(eye.scale); inner.add(one); return { one, tall: eye.scale.y }; });
    inner.position.y = FOOT; inner.add(body); home.add(inner); home.visible = false; all.add(home);
    return { home, inner, /** 出して、置く。null なら、しまう */ set(pose: Pose | null) { home.visible = !!pose; if (!pose) return; const { x, y, z, turn = 0, roll = 0, flat = 0, thin = 1, shut = 0, size = 1 } = pose, k = SIZE * size; home.position.set(x, y, z); home.rotation.set(0, turn, 0); inner.rotation.set(roll, 0, 0); home.scale.set(k * (1 + flat * 0.55), k * (1 - flat), k * (1 + flat * 0.55) * thin); eyes.forEach(({ one, tall }) => { one.scale.y = tall * Math.max(0.10, 1 - shut * 0.9); }); } };
  });
  model.drop();
  return { all, line, /** 頭の高さ（m） */ tall: SIZE * (FOOT + 0.46), drop() { skin.dispose(); button.dispose(); look.dispose(); own.drop(); } };
}
export type Pups = ReturnType<typeof pups>;
