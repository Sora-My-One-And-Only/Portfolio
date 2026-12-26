import { BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, Group, LatheGeometry, Mesh, type ShaderMaterial, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { clay, type Lump } from '../clay';
import { loose, part, weld } from '../forge';
import { mix, ramp } from '../maths';
import { type Air, coat, TONE } from './cel';

const { black: BLACK, grey: GREY, red: RED, deep: DEEP, ember: EMBER, hot: HOT, gold: GOLD, fur: FUR, pink: PINK, ink: INK } = TONE;
const WINE = '#3a1218', TAU = Math.PI * 2;
const line = (points: Vector3Tuple[], r: number, closed = false, many = 40) => new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p)), closed), many, r, 7, closed);
/** 兜帽の表面の、奥行き */
const hoodZ = (x: number, y: number) => 0.206 * Math.sqrt(Math.max(0, 1 - (x / 0.206) ** 2 - ((y - 0.76) / 0.214) ** 2)) - 0.01;
const curve = (stops: [number, number][], y: number) => { for (let i = 1; i < stops.length; i++) if (y <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], ramp(stops[i - 1][0], stops[i][0], y)); return stops[stops.length - 1][1]; };
const CLOAK: [number, number][] = [[0, 0.275], [0.16, 0.232], [0.32, 0.200], [0.46, 0.180], [0.54, 0.115], [0.58, 0.075]], CAPE: [number, number][] = [[0.34, 0.244], [0.44, 0.226], [0.52, 0.180], [0.565, 0.115], [0.59, 0.085]];
/** 外套の表面。turn：前を 0 とした向き、y：足もとからの高さ */
function onCloak(turn: number, y: number, lift = 0): Vector3Tuple { const r = curve(CLOAK, y) + lift + 0.017 * Math.pow(1 - y / 0.6, 1.2) * Math.cos(turn * 8 + 0.8 * Math.sin(turn * 3)); return [r * Math.sin(turn), y, r * Math.cos(turn) * 0.84]; }
function onCape(turn: number, y: number, lift = 0): Vector3Tuple { const r = curve(CAPE, y) + lift + 0.009 * Math.cos(turn * 6 + 1) * ramp(0.56, 0.36, y); return [r * Math.sin(turn), y, r * Math.cos(turn) * 0.86]; }
/** ぐるりと 1 周する布 */
function wrap(at: (turn: number, k: number) => Vector3Tuple, round: number, rows: number, tint: (turn: number, k: number) => string) {
  const spot: number[] = [], paint: number[] = [], index: number[] = [], c = new Color();
  for (let j = 0; j <= rows; j++) for (let i = 0; i < round; i++) { const turn = i / round * TAU; spot.push(...at(turn, j / rows)); c.set(tint(turn > Math.PI ? turn - TAU : turn, j / rows)); paint.push(c.r, c.g, c.b); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < round; i++) { const [a, b] = [j * round + i, j * round + (i + 1) % round]; index.push(a, b, a + round, b, b + round, a + round); }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('color', new BufferAttribute(new Float32Array(paint), 3)); one.setIndex(index); one.computeVertexNormals(); return one;
}

