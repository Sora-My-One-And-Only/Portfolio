import { BoxGeometry, type BufferGeometry, CapsuleGeometry, Color, CylinderGeometry, Group, type Mesh, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three';
import { clay, type Lump } from '../clay';
import { part, weld } from '../forge';
import { clamp } from '../maths';
import { PLUM, solid, tone } from './paint';

export interface Coat { fur: string; soft: string; shirt: string; print: string; pants: string; /** 耳の先の色（標志の夕焼け） */ tips?: [string, string]; bow?: string; cap?: string }
export const LADY: Coat = { fur: '#ffe3cf', soft: '#fff6ea', shirt: '#ff5c98', print: '#fff3e2', pants: '#3a4fb8', tips: ['#ff6fa6', '#6a48e0'], bow: '#1fc0b6' };
export const PAL: Coat = { fur: '#c98a5e', soft: '#f3d0a8', shirt: '#22b3b5', print: '#ffd88a', pants: '#5b3a86', cap: '#ff7a4a' };
type Rest = () => Promise<void>;

const UP = new Vector3(0, 1, 0), [u, bendy, elbow, d] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
/** 棒を、a から b のほうへ向ける */
function aim(one: Mesh, a: Vector3, b: Vector3) { one.position.copy(a); one.quaternion.setFromUnitVectors(UP, d.copy(b).sub(a).normalize()); }
const bone = (r: number, long: number, color: string) => part(new CapsuleGeometry(r, long, 5, 12), color, { at: [0, long / 2, 0] });

/** サングラス：縁と、通りすぎる景色が映るレンズと、白い X */
export async function shades(rest: Rest, crosses = true) {
  const all = new Group(), pane = new Shape(), [w, h, r] = [0.150, 0.100, 0.045];
  pane.moveTo(-w + r, -h); pane.lineTo(w - r * 1.6, -h); pane.quadraticCurveTo(w, -h, w, -h + r * 1.6); pane.lineTo(w, h - r * 0.4); pane.quadraticCurveTo(w, h, w - r * 0.4, h); pane.lineTo(-w + r * 0.4, h); pane.quadraticCurveTo(-w, h, -w, h - r * 0.4); pane.lineTo(-w, -h + r); pane.quadraticCurveTo(-w, -h, -w + r, -h);
  const rim = await clay([{ a: [0.205, 0.055, 0.455], box: [0.140, 0.090, 0.004], r: 0.034, turn: [0, 0.26, 0], color: PLUM, twin: true }, { a: [-0.06, 0.105, 0.50], b: [0.06, 0.105, 0.50], r: 0.026, color: PLUM, k: 0.03 }, { a: [0.36, 0.11, 0.41], b: [0.47, 0.09, 0.02], r: 0.022, color: PLUM, k: 0.03, twin: true }], 0.021, rest);
  all.add(solid(rim, tone('GLOSS', { gloss: 0.4 }), false));
  const glass = tone('LENS'), white = tone('MATTE');
  for (const s of [-1, 1]) {
    const shape = new ShapeGeometry(pane, 6), uv = shape.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + w) / (w * 2) + (s > 0 ? 0.35 : 0), (uv.getY(i) + h) / (h * 2));
    const one = new Group(), lens = solid(part(shape, '#ffffff', { size: [s, 1, 1] }), glass, false); if (s < 0) { const index = lens.geometry; for (let i = 0; i < index.getAttribute('position').count; i += 3) { const p = index.getAttribute('position'), [x, y, z] = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)]; p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, x, y, z); const q = index.getAttribute('uv'), [a, b] = [q.getX(i + 1), q.getY(i + 1)]; q.setXY(i + 1, q.getX(i + 2), q.getY(i + 2)); q.setXY(i + 2, a, b); } }
    one.add(lens); if (crosses) one.add(solid(weld([0.72, -0.72].map(a => part(new BoxGeometry(0.155, 0.030, 0.008), '#ffffff', { at: [0, 0, 0.007], turn: [0, 0, a] }))), white, false));
    one.position.set(s * 0.205, 0.055, 0.455).add(new Vector3(Math.sin(s * 0.26), 0, Math.cos(s * 0.26)).multiplyScalar(0.043)); one.rotation.y = s * 0.26; all.add(one);
  }
  return all;
}

