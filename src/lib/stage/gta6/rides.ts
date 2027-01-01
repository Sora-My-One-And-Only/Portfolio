import { BoxGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Matrix4, MeshBasicMaterial, PlaneGeometry, Mesh, DoubleSide, Shape, TorusGeometry, Vector2, Vector3 } from 'three';
import { clay } from '../clay';
import { grid, loose, part, weld } from '../forge';
import { PLUM, solid, tone } from './paint';

type Rest = () => Promise<void>;
const HALF = Math.PI / 2, CHROME = '#fff4e6';

/** 文字を 1 枚の絵にする（飛行船の電光掲示・車の札） */
export function sign(words: string, { w = 1024, h = 128, size = 92, ink = '#fff', back = '#000', font = 'Bungee, sans-serif', repeat = false } = {}) {
  const canvas = typeof document === 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }), pen = canvas.getContext('2d')!, map = new CanvasTexture(canvas); if (repeat) map.wrapS = 1000;
  const write = (text: string, face = font) => { pen.fillStyle = back; pen.fillRect(0, 0, w, h); pen.fillStyle = ink; pen.font = `${size}px ${face}`; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillText(text, w / 2, h * 0.54, w * 0.94); map.needsUpdate = true; };
  write(words); return { map, write };
}

/** 屋根を開けた車。前は +x、地面は y = 0 */
export async function convertible(rest: Rest) {
  const paint = '#18b9b4', all = new Group(), gloss = tone('GLOSS', { gloss: 0.62 }), chrome = tone('GLOSS', { gloss: 1 }), matte = tone('MATTE'), red = tone('GLOW', { on: { value: 0.8 } }), lamp = tone('GLOW', { on: { value: 0.9 } });
  const body = await clay([{ a: [0, 0.55, 0], box: [2.06, 0.12, 0.79], r: 0.10, color: paint }, { a: [1.24, 0.765, 0], box: [0.74, 0.012, 0.64], r: 0.055, turn: [0, 0, -0.060], color: paint, k: 0.10 }, { a: [2.00, 0.61, 0], box: [0.06, 0.07, 0.68], r: 0.10, color: paint, k: 0.10 }, { a: [-1.52, 0.80, 0], box: [0.48, 0.015, 0.66], r: 0.060, turn: [0, 0, 0.030], color: paint, k: 0.10 }, { a: [1.32, 0.62, 0.80], r: 0.50, size: [1.05, 0.56, 0.24], color: paint, k: 0.12, twin: false }, { a: [1.32, 0.62, -0.80], r: 0.50, size: [1.05, 0.56, 0.24], color: paint, k: 0.12 }, { a: [-1.28, 0.66, 0.80], r: 0.54, size: [1.10, 0.56, 0.27], color: paint, k: 0.12 }, { a: [-1.28, 0.66, -0.80], r: 0.54, size: [1.10, 0.56, 0.27], color: paint, k: 0.12 },
    { a: [-0.24, 0.94, 0], box: [0.66, 0.30, 0.61], r: 0.06, color: paint, k: 0.03, dent: true }, { a: [1.32, 0.35, -1.4], b: [1.32, 0.35, 1.4], r: 0.430, color: paint, k: 0.03, dent: true }, { a: [-1.28, 0.35, -1.4], b: [-1.28, 0.35, 1.4], r: 0.430, color: paint, k: 0.03, dent: true }, { a: [0, 0.12, 0], box: [2.8, 0.13, 1.4], r: 0.02, color: paint, k: 0.02, dent: true }], 0.050, rest); await rest();
  const seats = await clay([...[-0.36, 0.36].flatMap(z => [{ a: [-0.30, 0.70, z] as [number, number, number], box: [0.20, 0.05, 0.19] as [number, number, number], r: 0.07, color: '#fff1df' }, { a: [-0.56, 0.95, z] as [number, number, number], box: [0.035, 0.24, 0.18] as [number, number, number], r: 0.07, turn: [0, 0, 0.18] as [number, number, number], color: '#fff1df', k: 0.05 }]), { a: [-0.92, 0.84, 0], box: [0.05, 0.14, 0.50], r: 0.07, color: '#ff8fb0', k: 0.02 }], 0.042, rest);
  all.add(solid(body, gloss), solid(seats, matte), solid(part(new BoxGeometry(3.4, 0.30, 1.5), '#2a0d40', { at: [0, 0.42, 0] }), matte, false));
  const trim = weld([part(new CapsuleGeometry(0.070, 1.62, 6, 12), CHROME, { at: [2.17, 0.42, 0], turn: [HALF, 0, 0] }), part(new CapsuleGeometry(0.070, 1.62, 6, 12), CHROME, { at: [-2.20, 0.42, 0], turn: [HALF, 0, 0] }), ...[-1, 1].flatMap(s => [part(new CapsuleGeometry(0.018, 3.5, 4, 8), CHROME, { at: [0, 0.585, s * 0.905], turn: [0, 0, HALF] }), part(new CapsuleGeometry(0.020, 0.14, 4, 8), CHROME, { at: [-0.66, 0.700, s * 0.905], turn: [0, 0, HALF] }), part(new CapsuleGeometry(0.030, 0.52, 5, 10), CHROME, { at: [0.415, 1.02, s * 0.66], turn: [0, 0, 0.62] })]), part(new CapsuleGeometry(0.030, 1.32, 5, 10), CHROME, { at: [0.255, 1.235, 0], turn: [HALF, 0, 0] })]);
  all.add(solid(trim, chrome), solid(weld([part(new BoxGeometry(0.05, 0.13, 0.98), PLUM, { at: [2.150, 0.615, 0] }), part(new BoxGeometry(0.18, 0.18, 1.24), PLUM, { at: [0.42, 0.79, 0] }), ...[-1, 1].flatMap(s => [0.44, -0.90].map(x => part(new BoxGeometry(0.014, 0.40, 0.012), PLUM, { at: [x, 0.60, s * 0.900] })))]), matte, false), solid(weld([-1, 1].map(s => part(new CapsuleGeometry(0.075, 0.16, 6, 14), '#fff6da', { at: [2.13, 0.63, s * 0.655], turn: [HALF, 0, 0], size: [0.8, 1, 1] }))), lamp), solid(weld([-1, 1].map(s => part(new BoxGeometry(0.05, 0.090, 0.44), '#ff2f62', { at: [-2.150, 0.665, s * 0.52] }))), red));
  const wheel = solid(part(new TorusGeometry(0.150, 0.018, 8, 26), CHROME), chrome); wheel.position.set(0.20, 1.02, -0.36); wheel.rotation.set(0, HALF, 0); wheel.rotateX(-0.35); all.add(wheel);
  const glass = new Mesh(new PlaneGeometry(0.50, 1.30), new MeshBasicMaterial({ color: '#fff2ff', transparent: true, opacity: 0.17, side: DoubleSide, depthWrite: false })); glass.rotation.set(0, 0, 0.62); glass.rotateY(0); glass.rotation.order = 'ZXY'; glass.rotation.set(HALF, 0, 0.62 + HALF); glass.position.set(0.40, 1.03, 0); all.add(glass);
  const plate = sign('SORA 29', { w: 256, h: 84, size: 52, ink: '#fff', back: '#000' }), tag = new Mesh(new PlaneGeometry(0.50, 0.165), tone('WORDS', { words: plate.map, slide: { value: new Vector3() } })); tag.position.set(-2.195, 0.545, 0); tag.rotation.y = -HALF; all.add(tag);
  const tyre = weld([part(new CylinderGeometry(0.360, 0.360, 0.22, 32), '#2a1038', { turn: [HALF, 0, 0] }), part(new CylinderGeometry(0.275, 0.275, 0.235, 28), '#fff1e0', { turn: [HALF, 0, 0] }), part(new CylinderGeometry(0.225, 0.225, 0.240, 24), '#6b4a8c', { turn: [HALF, 0, 0] }), part(new CylinderGeometry(0.070, 0.070, 0.262, 14), CHROME, { turn: [HALF, 0, 0] }), ...[0, 1, 2, 3, 4].map(i => part(new BoxGeometry(0.052, 0.20, 0.252), CHROME, { at: [Math.sin(i * 1.2566) * 0.125, Math.cos(i * 1.2566) * 0.125, 0], turn: [0, 0, -i * 1.2566] }))]);
  const wheels = [[1.32, 0.80], [1.32, -0.80], [-1.28, 0.80], [-1.28, -0.80]].map(([x, z]) => { const one = solid(tyre, matte); one.position.set(x, 0.36, z); all.add(one); return one; });
  return { all, wheels, wheel, body: new Group() };
}