/** 線をつないで力を借りる、兜帽のうさぎ。どの場面でも同じ部品なので、1 度だけ作る。前は +z、足もとが原点、兜帽の先までが約 1 */
export async function closet(rest: () => Promise<void>) {
  const make = (lumps: Lump[], cell = 0.013) => clay(lumps, cell, rest);
  const hood = await make([{ a: [0, 0.76, -0.01], r: 0.210, size: [0.98, 1.02, 0.98], color: BLACK }, { a: [0, 0.880, -0.03], b: [0, 1.015, -0.075], r: 0.110, r2: 0.018, color: BLACK, k: 0.09 }, { a: [0, 0.605, -0.02], r: 0.130, size: [1.10, 0.75, 1], color: BLACK, k: 0.07 }, { a: [0, 0.735, 0.180], r: 0.150, size: [0.94, 1.10, 0.95], color: INK, dent: true, k: 0.012 }], 0.0115);
  // 縁：開いた口を、灰色の太い布がかこむ。うしろに、赤い 2 本の線
  const lip: Vector3Tuple[] = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU, x = 0.142 * Math.cos(a), y = 0.735 + 0.163 * Math.sin(a) + 0.012 * Math.max(0, Math.sin(a)) ** 6; return [x, y, hoodZ(x * 0.97, y) + 0.004]; });
  const seam = (x: number, r: number) => line([0.90, 0.86, 0.80, 0.74, 0.68].map((y, i) => { const w = x + i * 0.004; return [w, y, hoodZ(w, y) + 0.003] as Vector3Tuple; }), r);
  const trim = weld([part(line(lip, 0.0215, true, 84), GREY), part(seam(0.158, 0.0050), RED), part(seam(0.174, 0.0032), RED)]);
  const face = new SphereGeometry(1, 40, 30).scale(0.139, 0.165, 0.150);
  // 耳：前が開いた黒い筒。中に、束ねた赤い線
  const form = (k: number) => 0.032 + 0.026 * Math.sin(Math.PI * Math.min(1, k * 1.12)) ** 1.2 + 0.006 * k, lathe = (scale: number, from: number, long: number, many: number) => new LatheGeometry(Array.from({ length: 23 }, (_, i) => new Vector2(form(i / 22) * scale, i / 22 * 0.40)), many, from, long), open = 0.66;
  const lipAt = (s: number) => line(Array.from({ length: 12 }, (_, i) => { const k = i / 11, r = form(k) * 1.01; return [r * Math.sin(s * open), k * 0.40, r * Math.cos(open)] as Vector3Tuple; }), 0.0052);
  const shell = weld([part(lathe(1, open, TAU - open * 2, 30), BLACK), part(lipAt(1), GREY), part(lipAt(-1), GREY), part(new CylinderGeometry(0.0475, 0.0445, 0.040, 24), BLACK, { at: [0, 0.408, 0] }), part(new TorusGeometry(0.047, 0.0050, 8, 28).rotateX(Math.PI / 2), RED, { at: [0, 0.390, 0] })]);
  const [bright, dark] = [new Color(RED), new Color(DEEP)], core = part(lathe(0.80, 0, TAU, 40), (x, _, z) => (Math.abs(Math.round(Math.atan2(x, z) / 0.157)) % 2 ? dark : bright));
  const dashes = weld([0.13, 0.205, 0.28].map(y => part(new BoxGeometry(0.0105, 0.042, 0.006), HOT, { at: [0, y, form(y / 0.4) * 0.80 + 0.001] })));
  const wires = weld([-2, -1, 0, 1, 2].map(i => part(line([[i * 0.012, 0.41, 0.01 * (i % 2)], [i * 0.017, 0.455, 0.012 * (i % 2)], [i * 0.034 + 0.006, 0.500 + 0.020 * (i % 2 ? 1 : 0), 0.02 * (i % 2)]], 0.0044, false, 10), i % 2 ? EMBER : RED)));
  const bowLoop = (s: number): Vector3Tuple[] => [[0, 0, 0], [s * 0.050, 0.050, 0.014], [s * 0.112, 0.048, 0.004], [s * 0.124, -0.004, -0.008], [s * 0.092, -0.044, 0.004], [s * 0.040, -0.026, 0.014]];
  const bow = weld([...[-1, 1].flatMap(s => [part(line(bowLoop(s), 0.0115, true, 44), RED), part(line([[0, 0, 0], [s * 0.030, -0.050, 0.010], [s * 0.058, -0.110, 0.020]], 0.0085, false, 14), RED)])]), knot = weld([part(new TorusGeometry(0.018, 0.0075, 10, 24), GOLD, { at: [0, 0, 0.012] }), part(new SphereGeometry(0.0125, 14, 10), HOT, { at: [0, 0, 0.016] })]);
  const cloak = wrap((turn, k) => onCloak(turn, 0.58 * k), 128, 26, (turn, k) => (Math.abs(turn) < 0.075 && k < 0.7 ? DEEP : BLACK));
  const cape = wrap((turn, k) => { const tooth = Math.abs(((turn / TAU * 16) % 1) * 2 - 1); return onCape(turn, mix(0.335 + 0.040 * tooth, 0.59, k)); }, 128, 14, (_, k) => (k < 0.02 ? DEEP : '#1d2129'));
  await rest();
  // 光る線：外套のひだに沿って下り、途中に金の留め具
  const [cords, pins]: [BufferGeometry[], BufferGeometry[]] = [[], []];
  [-2.5, -1.45, -0.86, -0.34, 0.42, 0.98, 1.62, 2.6].forEach((turn, i) => {
    const at = [0.40, 0.30, 0.20, 0.10, 0.02].map((y, n) => onCloak(turn + 0.20 * Math.sin(i * 2.1 + n * 1.5), y, 0.006)); cords.push(part(line(at, 0.0036 + 0.0014 * (i % 2), false, 30), i % 3 ? EMBER : RED)); pins.push(part(new SphereGeometry(0.0105, 12, 8), HOT, { at: at[1 + i % 3] }));
  });
  for (const s of [-1, 1]) { const at = [[0.10, 0.545], [0.46, 0.500], [1.0, 0.440], [1.62, 0.410], [2.4, 0.440], [2.9, 0.500]].map(([turn, y]) => onCape(turn * s, y, 0.006)); cords.push(part(line(at, 0.0046, false, 44), EMBER)); pins.push(...[2, 4].map(n => part(new SphereGeometry(0.0115, 12, 8), HOT, { at: at[n] }))); }
  const ports = weld([[-0.055, 0.47], [0.055, 0.47], [0, 0.40]].flatMap(([x, y]) => [part(new CylinderGeometry(0.026, 0.030, 0.050, 18).rotateX(Math.PI / 2), GREY, { at: [x, y, -0.185] }), part(new TorusGeometry(0.0265, 0.0050, 8, 22), RED, { at: [x, y, -0.211] })]));
  const arm = weld([part(await make([{ a: [0, 0, 0], b: [0, -0.150, 0], r: 0.046, r2: 0.054, color: BLACK }, { a: [0, -0.150, 0], b: [0, -0.205, 0.004], r: 0.054, r2: 0.064, color: BLACK, k: 0.02 }]).then(loose), BLACK), part(new TorusGeometry(0.060, 0.0060, 8, 26).rotateX(Math.PI / 2), RED, { at: [0, -0.222, 0.004] }), part(new SphereGeometry(1, 18, 14), WINE, { at: [0, -0.262, 0.010], size: [0.046, 0.054, 0.040] })]);
  // 兜帽の中の、ふつうのうさぎ
  const skull = await make([{ a: [0, 0.750, 0], r: 0.188, size: [1.05, 0.96, 0.98], color: FUR }, { a: [0.076, 0.690, 0.092], r: 0.086, color: FUR, twin: true, k: 0.07 }]), soft = await make([{ a: [0, 0.21, 0], r: 0.19, size: [0.90, 0.24, 0.86], color: FUR }, { a: [0, 0.20, 0], b: [0, 0.50, 0], r: 0.165, r2: 0.105, color: FUR, k: 0.08 }], 0.016);
  const plush = await make([{ a: [0, 0.200, 0], r: 0.200, size: [0.215, 1, 0.13], color: FUR }, { a: [0, 0.205, 0.030], r: 0.150, size: [0.15, 1, 0.10], color: PINK, k: 0.008 }], 0.0115);
  const look = weld([...[-1, 1].flatMap(s => [part(new SphereGeometry(1, 16, 12), INK, { at: [s * 0.072, 0.738, 0.172], turn: [0, s * 0.40, 0], size: [0.022, 0.032, 0.014] }), part(new SphereGeometry(1, 8, 6), '#ffffff', { at: [s * 0.072 + 0.008, 0.750, 0.186], size: [0.007, 0.007, 0.004] }), part(new TorusGeometry(0.016, 0.0040, 6, 14, Math.PI), INK, { at: [s * 0.016, 0.678, 0.180], turn: [0.3, 0, Math.PI] })]), part(new SphereGeometry(1, 12, 8), INK, { at: [0, 0.697, 0.184], size: [0.015, 0.010, 0.010] })]);
  const slack = await make([{ a: [0, 0.590, -0.120], r: 0.135, size: [1.25, 0.62, 0.62], color: BLACK }, { a: [0, 0.610, -0.030], r: 0.150, size: [1.02, 0.40, 0.90], color: BLACK, k: 0.05 }, { a: [0, 0.660, -0.020], r: 0.120, size: [1.0, 0.55, 0.95], color: BLACK, dent: true, k: 0.03 }]);
  return { hood, trim, face, shell, core, dashes, wires, bow, knot, cloak, cape, cords: weld(cords), pins: weld(pins), ports, arm, skull, soft, plush, look, slack };
}
export type Closet = Awaited<ReturnType<typeof closet>>;

