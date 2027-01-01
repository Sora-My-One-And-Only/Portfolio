import { Color, Group, MathUtils, Mesh, PlaneGeometry, ShaderMaterial, Vector3, type MeshStandardMaterial, type Vector3Tuple } from 'three';
import hen from '../../../assets/models/rescue/hen.pack?url';
import { soundFX } from '../../sound';
import { built } from '../clad';
import { calm, isPointed, keepDrawing, poked } from '../egg';
import { seeded } from '../leaves';
import { isMesh } from '../load';
import type { Stage } from '../room';
import { clutch } from './clutch';

/** 動く部分の付け根（m）と、つながっている先。名前は、質感の名前の前半（scripts/scenes/make_hen.py） */
const JOINTS = {
  body: [[0, 0.16, 0], null], head: [[0, 0.25, 0.085], 'body'], wingl: [[0.072, 0.255, 0.04], 'body'], wingr: [[-0.072, 0.255, 0.04], 'body'],
  legl: [[0.047, 0.135, -0.004], null], legr: [[-0.047, 0.135, -0.004], null],
} as const satisfies Record<string, [Vector3Tuple, string | null]>;
type Part = keyof typeof JOINTS;
const PLUME = new Color(0.36, 0.205, 0.115);

/** 部分ごとに回せる、めんどりの人形 */
export async function loadHen() {
  const source = await built(hen);
  const root = new Group(), joints = {} as Record<Part, Group>, frames = {} as Record<Part, Group>;
  for (const name of Object.keys(JOINTS) as Part[]) {
    const [[x, y, z], onto] = JOINTS[name];
    joints[name] = new Group();
    joints[name].position.set(x, y, z);
    // 付け根のまわりに回しても、中の形の座標は、もとのまま
    frames[name] = new Group();
    frames[name].position.set(-x, -y, -z);
    joints[name].add(frames[name]);
    (onto ? frames[onto] : root).add(joints[name]);
  }
  const parts: Mesh[] = [];
  source.traverse(one => { if (isMesh(one)) parts.push(one); });
  source.updateMatrixWorld(true);
  root.updateMatrixWorld(true);
  for (const one of parts) {
    const { name, color } = one.material as MeshStandardMaterial;
    // 白い羽根のままでは、懐中電灯で真っ白に飛ぶので、赤茶の羽根にする
    if (name.endsWith('plume')) color.multiply(PLUME);
    one.castShadow = false;
    frames[name.split('-')[0] as Part].attach(one);
  }
  return { root, joints };
}

/** 足もとの影。たき火から遠いほうへ、長くのびる（たき火の影は、はじめに 1 回だけ描いてあり、動く物の影は落ちないため） */
function shade() {
  const mark = new Mesh(new PlaneGeometry(0.62, 0.92).rotateX(-Math.PI / 2).translate(0, 0, 0.26), new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { power: { value: 1 } },
    vertexShader: 'varying vec2 q; void main() { q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float power; varying vec2 q; void main() { vec2 p = vec2(q.x * (1.5 + 0.5 * q.y), q.y < 0.56 ? (0.56 - q.y) / 1.56 : (q.y - 0.56) / 0.40); float d = length(p); gl_FragColor = vec4(0.0, 0.0, 0.0, 0.78 * power * (1.0 - smoothstep(0.0, 1.0, d))); }',
  }));
  mark.renderOrder = 1;
  return { mark, power: (mark.material as ShaderMaterial).uniforms.power };
}

/** いる所。横長の画面では、たき火の手前を行き来する。縦長の画面では、品書きに隠れない、右の端 */
const SPOTS: Record<'wide' | 'tall', Vector3Tuple[]> = { wide: [[-7.42, 0, 6.10], [-7.92, 0, 5.40], [-8.15, 0, 4.55]], tall: [[-6.62, 0, 6.62], [-6.30, 0, 6.05]] };
const SIZE = 1.25;
/** 飛びのく長さと高さ */
const LEAP = { seconds: 1.05, high: 0.5 };

type Pose = Record<'pitch' | 'neck' | 'look' | 'tilt' | 'flap' | 'stride' | 'reach', number>;
const REST: Pose = { pitch: 0, neck: 0, look: 0, tilt: 0, flap: 0, stride: 0, reach: 0 };