/** モーターボート。前は +x、水面は y = 0 */
export async function speedboat(rest: Rest) {
  const all = new Group(), hull = await clay([{ a: [-0.45, 0.22, 0], box: [1.25, 0.14, 0.50], r: 0.14, color: '#fff6ea' }, { a: [1.10, 0.27, 0], r: 0.60, size: [1.85, 0.42, 0.96], color: '#fff6ea', k: 0.22 }, { a: [1.05, 0.44, 0], r: 0.50, size: [1.80, 0.18, 0.86], color: '#ff5c98', k: 0.04 }, { a: [-0.35, 0.14, 0], box: [1.42, 0.035, 0.60], r: 0.05, color: '#22b3b5', k: 0.02 }, { a: [-0.55, 0.70, 0], box: [0.70, 0.24, 0.40], r: 0.05, color: '#fff6ea', k: 0.03, dent: true }], 0.046, rest);
  const kit = await clay([{ a: [0.27, 0.62, 0], box: [0.03, 0.10, 0.36], r: 0.05, turn: [0, 0, 0.75], color: PLUM }, { a: [-0.62, 0.52, 0.2], box: [0.12, 0.05, 0.12], r: 0.06, color: '#22b3b5' }, { a: [-0.62, 0.52, -0.2], box: [0.12, 0.05, 0.12], r: 0.06, color: '#22b3b5' }, { a: [-1.86, 0.44, 0], box: [0.10, 0.20, 0.13], r: 0.07, color: PLUM }], 0.036, rest);
  all.add(solid(hull, tone('GLOSS', { gloss: 0.4 })), solid(kit, tone('GLOSS', { gloss: 0.5 })), solid(weld([-1, 1].map(s => part(new CapsuleGeometry(0.022, 2.4, 4, 8), '#22b3b5', { at: [-0.5, 0.30, s * 0.655], turn: [0, 0, HALF] }))), tone('MATTE'), false));
  return { all };
}