export interface Pose { /** 線がつながっているか（0〜1）。耳が立ち、目が光る */ on: number; turn: number; nod: number; tilt: number; /** 前へ差し出す手（右・左） */ reach: [number, number]; /** 両手を横へ広げる */ spread: number; /** つながったときの、左右の耳の曲がり */ ears: [number, number]; /** 切れているときの、垂れた耳 */ limp: [number, number]; ghost: number; wave: number }
export const calmly = (some: Partial<Pose> = {}): Pose => ({ on: 0, turn: 0, nod: 0, tilt: 0, reach: [0, 0], spread: 0, ears: [-0.10, 1.70], limp: [-2.75, 2.75], ghost: 0, wave: 0, ...some });

/** 1 羽。hood を外すと、中のうさぎの顔が出る。xray は、外套の一部を透かして、中を見せる */
export function agent(kit: Closet, air: Air, { hood = true, xray = false }: { hood?: boolean; xray?: boolean } = {}) {
  const wear = coat(air, { xray }), bends = [{ value: -2.7 }, { value: 2.7 }], speeds = [0, 0], put = (shape: BufferGeometry, m: ShaderMaterial) => new Mesh(shape, m);
  const all = new Group(), head = new Group(), body = new Group(), arms = [0, 1].map(() => new Group()), ears = [0, 1].map(() => new Group());
  body.add(put(kit.cloak, wear.thin), put(kit.cape, wear.thin), put(kit.cords, wear.cord), put(kit.pins, wear.lamp), put(kit.ports, wear.cloth), ...arms);
  arms.forEach((one, i) => { one.position.set((i ? 1 : -1) * 0.150, 0.500, 0.010); one.add(put(kit.arm, wear.cloth)); });
  const tie = new Group(); tie.position.set(0, 0.562, 0.128); tie.rotation.x = -0.28; tie.add(put(kit.bow, wear.cloth), put(kit.knot, wear.lamp)); body.add(tie);
  // 首を中心に、頭を回す
  const neck = new Group(); neck.position.y = 0.60; head.position.y = -0.60; neck.add(head); body.add(neck); all.add(body);
  if (hood) { const visor = put(kit.face, wear.visor); visor.position.set(0, 0.735, 0.020); head.add(put(kit.hood, wear.cloth), put(kit.trim, wear.cloth), visor); } else body.add(put(kit.slack, wear.thin));
  if (!hood || xray) { head.add(put(kit.skull, wear.fur), put(kit.look, wear.fur)); if (xray) body.add(put(kit.soft, wear.fur)); }
  ears.forEach((one, i) => {
    const s = i ? 1 : -1, m = wear.ear(bends[i]); one.position.set(s * 0.092, hood ? 0.905 : 0.895, -0.030); one.rotation.z = -s * 0.16; one.rotation.y = -s * 0.20; head.add(one);
    if (hood) one.add(put(kit.shell, m.shell), put(kit.core, m.core), put(kit.dashes, m.lamp), put(kit.wires, m.wire)); if (!hood || xray) one.add(put(kit.plush, m.fur));
  });
  return {
    all, head, wear, arms,
    /** 線をつなぐ、背中の 3 つの口 */
    ports: [new Vector3(-0.055, 0.47, -0.215), new Vector3(0.055, 0.47, -0.215), new Vector3(0, 0.40, -0.215)],
    pose({ on, turn, nod, tilt, reach, spread, ears: up, limp, ghost, wave }: Pose, time: number, dt: number, seed = 0) {
      const breath = Math.sin(time * 1.5 + seed), t = [mix(limp[0], up[0], on), mix(limp[1], up[1], on)];
      wear.on.value = on; wear.ghost.value = ghost; wear.wave.value = wave;
      // 耳は、ばねのように行きすぎてから止まる
      bends.forEach((one, i) => { const goal = t[i] + 0.05 * Math.sin(time * 1.1 + i * 2 + seed); if (dt <= 0 || dt > 0.049) { one.value = goal; speeds[i] = 0; return; } speeds[i] += ((goal - one.value) * 190 - speeds[i] * 13) * dt; one.value += speeds[i] * dt; });
      neck.rotation.set(nod + 0.012 * breath, turn, tilt); body.scale.y = 1 + 0.006 * breath; tie.rotation.z = 0.02 * breath;
      arms.forEach((one, i) => { const s = i ? 1 : -1, k = reach[i]; one.rotation.set(-0.10 - 1.75 * k, 0, s * (mix(0.08, 0.55, k) + 1.70 * spread)); one.position.z = mix(0.010, 0.060, k); });
    },
  };
}
export type Agent = ReturnType<typeof agent>;
