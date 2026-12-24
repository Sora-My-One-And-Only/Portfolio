import type { Vector3Tuple } from 'three';

/** 空の素材（scripts/make-skies.py が作る）。sun は、絵の中で太陽のある向き */
export interface Sky { light: string; seen: string; sun: Vector3Tuple }

const at = import.meta.glob<string>('../../assets/skies/*', { eager: true, query: '?url', import: 'default' });
const sky = (name: string, sun: Vector3Tuple): Sky => ({ light: at[`../../assets/skies/${name}.hdr`], seen: at[`../../assets/skies/${name}.webp`], sun });

export const SKIES = {
  noon: sky('kloofendal_48d_partly_cloudy_puresky', [0.537, 0.761, 0.364]),
  overcast: sky('kloppenheim_06_puresky', [0.777, 0.141, 0.614]),
  /** 月と星 */
  night: sky('qwantani_night_puresky', [0.711, 0.006, 0.703]),
};
