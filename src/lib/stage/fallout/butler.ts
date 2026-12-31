import { CapsuleGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { band, bit, lathe } from '../parts';
import { KIND } from '../weave';
import type { Kit } from './kit';
import { bow, hose, tele } from './tele';

const [MINT, CREAM, CHROME, BLACK, WHITE] = ['#4fae96', '#efe2c0', '#dfe5e4', '#171615', '#f0ead9'], STEEL = 0.92 + KIND.steel;
/** 皿の上の、半球のふた */
const TRAY: Vector3Tuple = [0.60, 1.10, 0.30];

/** テレビの頭の給仕。めっきの胴に、蝶ねくたい、手には、ふたをした皿。前は +z、足もとが原点、背は 1.75 m（耳は別） */
export function butler(kit: Kit) {
  const all = kit.both(), old = 0.58;
  all.add('enamel', bit(lathe([[0.10, 0.30], [0.27, 0.32], [0.315, 0.40], [0.300, 0.60], [0.235, 0.80], [0.185, 0.94], [0.150, 1.00], [0.07, 1.03]], 40), MINT, {}, 0.80, old), bit(lathe([[0.10, 0.145], [0.215, 0.15], [0.262, 0.20], [0.258, 0.30], [0.10, 0.31]], 40), CREAM, {}, 0.74, old));
  all.add('shine', bit(band(0.312, 0.036, 0.012, 48), CHROME, { at: [0, 0.385, 0] }, 0.88, STEEL), bit(band(0.262, 0.024, 0.010, 48), CHROME, { at: [0, 0.30, 0] }, 0.88, STEEL), bit(band(0.190, 0.022, 0.010, 44), CHROME, { at: [0, 0.925, 0] }, 0.88, STEEL), hose([[0, 1.00, 0], [0, 1.06, 0], [0, 1.16, 0]], 0.062, 4, 26),
    // 胸の、丸い目盛りと、小さなつまみ
    bit(new TorusGeometry(0.074, 0.012, 10, 34), CHROME, { at: [0, 0.60, 0.292], turn: [-0.24, 0, 0] }, 0.88, STEEL), ...[-1, 1].map(s => bit(new SphereGeometry(0.052, 18, 14), CHROME, { at: [s * 0.215, 0.90, 0.02] }, 0.88, STEEL)));
  all.add('plain', bit(new CylinderGeometry(0.070, 0.070, 0.012, 30).rotateX(Math.PI / 2), CREAM, { at: [0, 0.60, 0.290], turn: [-0.24, 0, 0] }, 0.5), bit(new CapsuleGeometry(0.004, 0.050, 3, 6), '#b13a24', { at: [0.016, 0.618, 0.301], turn: [-0.24, 0, -0.7] }, 0.4), bit(new SphereGeometry(0.155, 26, 18), BLACK, { at: [0, 0.150, 0] }, 0.34, KIND.leather));
  // 腕：曲がる管と、白い手袋。左手は、皿を支える
  const glove = (at: Vector3Tuple, turn: Vector3Tuple, s: number) => [bit(new SphereGeometry(0.060, 18, 14), WHITE, { at, turn, size: [1, 0.72, 1.05] }, 0.2, KIND.canvas), ...[-1, 0, 1].map(i => bit(new CapsuleGeometry(0.019, 0.050, 5, 10), WHITE, { at: [at[0] + i * 0.034, at[1] + (s > 0 ? 0.012 : -0.056), at[2] + (s > 0 ? 0.060 : 0.022)], turn: [s > 0 ? 1.35 : 0.2, 0, i * 0.22] }, 0.2, KIND.canvas)), bit(new TorusGeometry(0.046, 0.013, 8, 22), WHITE, { at: [at[0], at[1] + (s > 0 ? -0.035 : 0.050), at[2] - 0.02], turn: [1.4, 0, 0] }, 0.2, KIND.canvas)];
  all.add('shine', hose([[0.22, 0.90, 0.02], [0.42, 0.82, 0.02], [0.56, 0.78, 0.10], [0.62, 0.90, 0.22], [0.60, 1.03, 0.29]], 0.027, 13, 90), hose([[-0.22, 0.90, 0.02], [-0.40, 0.86, 0.04], [-0.46, 0.68, 0.14], [-0.34, 0.58, 0.27], [-0.24, 0.62, 0.33]], 0.027, 13, 90)); all.add('plain', ...glove([0.60, 1.055, 0.30], [0, 0, 0], 1), ...glove([-0.225, 0.655, 0.345], [0.4, 0, 0.3], -1));
  // 皿と、二百年前のケーキ
  all.add('shine', bit(lathe([[0, 0], [0.225, 0], [0.262, 0.018], [0.258, 0.026], [0.215, 0.012], [0, 0.012]], 44), CHROME, { at: TRAY }, 0.88, STEEL)); const cake = kit.both(); cake.now('plain', bit(new CylinderGeometry(0.115, 0.122, 0.080, 34), '#6e5c3e', { at: [0, 0.050, 0] }, 0.10, KIND.wool), bit(new CylinderGeometry(0.120, 0.118, 0.030, 34), '#a3a583', { at: [0, 0.100, 0] }, 0.14, KIND.wool), ...Array.from({ length: 9 }, (_, i) => bit(new SphereGeometry(0.018, 12, 8), i % 3 ? '#b9b79a' : '#76855a', { at: [Math.cos(i * 0.698) * 0.100, 0.118, Math.sin(i * 0.698) * 0.100] }, 0.12, KIND.wool)), bit(new CylinderGeometry(0.0055, 0.0055, 0.075, 10), '#c5563c', { at: [0, 0.150, 0], turn: [0.10, 0, 0.16] }, 0.3));
  const lid = kit.both(); lid.add('shine', bit(new SphereGeometry(0.200, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), CHROME, { size: [1, 0.86, 1] }, 0.92, STEEL), bit(band(0.200, 0.018, 0.008, 44), CHROME, { at: [0, 0.008, 0] }, 0.88, STEEL), bit(new SphereGeometry(0.024, 16, 12), '#d8a64a', { at: [0, 0.190, 0] }, 0.85, STEEL));
  const out = all.done(), top = lid.done(), sweet = cake.done(), box = tele(kit, { wide: 0.62, high: 0.50, deep: 0.36, tube: [0.415, 0.275], lift: 0.050, old: 0.55 }), tie = kit.both(), knot = bow(0.66); tie.add('enamel', ...knot.wings, knot.cap); tie.add('plain', knot.star); const neck = tie.done();
  const heads = [out.ad, out.now].map((home, i) => { const head = new Group(); head.position.set(0, 1.40, 0.02); head.add(i ? box.now : box.ad); const cover = i ? top.now : top.ad; cover.position.set(TRAY[0], TRAY[1] + 0.014, TRAY[2]); const bowtie = i ? neck.now : neck.ad; bowtie.position.set(0, 1.055, 0.150); home.add(head, cover, bowtie); return head; }); sweet.now.position.set(...TRAY); out.now.add(sweet.now);
  return { ...out, head: heads[1], face: box.face, tray: TRAY, /** ふたを、0〜1 で持ち上げる */ lift(k: number) { top.now.position.set(TRAY[0] + 0.10 * k, TRAY[1] + 0.014 + 0.40 * k, TRAY[2] - 0.02 * k); top.now.rotation.z = -0.55 * k; sweet.now.visible = k > 0.01; }, drop() { box.drop(); } };
}
export type Butler = ReturnType<typeof butler>;