/** 1 羽分の形。色は、形に焼きこんでおく */
export async function wardrobe(coat: Coat, rest: Rest) {
  const { fur, soft, shirt, print, pants, tips, bow, cap } = coat, lumps: Lump[] = [{ a: [0, 0, 0], r: 0.5, size: [1, 0.92, 0.93], color: fur }, { a: [0.20, -0.18, 0.20], r: 0.25, color: fur, k: 0.14, twin: true }, { a: [0.082, -0.185, 0.41], r: 0.130, size: [1, 0.82, 0.85], color: soft, k: 0.04, twin: true }, { a: [0, -0.31, 0.33], r: 0.095, color: soft, k: 0.05 }];
  const skull = await clay(lumps, 0.034, rest); await rest();
  const ear = await clay([{ a: [0, -0.04, 0], b: [0, 0.60, 0], r: 0.100, r2: 0.155, color: fur }, { a: [0, 0.60, 0], b: [0, 0.90, 0], r: 0.155, r2: 0.085, color: fur }, { a: [0, 0.14, 0.095], b: [0, 0.74, 0.125], r: 0.045, r2: 0.082, color: '#ff9fae', k: 0.015 }], 0.028, rest); ear.scale(1, 1, 0.62);
  if (tips) { const at = ear.getAttribute('position'), ink = ear.getAttribute('color'), c = new Color(), [a, b] = tips.map(one => new Color(one)); for (let i = 0; i < at.count; i++) { const y = at.getY(i); c.fromBufferAttribute(ink, i).lerp(a, clamp((y - 0.18) / 0.36)).lerp(b, clamp((y - 0.52) / 0.42)); ink.setXYZ(i, c.r, c.g, c.b); } }
  const face = weld([part(new SphereGeometry(0.052, 14, 10), '#7a2350', { at: [0, -0.088, 0.532], size: [1.25, 0.85, 0.7] }), ...[-1, 1].map(s => part(new TorusGeometry(0.052, 0.0105, 6, 12, Math.PI), PLUM, { at: [s * 0.050, -0.190, 0.528], turn: [0.22, s * 0.16, Math.PI] }))]);
  const chest = await clay([{ a: [0, -0.98, 0], r: 0.41, size: [1, 1, 0.72], color: shirt }, { a: [0.37, -0.77, 0], r: 0.165, color: shirt, k: 0.16, twin: true }, { a: [0, -1.38, 0.01], r: 0.40, size: [0.98, 0.86, 0.80], color: shirt, k: 0.18 }], 0.044, rest); await rest();
  const neck = await clay([{ a: [0, -0.34, -0.02], b: [0, -0.70, 0.02], r: 0.155, color: fur }, { a: [0, -0.74, 0.225], r: 0.125, size: [0.85, 1.25, 0.6], color: fur, k: 0.05 }], 0.036, rest);
  const collar = await clay([{ a: [0.150, -0.655, 0.200], box: [0.072, 0.105, 0.010], r: 0.026, turn: [-0.46, 0.50, -0.55], color: shirt, twin: true }], 0.017, rest);
  const hat = cap ? weld([part(new SphereGeometry(0.535, 30, 12, 0, Math.PI * 2, 0, Math.PI * 0.47), cap, { at: [0, 0.035, -0.02], size: [1, 0.94, 0.97] }), part(new SphereGeometry(0.34, 22, 10), cap, { at: [0, 0.10, -0.52], size: [0.95, 0.10, 0.85], turn: [0.16, 0, 0] }), part(new SphereGeometry(0.05, 10, 8), '#fff3e2', { at: [0, 0.545, -0.02], size: [1, 0.6, 1] })]) : null;
  const ribbon = bow ? await clay([{ a: [0.13, 0.01, 0], r: 0.115, size: [1, 0.86, 0.5], color: bow, twin: true, k: 0.03 }, { a: [0.05, 0, 0.03], r: 0.055, color: bow, k: 0.02 }, { a: [0, 0, 0.045], r: 0.058, color: '#17a099', k: 0.015 }], 0.022, rest) : null;
  const glasses = await shades(rest);
  const matte = tone('MATTE'), cloth = tone('PRINT', { print }), sleeve = part(new CylinderGeometry(0.128, 0.165, 0.27, 18, 1), shirt, { at: [0, 0.13, 0], turn: [Math.PI, 0, 0] }), arm = bone(0.092, 0.44, fur), fore = weld([bone(0.084, 0.40, fur), part(new SphereGeometry(0.118, 16, 12), fur, { at: [0, 0.45, 0], size: [0.92, 1.08, 0.82] }), part(new CapsuleGeometry(0.042, 0.07, 4, 8), fur, { at: [0.10, 0.42, 0.03], turn: [0, 0, -0.6] })]), thigh = bone(0.125, 0.40, pants), shin = weld([bone(0.100, 0.36, pants), part(new SphereGeometry(0.15, 16, 10), '#fff3e2', { at: [0, 0.46, 0.07], size: [0.85, 0.55, 1.35] })]);

  /** 体を 1 つ組む。原点は、頭の真ん中。前は +z */
  return ({ legs = false, glassesOn = true }: { legs?: boolean; glassesOn?: boolean } = {}) => {
    const root = new Group(), head = new Group(), eyes = glasses.clone(), ears = [-1, 1].map(s => {
      const bend = { value: new Vector2() }, one = solid(ear, tone('MATTE', { bend })); one.position.set(s * 0.18, 0.40, -0.05); one.rotation.set(-0.10, s * 0.10, -s * 0.17); one.scale.setScalar(1.06); head.add(one); return { mesh: one, bend: bend.value };
    });
    head.add(solid(skull, matte), solid(face, matte, false)); if (hat) head.add(solid(hat, matte)); if (ribbon) { const one = solid(ribbon, matte); one.position.set(-0.24, 0.62, 0.06); one.rotation.z = 0.34; head.add(one); } if (glassesOn) head.add(eyes);
    root.add(head, solid(chest, cloth), solid(neck, matte), solid(collar, cloth));
    const arms = [-1, 1].map(s => { const [a, b, c] = [solid(arm, matte), solid(fore, matte), solid(sleeve, cloth)]; b.scale.x = -s; root.add(a, b, c); return { a, b, c, from: new Vector3(s * 0.42, -0.78, 0), s }; });
    const feet = legs ? [-1, 1].map(s => { const [a, b] = [solid(thigh, matte), solid(shin, matte)]; root.add(a, b); return { a, b, from: new Vector3(s * 0.19, -1.60, 0) }; }) : [];
    /** 関節 1 つの手足を、to まで伸ばす。out は、肘を張るほう */
    const reach = ({ a, b, from }: { a: Mesh; b: Mesh; from: Vector3 }, to: Vector3, out: Vector3, long = [0.44, 0.45]) => {
      u.copy(to).sub(from); const far = Math.min(u.length(), long[0] + long[1] - 0.004); u.normalize(); const x = (long[0] ** 2 - long[1] ** 2 + far * far) / (2 * far), h = Math.sqrt(Math.max(0, long[0] ** 2 - x * x));
      bendy.copy(out).addScaledVector(u, -out.dot(u)).normalize(); elbow.copy(from).addScaledVector(u, x).addScaledVector(bendy, h); aim(a, from, elbow); aim(b, elbow, to);
    };
    const [t, o] = [new Vector3(), new Vector3()];
    return {
      root, head, ears, shades: eyes, arms,
      /** 手を、体から見た場所へ */
      hand(k: 0 | 1, x: number, y: number, z: number, out: [number, number, number] = [arms[k].s * 0.8, -0.5, -0.4]) { reach(arms[k], t.set(x, y, z), o.set(...out)); arms[k].c.position.copy(arms[k].a.position); arms[k].c.quaternion.copy(arms[k].a.quaternion); },
      foot(k: 0 | 1, x: number, y: number, z: number) { reach(feet[k], t.set(x, y, z), o.set(0, 0, 1), [0.40, 0.44]); },
      look(yaw: number, pitch: number, roll = 0) { head.rotation.set(pitch, yaw, roll); },
      wind(x: number, z: number, time: number, flap = 0.05) { ears.forEach(({ bend }, i) => bend.set(x + Math.sin(time * 7.3 + i * 1.7) * flap, z + Math.sin(time * 9.1 + i * 2.3) * flap)); },
    };
  };
}
export type Body = ReturnType<Awaited<ReturnType<typeof wardrobe>>>;
export type Shape3 = BufferGeometry;