/** 飛行船。前は +x。横腹に、流れる電光掲示が付いている */
export async function airship(words: string) {
  const all = new Group(), LONG = 2.45, wide = (x: number) => 0.98 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs((x - 0.18) / (x > 0.18 ? LONG - 0.18 : LONG + 0.18)), 2.25)), 0.56), rows = 44, tint = (x: number) => (x > 1.92 || x < -2.0 ? '#ff7a4a' : Math.abs(x) > 1.52 ? '#ff5c98' : '#fff1de');
  const skin = new LatheGeometry(Array.from({ length: rows + 1 }, (_, i) => { const x = -LONG + i / rows * LONG * 2; return new Vector2(Math.max(0.0005, wide(x)), x); }), 40), parts = [part(skin, (_x, y) => new Color(tint(y)), { turn: [0, 0, -HALF] })];
  const fin = new Shape(); fin.moveTo(0, 0); fin.lineTo(0.95, 0); fin.lineTo(0.42, 0.72); fin.lineTo(-0.10, 0.72); fin.closePath();
  for (let i = 0; i < 4; i++) { const a = i * HALF + Math.PI / 4; parts.push(loose(part(new ExtrudeGeometry(fin, { depth: 0.05, bevelEnabled: false }).translate(-0.45, 0.30, -0.025), '#ff5c98')).applyMatrix4(new Matrix4().makeRotationX(a)).translate(-1.90, 0, 0)); }
  parts.push(part(new CapsuleGeometry(0.17, 0.70, 6, 14), '#22b3b5', { at: [0.25, -1.08, 0], turn: [0, 0, HALF], size: [0.9, 1, 1] }), part(new BoxGeometry(0.62, 0.11, 0.35), PLUM, { at: [0.28, -1.05, 0] }));
  all.add(solid(weld(parts), tone('MATTE')));
  const board = sign(words, { w: 2048, h: 176, size: 128, repeat: true }), slide = { value: new Vector3() }, band = new Mesh(grid((u, v) => { const x = -1.42 + u * 2.84, a = (v - 0.5) * 0.56, r = wide(x) + 0.012; return [x, Math.sin(a) * r, Math.cos(a) * r]; }, 36, 6, () => '#ffffff'), tone('WORDS', { words: board.map, slide, thin: true })); all.add(band);
  return { all, board, slide };
}
