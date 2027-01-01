import { Color, type Vector3Tuple } from 'three';
import { LIT } from './look';

/** 焼いた光の、色ごとの大きさ（scripts/make-pt-light.py が書き出す。強さ 1 の灯りが、1 m 先に作る明るさを 1 としたとき） */
const BAKED = [0.00998, 0.01076, 2.6966, 1];
/** 1 周ごとの明かり */
export interface Mood { /** 2 つの吊り灯りの色と強さ */ one: [string, number]; two: [string, number]; /** 戸口から入る光 */ day: [string, number]; /** 何もない所にも残る、ごくわずかな明るさ */ air: [string, number]; /** 戸の丸い窓 */ eyes: number; haze: number; /** 笠から漏れて、上のほうへ回る光（下向きの光に対する割合） */ seep?: number }
const c = new Color(), warm: Vector3Tuple = [1.12, 0.92, 0.66];
export function light({ one, two, day, air, eyes, haze, seep = 0.016 }: Mood) {
  ([[one, LIT.uBeam1, LIT.uSeep1, LIT.uBounce1, BAKED[0]], [two, LIT.uBeam2, LIT.uSeep2, LIT.uBounce2, BAKED[1]]] as const).forEach(([[hex, k], beam, leak, bounce, size]) => { c.set(hex); beam.value.copy(c).multiplyScalar(k); leak.value.copy(c).multiplyScalar(k * seep); bounce.value.setRGB(c.r * warm[0], c.g * warm[1], c.b * warm[2]).multiplyScalar(k * size * 5); });
  LIT.uDay.value.set(day[0]).multiplyScalar(day[1] * BAKED[2]); LIT.uAir.value.set(air[0]).multiplyScalar(air[1]); LIT.uEyes.value = eyes; LIT.uHaze.value = haze;
}