/** たき火のそばの、めんどり。ふだんは、地面をつついて歩く。押すと、驚いて飛びのき、いた所に、たまごを残す */
export function henhouse({ scene, each, camera }: Stage, { height, fire, pins }: { height: (x: number, z: number) => number; fire: Vector3Tuple; pins: Record<string, Vector3Tuple> }, puppet: Awaited<ReturnType<typeof loadHen>>) {
  const { root, joints } = puppet;
  const { mark, power } = shade(), eggs = clutch(scene, each, pins), random = seeded(29), hit = poked('hen', 'hen', 'cluck', 'pick', 'gold');
  root.scale.setScalar(SIZE);
  scene.add(root, mark);
  const spots = () => SPOTS[camera.aspect < 1.2 ? 'tall' : 'wide'];
  const at = new Vector3(...spots()[0]), from = at.clone(), to = at.clone();
  const pose: Pose = { ...REST }, want: Pose = { ...REST };
  let [turn, face] = [-0.9, -0.9];
  let [mode, passed, long, seat, side, clucks, wide]: ['stand' | 'peck' | 'look' | 'walk' | 'leap', number, number, number, number, number, boolean] = ['stand', 0, 1.2, 0, 1, 6, true];
  const begin = (next: typeof mode, seconds: number) => { [mode, passed, long] = [next, 0, seconds]; };
  const head = (x: number, z: number) => Math.atan2(x - at.x, z - at.z);
  const across = () => MathUtils.clamp(at.clone().project(camera).x, -1, 1) * 0.7;

  each((_, seconds) => {
    // 画面の形が変わったら、その画面での場所へ、そっと移す
    if (wide !== camera.aspect >= 1.2) { wide = !wide; seat = 0; at.set(...spots()[0]); to.copy(at); begin('stand', 1); }
    passed += seconds;
    const p = Math.min(1, passed / long);
    if (hit() && mode !== 'leap') {
      eggs.lay(at.clone().setY(height(at.x, at.z)));
      from.copy(at);
      seat = (seat + 1) % spots().length;
      to.set(...spots()[seat]);
      if (!calm) face = head(to.x, to.z);
      soundFX.playEgg('hen', { pan: across() });
      begin('leap', calm ? 0.01 : LEAP.seconds);
    }
    Object.assign(want, REST);
    let lift = 0;
    if (mode === 'leap') {
      const k = MathUtils.smoothstep(p, 0, 0.92);
      at.lerpVectors(from, to, k);
      lift = LEAP.high * 4 * k * (1 - k);
      Object.assign(want, { pitch: -0.32 * (1 - p), neck: -0.35, flap: p < 0.86 ? 0.62 + 0.62 * Math.sin(passed * 52) : 0, stride: 0.7 * Math.sin(passed * 30) });
      if (p === 1) begin('stand', 1.1);
    } else if (mode === 'peck') {
      // 首を下げたまま、三度つつく
      const down = MathUtils.smoothstep(p, 0.06, 0.24) * (1 - MathUtils.smoothstep(p, 0.80, 0.96));
      Object.assign(want, { pitch: 0.50 * down, neck: down * (1.30 + 0.34 * Math.max(0, Math.sin((p - 0.24) * 34))) });
    } else if (mode === 'look') {
      Object.assign(want, { look: side * (p < 0.45 ? 0.95 : p < 0.85 ? -0.6 : 0), tilt: side * (p < 0.85 ? 0.22 : 0), neck: -0.12 });
    } else if (mode === 'walk') {
      at.lerpVectors(from, to, p);
      const step = passed * 9;
      // 歩くとき、頭だけは、一歩ごとに止まって、ついてくる
      Object.assign(want, { stride: 0.55 * Math.sin(step), reach: 0.030 * Math.sin(step * 2), pitch: 0.05 });
    } else if (p < 0.4 && long > 1) want.flap = 0.16 * Math.abs(Math.sin(passed * 26)) * (1 - p / 0.4);
    if (p === 1 && mode !== 'leap') {
      const dice = random();
      from.copy(at);
      if (mode !== 'stand') begin('stand', 0.35 + random() * 1.1);
      else if (dice < 0.5) begin('peck', 1.7);
      else if (dice < 0.74) { side = -side; begin('look', 1.9); }
      else {
        const [x, , z] = spots()[seat], a = random() * Math.PI * 2, r = (wide ? 0.34 : 0.10) * Math.sqrt(random());
        to.set(x + Math.cos(a) * r, 0, z + Math.sin(a) * r);
        face = head(to.x, to.z);
        begin('walk', Math.max(0.3, at.distanceTo(to) / 0.26));
      }
    }
    // 指すと、つつくのをやめて、こちらを見る
    if (isPointed('hen') && mode !== 'leap' && mode !== 'walk') {
      const gaze = MathUtils.euclideanModulo(head(camera.position.x, camera.position.z) - turn + Math.PI, Math.PI * 2) - Math.PI;
      Object.assign(want, { ...REST, look: MathUtils.clamp(gaze, -1.5, 1.5), neck: -0.22, tilt: 0.16 });
    }
    // 鳥らしく、頭は素早く、体はゆっくり
    for (const key of Object.keys(REST) as (keyof Pose)[]) pose[key] += (want[key] - pose[key]) * (1 - Math.exp(-seconds * (key === 'pitch' || key === 'tilt' ? 11 : key === 'flap' || key === 'stride' ? 60 : 20)));
    turn += (MathUtils.euclideanModulo(face - turn + Math.PI, Math.PI * 2) - Math.PI) * (1 - Math.exp(-seconds * 9));
    const floor = height(at.x, at.z);
    root.position.set(at.x, floor + lift, at.z);
    root.rotation.y = turn;
    joints.body.rotation.x = pose.pitch;
    joints.head.rotation.set(pose.neck, pose.look, pose.tilt, 'YXZ');
    joints.head.position.z = JOINTS.head[0][2] + pose.reach;
    joints.wingl.rotation.z = pose.flap;
    joints.wingr.rotation.z = -pose.flap;
    joints.legl.rotation.x = pose.stride + lift * 1.1;
    joints.legr.rotation.x = -pose.stride + lift * 1.1;
    mark.position.set(at.x, floor + 0.012, at.z);
    mark.rotation.y = Math.atan2(at.x - fire[0], at.z - fire[2]);
    power.value = 1 - lift / LEAP.high * 0.75;
    pins.hen = [at.x, floor + lift + 0.24 * SIZE, at.z];
    if (mode === 'leap') keepDrawing();
    // ときどき、小さく鳴く
    clucks -= seconds;
    if (clucks < 0) { clucks = 9 + random() * 8; if (mode !== 'leap') soundFX.playEgg('cluck', { level: 0.5, pan: across(), vary: 0.08 }); }
  });
}
