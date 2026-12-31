/**
 * 島は、横に寝かせた大きな筒に、ぐるりと巻いてある。カメラは動かず、筒のほうが、手前へ回ってくる。
 * 場面（lib/stage/forest）と、島に立っている文章（lib/forest/plies.ts）が、同じ数字を使う
 */
/** 筒の半径と、章と章の間（m）。TURN は、その角度 */
export const R = 52, GAP = 44, TURN = GAP / R, /** 島へ渡って来るとき、着く章の手前の、波打ちぎわ（章の線から奥への長さ。m）。着くと、窓の下の外へ出る */ SHORE = -11;
/** カメラの、地面からの高さと、文章の立つ線からの離れ（m）・見下ろす角度・縦の画角（度）・横の場所（m） */
export interface Look { high: number; back: number; tilt: number; fov: number; side?: number }
export const LOOK: Look = { high: 9.6, back: 14.6, tilt: 24.4, fov: 32 };
/** 狭い版面の表紙の帯：まんなかから端までに見せる長さ・カメラの横の場所（m）・帯の上の端から、文章の立つ地面まで（帯の高さが 1。styles/world-forest-phone.css の .fr-top と、そろえる）・下の帯（ボタンの列）のある幅と、その高さ（px） */
export const COVER = { need: 4.3, side: 1.65, ground: 0.63, least: 520, tab: [768, 62] } as const;
const RAD = Math.PI / 180;
/**
 * 文章の板：章の地面の上（ahead は、章の線から奥への離れ。m）から、カメラと向かい合うように、少しうしろへ傾けて立っている 1 枚の面。窓の高さ H（px）で、
 * unit は 1 m の長さ（px）、far はカメラからの離れ（m）、base は、窓の真ん中から見た地面の高さ（m）、axis は、筒の軸の場所（板の上の y と、手前向きの z。m）
 */
export function sheet({ high, back, tilt, fov }: Look, H: number, ahead = 0) {
  const [s, c, a] = [Math.sin(tilt * RAD), Math.cos(tilt * RAD), ahead / R], [y, z] = [R * Math.cos(a) - R, -R * Math.sin(a)], far = (high - y) * s + (back - z) * c;
  return { unit: H / 2 / Math.tan((fov * RAD) / 2) / far, far, base: (y - high) * c + (back - z) * s, axis: [back * s - (R + high) * c, far - (R + high) * s - back * c] as const };
}
/** 窓の中の 1 点（横・縦とも -1〜1）の奥にある、地面の場所：x と、章の線から奥への長さ（m）。空なら null */
export function groundAt({ high, back, tilt, fov, side = 0 }: Look, nx: number, ny: number, aspect: number): [number, number] | null {
  const [s, c, T] = [Math.sin(tilt * RAD), Math.cos(tilt * RAD), Math.tan((fov * RAD) / 2)], [dx, dy, dz, y, z] = [nx * aspect * T, ny * T * c - s, -c - ny * T * s, high + R, back], a = dy * dy + dz * dz, b = y * dy + z * dz, d = b * b - a * (y * y + z * z - R * R); if (d < 0) return null;
  const t = (-b - Math.sqrt(d)) / a; return [side + t * dx, Math.atan2(-(z + t * dz), y + t * dy) * R];
}
/** 地平線：文章の立つ線から、そこまでの角度（ラジアン）と、窓の上の高さ（-1 が下の端、1 が上の端） */
export function skyline({ high, back, tilt, fov }: Look) {
  const turn = Math.acos(R / Math.hypot(back, R + high)) - Math.atan2(back, R + high), [y, z] = [R * Math.cos(turn) - R, -R * Math.sin(turn)];
  return { turn, line: -Math.tan(Math.atan2(high - y, back - z) - tilt * RAD) / Math.tan((fov * RAD) / 2) };
}
/**
 * 狭い版面の帯（w × h px）に合わせたカメラ。need は、まんなかから帯の端までに見せる長さ（m）、ground は、文章の立つ地面の、帯の上の端からの高さ（px）、side は、カメラの横の場所。
 * 帯は、縦に長い絵（top から、high の高さ。px）の一部を、切り抜いて見せる
 */
export function fitted(look: Look, w: number, h: number, need: number, ground: number, side: number) {
  const { far, base } = sheet(look, 1), unit = w / 2 / need, middle = ground + base * unit, half = Math.max(middle, h - middle);
  return { look: { ...look, side, fov: (2 * Math.atan(half / unit / far)) / RAD }, top: middle - half, high: half * 2 };
}
