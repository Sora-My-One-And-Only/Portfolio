import { compactGraphics } from '../graphics';
import type { Vector3Tuple } from 'three';

/** 空の素材（scripts/make-skies.py が作る）。sun は、絵の中で太陽のある向き */
export interface Sky { light: string; seen: string; sun: Vector3Tuple }

const at = import.meta.glob<string>('../../assets/skies/*', { eager: true, query: '?url', import: 'default' });
const small = import.meta.glob<string>('../../assets/compact/skies/*', { eager: true, query: '?url', import: 'default' });
const lite = typeof document === 'undefined' || compactGraphics();
const image = (key: string) => (lite && small[`../../assets/compact/skies/${key}`]) || at[`../../assets/skies/${key}`];
const sky = (name: string, sun: Vector3Tuple): Sky => ({ light: image(name + '.hdr'), seen: image(name + '.webp'), sun });

export const SKIES = {
  noon: sky('kloofendal_48d_partly_cloudy_puresky', [0.537, 0.761, 0.364]),
  dusk: sky('belfast_sunset_puresky', [0.806, 0.043, 0.59]),
  overcast: sky('kloppenheim_06_puresky', [0.777, 0.141, 0.614]),
  mist: sky('kloofendal_misty_morning_puresky', [0.531, 0.694, 0.487]),
  /** 月と星 */
  night: sky('qwantani_night_puresky', [0.711, 0.006, 0.703]),
  lilac: sky('qwantani_dusk_2_puresky', [0.822, 0.213, 0.528]),
  /** 暗い雲の切れ間から、日がさす */
  storm: sky('table_mountain_2_puresky', [0.641, 0.153, 0.752]),
};
