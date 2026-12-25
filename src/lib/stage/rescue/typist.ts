import { BoxGeometry, BufferAttribute, Mesh, MeshStandardMaterial, MathUtils, Vector4, type BufferGeometry, type Object3D, type Vector3 } from 'three';
import { keepDrawing, mail } from '../egg';
import { isMesh, solid } from '../load';
import type { Stage } from '../room';
import { COLUMNS, ROWS, seatOf } from './keyboard';

/** 1 文字ごとに、紙がずれる幅（m） */
const STEP = 0.0015;
/** キーが沈む深さ（m） */
const DEEP = 0.0072;
/** 打っている間の、カメラの寄り先。手前の段まで、キーが見えるように、上からのぞきこむ */
const OVER = { at: [0, 0.60, 0.88], to: [0, 0.252, 0.02] };
const desk = { lean: 0, slide: 0 };

/** 打っている間は、機械の上へ身を乗り出す（world.ts の steer） */
export function leanIn(eye: Vector3, aim: Vector3) {
  eye.set(MathUtils.lerp(eye.x, OVER.at[0], desk.lean), MathUtils.lerp(eye.y, OVER.at[1], desk.lean), MathUtils.lerp(eye.z, OVER.at[2], desk.lean));
  aim.set(MathUtils.lerp(aim.x, OVER.to[0], desk.lean), MathUtils.lerp(aim.y, OVER.to[1], desk.lean), MathUtils.lerp(aim.z, OVER.to[2], desk.lean));
}
/** いま、紙が左右にどれだけずれているか（m） */
export const slid = () => desk.slide;

/** 紙と一緒に左右へ動く部品（ローラー・目盛り・紙おさえ・てこ）の頂点に、1 を付ける。1 つにまとめた形を、ひとつながりの部品に分け直し、置いてある場所で見分ける */
function carriage(shape: BufferGeometry) {
  const at = shape.getAttribute('position'), order = shape.index!, parent: number[] = [], seat = new Int32Array(at.count).fill(-1), seen = new Map<number, number>();
  const root = (i: number): number => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i; };
  for (let i = 0; i < at.count; i++) {
    if (at.getY(i) < 0.1525) continue;
    // 継ぎ目で分かれた、同じ場所の頂点は、1 つとみなす
    const key = (Math.round((at.getX(i) + 0.3) * 5e4) * 32768 + Math.round(at.getY(i) * 5e4)) * 65536 + Math.round((at.getZ(i) + 0.3) * 5e4);
    let one = seen.get(key);
    if (one === undefined) { one = parent.length; parent.push(one); seen.set(key, one); }
    seat[i] = one;
  }
  for (let i = 0; i < order.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => seat[order.getX(i + k)]);
    if (a >= 0 && b >= 0) parent[root(a)] = root(b);
    if (b >= 0 && c >= 0) parent[root(b)] = root(c);
  }
  const boxes = new Map<number, number[]>();
  for (let i = 0; i < at.count; i++) {
    if (seat[i] < 0) continue;
    const id = root(seat[i]), box = boxes.get(id) ?? [9, -9, 9, -9, 9, -9];
    [at.getX(i), at.getY(i), at.getZ(i)].forEach((v, k) => { box[k * 2] = Math.min(box[k * 2], v); box[k * 2 + 1] = Math.max(box[k * 2 + 1], v); });
    boxes.set(id, box);
  }
  /** リボンの巻き・リボン・活字の案内・横の板は、機械のほうに残る */
  const stays = ([x0, x1, , top, z0, z1]: number[]) => {
    const [x, z] = [Math.abs(x0 + x1) / 2, (z0 + z1) / 2];
    return top < 0.1555 || (Math.hypot(x - 0.108, z - 0.042) < 0.012 && x1 - x0 < 0.07) || (z > 0.054 && z < 0.071 && top > 0.1695 && top < 0.197 && x1 - x0 < 0.1);
  };
  const moves = new Map([...boxes].map(([id, box]) => [id, stays(box) ? 0 : 1]));
  shape.setAttribute('cart', new BufferAttribute(Float32Array.from(seat, one => (one < 0 ? 0 : moves.get(root(one))!)), 1));
}

