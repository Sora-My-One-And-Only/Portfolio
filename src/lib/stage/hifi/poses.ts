import { STAND, type Stance } from '../doll';
import { GRIP, type Grip } from './hero';

/** 兔の決めの姿。turn は、体の向き（π で、こちらを向く） */
export interface Act { stance: Stance; grip: Grip | null; turn: number }
const act = (stance: Partial<Stance>, grip: Partial<Grip> | null = {}, turn = Math.PI): Act => ({ stance: { ...STAND, ...stance }, grip: grip && { ...GRIP, ...grip }, turn });
export const POSES = {
  /** 表紙：高く跳んで、弦へ振り下ろす直前 */
  leap: act({ hip: [0, 1.10, 0], lean: -0.10, roll: -0.10, twist: 0.16, feet: [[-0.40, 0.72, 0.16], [0.40, 0.56, -0.40]], toes: [0.7, 0.2], heel: [-0.7, 0.35], knee: [[-0.5, 0.3, -1], [0.2, 0.9, -0.7]], look: -0.10, nod: 0.04, tip: 0.14, wind: [0.42, 0.95, 0.30] }, { swing: 0.9, tilt: 0.52, fret: 0.55 }, Math.PI - 0.34),
  /** 足で拍をとる */
  tap: act({ hip: [0.02, 0.69, 0], lean: 0.02, feet: [[-0.15, 0.06, 0.02], [0.17, 0.06, -0.10]], toes: [0.3, 0.5] }, { strum: 0.4 }, Math.PI + 0.5),
  strum: act({ hip: [0, 0.62, 0], lean: 0.10, twist: 0.10, feet: [[-0.26, 0.06, -0.02], [0.26, 0.06, 0.04]], toes: [0.6, 0.6], look: 0.1, nod: 0.12, tip: 0.10 }, {}, Math.PI - 0.30),
  /** 作品ごとの、5 つの見得 */
  power: act({ hip: [0, 0.58, 0], lean: 0.12, twist: 0.22, feet: [[-0.36, 0.06, -0.10], [0.34, 0.06, 0.12]], toes: [0.7, 0.8], look: 0.16, nod: 0.10, tip: 0.12, wind: [0.5, 0.2, 0.3] }, { swing: 0.55, tilt: 0.42, fret: 0.62 }, Math.PI - 0.30),
  slide: act({ hip: [0, 0.35, 0.06], lean: -0.42, twist: -0.08, feet: [[-0.26, 0.10, 0.30], [0.28, 0.10, 0.30]], toes: [0.6, 0.6], heel: [-1.1, -1.1], knee: [[-0.7, -0.2, -1], [0.7, -0.2, -1]], look: 0.1, nod: -0.24, tip: 0.10, wind: [0.2, 0.5, 0.7] }, { tilt: 0.72, fret: 0.70, strum: 0.2 }, Math.PI + 0.42),
  kick: act({ hip: [0, 0.68, 0.02], lean: -0.16, roll: 0.14, twist: 0.10, feet: [[-0.16, 0.06, 0.10], [0.50, 0.92, -0.34]], toes: [0.5, 0.1], heel: [0, 0.3], knee: [[-0.3, 0.1, -1], [0.4, 0.9, -0.6]], look: -0.06, nod: 0.06, tip: -0.16, wind: [-0.5, 0.35, 0.3] }, { tilt: 0.30, fret: 0.30, strum: 0.7 }, Math.PI + 0.30),
  behind: act({ hip: [0, 0.60, 0], lean: 0.24, twist: -0.20, roll: -0.08, feet: [[-0.30, 0.06, 0.10], [0.34, 0.06, -0.14]], toes: [0.8, 0.5], look: 0.62, nod: 0.02, tip: -0.10, wind: [0.6, 0.2, 0.2] }, { tilt: 0.86, yaw: 0.02, fret: 0.80, strum: 0.3 }, Math.PI + 0.62),
  star: act({ hip: [0, 1.02, 0], lean: -0.06, roll: 0.06, twist: 0.06, feet: [[-0.62, 0.62, -0.10], [0.62, 0.66, 0.06]], toes: [1.0, 1.0], heel: [0.3, 0.3], knee: [[-0.8, 0.5, -0.5], [0.8, 0.5, -0.5]], look: 0.05, nod: 0.0, tip: -0.08, wind: [-0.2, 0.9, 0.2] }, { swing: 1, tilt: 0.40, fret: 0.45 }, Math.PI - 0.16),
  /** ラッパで叫ぶ（ラッパは、口の前に、場面のほうで置く） */
  shout: act({ hip: [0, 0.62, 0], lean: 0.16, twist: 0.12, feet: [[-0.24, 0.06, -0.20], [0.24, 0.06, 0.20]], toes: [0.3, 0.8], hands: [[-0.10, 1.00, -0.44], [0.40, 0.72, 0.16]], elbow: [0.1, 0.8], look: 0, nod: -0.12, tip: 0.06, wind: [0.1, 0.25, 0.8] }, null, Math.PI + 0.98),
  stage: act({ hip: [0, 0.60, 0], lean: 0.08, twist: 0.16, feet: [[-0.34, 0.06, -0.06], [0.32, 0.06, 0.10]], toes: [0.7, 0.8], look: 0.14, nod: 0.06, tip: 0.10, wind: [0.4, 0.35, 0.3] }, { tilt: 0.46, fret: 0.55 }, Math.PI - 0.26),
} satisfies Record<string, Act>;
export type PoseName = keyof typeof POSES;
/** 作品の順 */
export const SOLOS: PoseName[] = ['power', 'slide', 'kick', 'behind', 'star'];
