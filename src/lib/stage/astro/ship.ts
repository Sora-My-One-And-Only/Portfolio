import { AdditiveBlending, Color, ConeGeometry, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, Object3D, Quaternion, Vector3, type BufferGeometry, type Texture } from 'three';
import { earShape } from './bots';
import { face } from './face';
import { plant } from './planet';
import { blob, CHROME, join, lathe, paint, RUBBER } from './shapes';
import { SEAL, SHELL, SILVER, toy } from './studio';

const HUE = '#0a93ff';
/** 胴の、高さごとの半径。下から、まるくふくらんで、先がすぼまる */
const LINE = Array.from({ length: 29 }, (_, i) => { const t = i / 28; return [2.35 * Math.sin(Math.PI * (0.17 + 0.83 * t)) ** 0.62 * (1 - 0.18 * t) + (t === 1 ? 0 : 0.001), 1.3 + t * 6.1] as const; });
/** 胴の丸みの上の、手前の面 */
const hull = (x: number, y: number) => { const t = Math.min(1, Math.max(0, (y - 1.3) / 6.1)) * 28, i = Math.min(27, Math.floor(t)), r = LINE[i][0] + (LINE[i + 1][0] - LINE[i][0]) * (t - i); return Math.sqrt(Math.max(0, r * r - x * x)); };

/** 噴き出す光。根もとほど明るい */
function flame() {
  const shape = new ConeGeometry(1, 1, 28, 6, true).rotateX(Math.PI).translate(0, -0.5, 0), p = shape.attributes.position, tint: number[] = [], [a, b, c] = [new Color('#e8fbff'), new Color('#0a7dff'), new Color()];
  for (let i = 0; i < p.count; i++) { const k = -p.getY(i); c.copy(a).lerp(b, Math.min(1, k * 1.3)).multiplyScalar((1 - k) ** 1.2); tint.push(c.r, c.g, c.b); }
  shape.setAttribute('color', new Float32BufferAttribute(tint, 3));
  return new Mesh(shape as BufferGeometry, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
}

/** お礼の章の主役：兎の耳の付いた、小さな船。はぐれた仲間が 5 体ともそろうと、みんなと一緒に飛び立つ */
export function ship(sheet: Texture) {
  const all = new Group(), body = new Group(), skin = toy(), [spot, q] = [new Vector3(), new Quaternion()];
  const mesh = (shape: BufferGeometry, parent: Object3D = body) => { const one = new Mesh(shape, skin); one.castShadow = one.receiveShadow = true; parent.add(one); return one; };
  plant(0, -3.6, q, spot); body.position.copy(spot); all.add(body);
  mesh(join(
    paint(lathe(LINE, 72), SHELL), paint(lathe([[0.9, 0.5], [1.34, 0.56], [1.4, 0.7], [1.2, 1.3], [1.3, 1.5]], 48), SILVER, CHROME), paint(lathe([[1.28, 1.34], [1.62, 1.42], [1.62, 1.62], [1.4, 1.7]], 48), SEAL, RUBBER),
    // 足を兼ねた、3 枚の羽
    ...[0, 1, 2].map(i => paint(blob(0.2, 1.1, 0.95, 2.8, 30).rotateX(-0.42).translate(0, 1.25, 1.95), HUE).rotateY(i / 3 * Math.PI * 2 + Math.PI / 3)),
    paint(lathe([[2.18, 3.02], [2.36, 3.06], [2.4, 3.16], [2.36, 3.26], [2.2, 3.3]], 72), HUE)));
  const look = face(sheet, 1.45, 0.72, (x, y) => hull(x, y + 4.7)); look.all.position.y = 4.7; body.add(look.all);
  const ears = [1, -1].map(side => { const one = mesh(earShape(side, 48, 24)); one.position.set(side * 0.62, 7.05, 0); one.scale.setScalar(3.4); return one; });
  const fire = flame(); fire.position.y = 0.6; fire.renderOrder = 4; body.add(fire);
  let [pop, up, press, sink, mood, high] = [0, 0, 0, 0, 0, 0];
  return {
    all, heart: new Vector3(0, 4, 0).add(spot),
    knock() { press -= 3; mood = 1.2; },
    /** lift は、飛び立つ度合い（0〜1） */
    tick(dt: number, clock: number, seen: boolean, lift: number, calm: boolean) {
      const want = +seen;
      if (calm) { pop = want; high = 0; } else {
        up += ((want - pop) * 120 - up * 11) * dt; pop = Math.max(0, pop + up * dt); if (!want) { pop *= Math.exp(-dt * 18); up = 0; }
        press += (-sink * 260 - press * 12) * dt; sink += press * dt; high += (lift - high) * Math.min(1, dt * 1.6);
      }
      all.visible = pop > 0.02; if (!all.visible) return;
      mood = Math.max(0, mood - dt); look.look(mood > 0 || lift > 0.3 ? 'glad' : clock % 5.1 < 0.12 ? 'shut' : 'calm');
      body.scale.set(pop * (1 - sink * 0.3), pop * (1 + sink), pop * (1 - sink * 0.3));
      body.position.y = spot.y + high * (1.7 + 0.25 * Math.sin(clock * 1.7)); body.rotation.z = high * 0.05 * Math.sin(clock * 1.1);
      fire.visible = high > 0.02; fire.scale.set(0.95 * high, (2.6 + 0.3 * Math.sin(clock * 31)) * high + 0.01, 0.95 * high);
      ears.forEach((ear, i) => { const side = i ? -1 : 1; ear.rotation.set(Math.sin(clock * 1.2 + i) * 0.04, 0, -side * (0.06 + 0.04 * Math.sin(clock * 0.9 + i * 2) + sink * 1.4 + high * 0.5)); });
    },
  };
}