/** 動くタイプライター。打ったキーが沈み、活字の腕がはね上がり、1 文字ごとに紙が左へずれる。何が打たれたかは、画面のほう（components/worlds/rescue/Typewriter.tsx）が送ってくる */
export function typist({ scene, each }: Stage, machine: Object3D, paper: Mesh) {
  const press = Array.from({ length: 4 }, () => new Vector4(0, -1, 0, 0)), since = [9, 9, 9, 9], slide = { value: 0 }, bar = { value: 0 };
  machine.traverse(one => {
    if (!isMesh(one)) return;
    const skin = one.material, shape = solid(one), [before, key] = [skin.onBeforeCompile, skin.customProgramCacheKey()];
    carriage(shape);
    skin.onBeforeCompile = (shader, renderer) => {
      before.call(skin, shader, renderer);
      Object.assign(shader.uniforms, { press: { value: press }, slide, bar });
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 press[4]; uniform float slide, bar; attribute float cart;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
  for (int i = 0; i < 4; i++) {
    vec3 off = abs(position - press[i].xyz + vec3(0.0, 0.004, 0.0));
    if (max(off.x, off.z) < 0.0096 && off.y < 0.012) transformed.y -= press[i].w;
  }
  if (position.z > 0.2095 && abs(position.x) < 0.074 && abs(position.y - 0.0375) < 0.0045) transformed.y -= bar;
  transformed.x += slide * cart;`);
    };
    skin.customProgramCacheKey = () => `${key} typist`;
    const body = new Mesh(shape, skin);
    [body.castShadow, body.receiveShadow] = [one.castShadow, one.receiveShadow];
    scene.add(body);
  });
  // はね上がって、紙を打つ腕。打つ一瞬だけ見える
  const arm = new Mesh(new BoxGeometry(0.0020, 0.082, 0.0040).translate(0, 0.041, 0), new MeshStandardMaterial({ color: '#b9b2a2', metalness: 1, roughness: 0.38 }));
  arm.position.set(0, 0.112, 0.0735);
  scene.add(arm);

  let [next, struck, idle, spare, last] = [0, 9, 99, 9, 0];
  let goal = 0;
  const hit = (mark: string) => {
    if (mark === ' ') { spare = 0; return; }
    const row = ROWS.findIndex(keys => keys.includes(mark.toUpperCase()));
    // 機械にない文字は、近くのキーで打つ
    const [x, y, z] = row < 0 ? seatOf(1 + mark.charCodeAt(0) % 2, mark.charCodeAt(0) % 10) : seatOf(row, ROWS[row].indexOf(mark.toUpperCase()));
    next = (next + 1) % press.length;
    press[next].set(x, y, z, 0);
    since[next] = 0;
    struck = 0;
  };
  each((now, seconds) => {
    if (now.clock - last > 0.5) [idle, desk.lean] = [99, 0];
    last = now.clock;
    // 「文字＋何文字目か」。行を送ったときは、文字の代わりに改行が来る
    for (const word of mail('type')) {
      idle = 0;
      if (word[0] !== '\n' && word[0] !== '\b') hit(word[0]);
      goal = (COLUMNS / 2 - Number(word.slice(1))) * STEP;
    }
    for (const word of mail('ghost')) hit(word[0]);
    idle += seconds;
    if (idle > 14) goal = 0;
    since.forEach((t, i) => {
      since[i] = t + seconds;
      press[i].w = DEEP * (MathUtils.smoothstep(since[i], 0, 0.03) - MathUtils.smoothstep(since[i], 0.07, 0.19));
    });
    spare += seconds;
    bar.value = 0.6 * DEEP * (MathUtils.smoothstep(spare, 0, 0.03) - MathUtils.smoothstep(spare, 0.07, 0.19));
    struck += seconds;
    // 手前に寝た所から起き上がって、紙に当たり、戻る
    const swing = 1.25 * (1 - MathUtils.smoothstep(struck, 0, 0.045) + MathUtils.smoothstep(struck, 0.06, 0.15));
    arm.visible = struck < 0.14 && swing < 0.95;
    arm.rotation.x = 0.145 * -1 + swing;
    desk.slide += (goal - desk.slide) * (1 - Math.exp(-seconds * (Math.abs(goal - desk.slide) > STEP * 3 ? 9 : 34)));
    slide.value = paper.position.x = desk.slide;
    desk.lean += ((idle < 14 ? 1 : 0) - desk.lean) * (1 - Math.exp(-seconds * 2.4));
    if (idle < 16 || struck < 0.4) keepDrawing();
  });
}
