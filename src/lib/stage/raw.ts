import { Color } from 'three';

/** 書いた色のまま使う（three の、明るさに比例した色へ直さない）。絵の具のように混ぜる世界で使う */
export const raw = (hex: string) => new Color(hex).convertLinearToSRGB();
